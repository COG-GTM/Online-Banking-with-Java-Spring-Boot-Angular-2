package com.userFront.service.UserServiceImpl;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.Date;

import javax.persistence.EntityManager;
import javax.persistence.LockModeType;
import javax.persistence.PersistenceContext;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.userFront.dao.AccountNumberSequenceDao;
import com.userFront.dao.PrimaryAccountDao;
import com.userFront.dao.SavingsAccountDao;
import com.userFront.domain.AccountNumberSequence;
import com.userFront.domain.PrimaryAccount;
import com.userFront.domain.PrimaryTransaction;
import com.userFront.domain.SavingsAccount;
import com.userFront.domain.SavingsTransaction;
import com.userFront.domain.User;
import com.userFront.exception.InvalidTransactionException;
import com.userFront.service.AccountService;
import com.userFront.service.TransactionService;
import com.userFront.service.UserService;

@Service
public class AccountServiceImpl implements AccountService {

	private static final String ACCOUNT_NUMBER_SEQUENCE = "account_number";
	private static final int INITIAL_ACCOUNT_NUMBER = 11223145;

	@Autowired
	private PrimaryAccountDao primaryAccountDao;

	@Autowired
	private SavingsAccountDao savingsAccountDao;

	@Autowired
	private AccountNumberSequenceDao accountNumberSequenceDao;

	@Autowired
	private UserService userService;
	
	@Autowired
	private TransactionService transactionService;

	@PersistenceContext
	private EntityManager entityManager;

	@Transactional
	public PrimaryAccount createPrimaryAccount() {
		PrimaryAccount primaryAccount = new PrimaryAccount();
		primaryAccount.setAccountBalance(BigDecimal.ZERO);
		primaryAccount.setAccountNumber(accountGen());

		primaryAccountDao.save(primaryAccount);

		return primaryAccountDao.findByAccountNumber(primaryAccount.getAccountNumber());
	}

	@Transactional
	public SavingsAccount createSavingsAccount() {
		SavingsAccount savingsAccount = new SavingsAccount();
		savingsAccount.setAccountBalance(BigDecimal.ZERO);
		savingsAccount.setAccountNumber(accountGen());

		savingsAccountDao.save(savingsAccount);

		return savingsAccountDao.findByAccountNumber(savingsAccount.getAccountNumber());
	}
	
	@Transactional
	public void deposit(String accountType, String amount, Principal principal) {
        BigDecimal depositAmount = TransactionAmounts.parse(amount);
        User user = userService.findByUsername(principal.getName());

        if (accountType.equalsIgnoreCase("Primary")) {
            PrimaryAccount primaryAccount = user.getPrimaryAccount();
            entityManager.refresh(primaryAccount, LockModeType.PESSIMISTIC_WRITE);
            primaryAccount.setAccountBalance(primaryAccount.getAccountBalance().add(depositAmount));
            primaryAccountDao.save(primaryAccount);

            Date date = new Date();

            PrimaryTransaction primaryTransaction = new PrimaryTransaction(date, "Deposit to Primary Account", "Account", "Finished", depositAmount.doubleValue(), primaryAccount.getAccountBalance(), primaryAccount);
            transactionService.savePrimaryDepositTransaction(primaryTransaction);
            
        } else if (accountType.equalsIgnoreCase("Savings")) {
            SavingsAccount savingsAccount = user.getSavingsAccount();
            entityManager.refresh(savingsAccount, LockModeType.PESSIMISTIC_WRITE);
            savingsAccount.setAccountBalance(savingsAccount.getAccountBalance().add(depositAmount));
            savingsAccountDao.save(savingsAccount);

            Date date = new Date();
            SavingsTransaction savingsTransaction = new SavingsTransaction(date, "Deposit to savings Account", "Account", "Finished", depositAmount.doubleValue(), savingsAccount.getAccountBalance(), savingsAccount);
            transactionService.saveSavingsDepositTransaction(savingsTransaction);
        } else {
            throw new InvalidTransactionException("Invalid account type.");
        }
    }
    
	@Transactional
    public void withdraw(String accountType, String amount, Principal principal) {
        BigDecimal withdrawAmount = TransactionAmounts.parse(amount);
        User user = userService.findByUsername(principal.getName());

        if (accountType.equalsIgnoreCase("Primary")) {
            PrimaryAccount primaryAccount = user.getPrimaryAccount();
            entityManager.refresh(primaryAccount, LockModeType.PESSIMISTIC_WRITE);
            TransactionAmounts.requireSufficientFunds(primaryAccount.getAccountBalance(), withdrawAmount);
            primaryAccount.setAccountBalance(primaryAccount.getAccountBalance().subtract(withdrawAmount));
            primaryAccountDao.save(primaryAccount);

            Date date = new Date();

            PrimaryTransaction primaryTransaction = new PrimaryTransaction(date, "Withdraw from Primary Account", "Account", "Finished", withdrawAmount.doubleValue(), primaryAccount.getAccountBalance(), primaryAccount);
            transactionService.savePrimaryWithdrawTransaction(primaryTransaction);
        } else if (accountType.equalsIgnoreCase("Savings")) {
            SavingsAccount savingsAccount = user.getSavingsAccount();
            entityManager.refresh(savingsAccount, LockModeType.PESSIMISTIC_WRITE);
            TransactionAmounts.requireSufficientFunds(savingsAccount.getAccountBalance(), withdrawAmount);
            savingsAccount.setAccountBalance(savingsAccount.getAccountBalance().subtract(withdrawAmount));
            savingsAccountDao.save(savingsAccount);

            Date date = new Date();
            SavingsTransaction savingsTransaction = new SavingsTransaction(date, "Withdraw from savings Account", "Account", "Finished", withdrawAmount.doubleValue(), savingsAccount.getAccountBalance(), savingsAccount);
            transactionService.saveSavingsWithdrawTransaction(savingsTransaction);
        } else {
            throw new InvalidTransactionException("Invalid account type.");
        }
    }

	private int accountGen() {
		AccountNumberSequence sequence = entityManager.find(AccountNumberSequence.class, ACCOUNT_NUMBER_SEQUENCE,
				LockModeType.PESSIMISTIC_WRITE);
		if (sequence == null) {
			int lastIssued = INITIAL_ACCOUNT_NUMBER;
			for (Integer max : new Integer[] { primaryAccountDao.findMaxAccountNumber(), savingsAccountDao.findMaxAccountNumber() }) {
				if (max != null && max > lastIssued) {
					lastIssued = max;
				}
			}
			sequence = new AccountNumberSequence(ACCOUNT_NUMBER_SEQUENCE, lastIssued);
		}
		sequence.setLastValue(sequence.getLastValue() + 1);
		accountNumberSequenceDao.save(sequence);
		return sequence.getLastValue();
	}

}
