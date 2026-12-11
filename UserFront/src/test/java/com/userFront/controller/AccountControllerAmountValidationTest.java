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
import com.userFront.dao.SavingsAccountDao;
import com.userFront.domain.PrimaryAccount;
import com.userFront.domain.SavingsAccount;
import com.userFront.domain.User;
import com.userFront.service.TransactionService;
import com.userFront.service.UserService;
import com.userFront.service.UserServiceImpl.AccountServiceImpl;

@RunWith(MockitoJUnitRunner.class)
public class AccountControllerAmountValidationTest {

	private static final BigDecimal STARTING_BALANCE = new BigDecimal("100.00");

	@Mock
	private UserService userService;

	@Mock
	private PrimaryAccountDao primaryAccountDao;

	@Mock
	private SavingsAccountDao savingsAccountDao;

	@Mock
	private TransactionService transactionService;

	@InjectMocks
	private AccountServiceImpl accountService;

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

		AccountController controller = new AccountController();
		ReflectionTestUtils.setField(controller, "userService", userService);
		ReflectionTestUtils.setField(controller, "accountService", accountService);
		ReflectionTestUtils.setField(controller, "transactionService", transactionService);
		mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
	}

	@Test
	public void negativeWithdrawIsRejectedAndDoesNotCreditTheAccount() throws Exception {
		mockMvc.perform(post("/account/withdraw").principal(principal)
				.param("accountType", "Primary").param("amount", "-1000000"))
				.andExpect(status().isBadRequest());

		assertThat(primaryAccount.getAccountBalance()).isEqualByComparingTo(STARTING_BALANCE);
		verify(primaryAccountDao, never()).save(any(PrimaryAccount.class));
	}

	@Test
	public void withdrawLargerThanBalanceIsRejected() throws Exception {
		mockMvc.perform(post("/account/withdraw").principal(principal)
				.param("accountType", "Savings").param("amount", "100.01"))
				.andExpect(status().isBadRequest());

		assertThat(savingsAccount.getAccountBalance()).isEqualByComparingTo(STARTING_BALANCE);
		verify(savingsAccountDao, never()).save(any(SavingsAccount.class));
	}

	@Test
	public void negativeWithdrawFromUnknownAccountTypeIsRejected() throws Exception {
		mockMvc.perform(post("/account/withdraw").principal(principal)
				.param("accountType", "Checking").param("amount", "-5"))
				.andExpect(status().isBadRequest());
	}

	@Test
	public void negativeDepositIsRejectedAndDoesNotDebitTheAccount() throws Exception {
		mockMvc.perform(post("/account/deposit").principal(principal)
				.param("accountType", "Primary").param("amount", "-50"))
				.andExpect(status().isBadRequest());

		assertThat(primaryAccount.getAccountBalance()).isEqualByComparingTo(STARTING_BALANCE);
		verify(primaryAccountDao, never()).save(any(PrimaryAccount.class));
	}

	@Test
	public void nonNumericDepositIsRejected() throws Exception {
		mockMvc.perform(post("/account/deposit").principal(principal)
				.param("accountType", "Savings").param("amount", "NaN"))
				.andExpect(status().isBadRequest());

		assertThat(savingsAccount.getAccountBalance()).isEqualByComparingTo(STARTING_BALANCE);
		verify(savingsAccountDao, never()).save(any(SavingsAccount.class));
	}

	@Test
	public void validDepositAndFullWithdrawStillSucceed() throws Exception {
		mockMvc.perform(post("/account/deposit").principal(principal)
				.param("accountType", "Primary").param("amount", "25.50"))
				.andExpect(status().is3xxRedirection());
		assertThat(primaryAccount.getAccountBalance()).isEqualByComparingTo("125.50");

		mockMvc.perform(post("/account/withdraw").principal(principal)
				.param("accountType", "Primary").param("amount", "125.50"))
				.andExpect(status().is3xxRedirection());
		assertThat(primaryAccount.getAccountBalance()).isEqualByComparingTo(BigDecimal.ZERO);
	}
}
