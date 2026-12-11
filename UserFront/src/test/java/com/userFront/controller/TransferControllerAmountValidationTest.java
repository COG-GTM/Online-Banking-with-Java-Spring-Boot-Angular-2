package com.userFront.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Matchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.security.Principal;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.runners.MockitoJUnitRunner;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.userFront.dao.PrimaryAccountDao;
import com.userFront.dao.PrimaryTransactionDao;
import com.userFront.dao.RecipientDao;
import com.userFront.dao.SavingsAccountDao;
import com.userFront.dao.SavingsTransactionDao;
import com.userFront.domain.PrimaryAccount;
import com.userFront.domain.Recipient;
import com.userFront.domain.SavingsAccount;
import com.userFront.domain.User;
import com.userFront.service.UserService;
import com.userFront.service.UserServiceImpl.TransactionServiceImpl;

@RunWith(MockitoJUnitRunner.class)
public class TransferControllerAmountValidationTest {

	private static final BigDecimal STARTING_BALANCE = new BigDecimal("100.00");

	@Mock
	private UserService userService;

	@Mock
	private PrimaryTransactionDao primaryTransactionDao;

	@Mock
	private SavingsTransactionDao savingsTransactionDao;

	@Mock
	private PrimaryAccountDao primaryAccountDao;

	@Mock
	private SavingsAccountDao savingsAccountDao;

	@Mock
	private RecipientDao recipientDao;

	@InjectMocks
	private TransactionServiceImpl transactionService;

	private PrimaryAccount primaryAccount;
	private SavingsAccount savingsAccount;
	private MockMvc mockMvc;
	private final Principal principal = () -> "alice";

	@Before
	public void setUp() {
		primaryAccount = new PrimaryAccount();
		primaryAccount.setAccountBalance(STARTING_BALANCE);
		savingsAccount = new SavingsAccount();
		savingsAccount.setAccountBalance(STARTING_BALANCE);
		User user = new User();
		user.setPrimaryAccount(primaryAccount);
		user.setSavingsAccount(savingsAccount);
		when(userService.findByUsername("alice")).thenReturn(user);

		Recipient recipient = new Recipient();
		recipient.setName("bob");
		recipient.setUser(user);
		when(recipientDao.findByName("bob")).thenReturn(recipient);

		TransferController controller = new TransferController();
		ReflectionTestUtils.setField(controller, "userService", userService);
		ReflectionTestUtils.setField(controller, "transactionService", transactionService);
		mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
	}

	@Test
	public void negativeBetweenAccountsTransferIsRejected() throws Exception {
		mockMvc.perform(post("/transfer/betweenAccounts").principal(principal)
				.param("transferFrom", "Primary").param("transferTo", "Savings").param("amount", "-500"))
				.andExpect(status().isBadRequest());

		assertBalancesUnchanged();
	}

	@Test
	public void betweenAccountsTransferLargerThanSourceBalanceIsRejected() throws Exception {
		mockMvc.perform(post("/transfer/betweenAccounts").principal(principal)
				.param("transferFrom", "Savings").param("transferTo", "Primary").param("amount", "100.01"))
				.andExpect(status().isBadRequest());

		assertBalancesUnchanged();
	}

	@Test
	public void negativeTransferToSomeoneElseIsRejectedAndDoesNotCreditTheSender() throws Exception {
		mockMvc.perform(post("/transfer/toSomeoneElse").principal(principal)
				.param("recipientName", "bob").param("accountType", "Primary").param("amount", "-1000000"))
				.andExpect(status().isBadRequest());

		assertBalancesUnchanged();
	}

	@Test
	public void transferToSomeoneElseLargerThanBalanceIsRejected() throws Exception {
		mockMvc.perform(post("/transfer/toSomeoneElse").principal(principal)
				.param("recipientName", "bob").param("accountType", "Savings").param("amount", "1e3"))
				.andExpect(status().isBadRequest());

		assertBalancesUnchanged();
	}

	@Test
	public void negativeTransferToSomeoneElseFromUnknownAccountTypeIsRejected() throws Exception {
		mockMvc.perform(post("/transfer/toSomeoneElse").principal(principal)
				.param("recipientName", "bob").param("accountType", "Checking")
				.param("amount", "-5"))
				.andExpect(status().isBadRequest());

		assertBalancesUnchanged();
	}

	@Test
	public void subCentTransferIsRejected() throws Exception {
		mockMvc.perform(post("/transfer/betweenAccounts").principal(principal)
				.param("transferFrom", "Primary").param("transferTo", "Savings").param("amount", "0.005"))
				.andExpect(status().isBadRequest());

		assertBalancesUnchanged();
	}

	@Test
	public void validTransfersStillSucceed() throws Exception {
		mockMvc.perform(post("/transfer/betweenAccounts").principal(principal)
				.param("transferFrom", "Primary").param("transferTo", "Savings").param("amount", "40.25"))
				.andExpect(status().is3xxRedirection());
		assertThat(primaryAccount.getAccountBalance()).isEqualByComparingTo("59.75");
		assertThat(savingsAccount.getAccountBalance()).isEqualByComparingTo("140.25");

		mockMvc.perform(post("/transfer/toSomeoneElse").principal(principal)
				.param("recipientName", "bob").param("accountType", "Savings").param("amount", "140.25"))
				.andExpect(status().is3xxRedirection());
		assertThat(savingsAccount.getAccountBalance()).isEqualByComparingTo(BigDecimal.ZERO);
	}

	private void assertBalancesUnchanged() {
		assertThat(primaryAccount.getAccountBalance()).isEqualByComparingTo(STARTING_BALANCE);
		assertThat(savingsAccount.getAccountBalance()).isEqualByComparingTo(STARTING_BALANCE);
		verify(primaryAccountDao, never()).save(any(PrimaryAccount.class));
		verify(savingsAccountDao, never()).save(any(SavingsAccount.class));
	}
}
