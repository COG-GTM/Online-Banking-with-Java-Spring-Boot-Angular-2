package com.userFront.service.UserServiceImpl;

import java.math.BigDecimal;

import com.userFront.exception.InvalidTransactionException;

final class TransactionAmounts {

	private TransactionAmounts() {
	}

	static BigDecimal parse(String amount) {
		if (amount == null || amount.trim().isEmpty()) {
			throw new InvalidTransactionException("Amount is required.");
		}
		BigDecimal value;
		try {
			value = new BigDecimal(amount.trim());
		} catch (NumberFormatException e) {
			throw new InvalidTransactionException("Amount must be a number.");
		}
		if (value.signum() <= 0) {
			throw new InvalidTransactionException("Amount must be greater than zero.");
		}
		if (value.precision() - value.scale() > 17) {
			throw new InvalidTransactionException("Amount is too large.");
		}
		if (value.stripTrailingZeros().scale() > 2) {
			throw new InvalidTransactionException("Amount cannot have more than 2 decimal places.");
		}
		return value;
	}

	static void requireSufficientFunds(BigDecimal balance, BigDecimal amount) {
		if (balance.compareTo(amount) < 0) {
			throw new InvalidTransactionException("Insufficient funds.");
		}
	}
}
