package com.userFront.service;

import java.math.BigDecimal;

/**
 * Server-side check for every user-supplied money amount, run before any balance arithmetic.
 * At most 2 decimals and 13 integer digits, so the amount fits the DECIMAL(19,2) balance columns
 * and the double transaction-history amount without losing cents.
 */
public final class AmountValidator {

	private static final int MAX_SCALE = 2;
	private static final int MAX_INTEGER_DIGITS = 13;
	private static final int MAX_INPUT_LENGTH = 32;

	private AmountValidator() {
	}

	public static BigDecimal requireValidAmount(String amount) {
		if (amount == null) {
			throw new InvalidAmountException("Amount is required");
		}
		String trimmed = amount.trim();
		if (trimmed.length() > MAX_INPUT_LENGTH) {
			throw new InvalidAmountException("Amount is out of range");
		}
		BigDecimal value;
		try {
			value = new BigDecimal(trimmed);
		} catch (NumberFormatException e) {
			throw new InvalidAmountException("Amount must be a number");
		}
		if (value.signum() <= 0) {
			throw new InvalidAmountException("Amount must be greater than zero");
		}
		if (Math.abs((long) value.scale()) > MAX_INPUT_LENGTH) {
			throw new InvalidAmountException("Amount is out of range");
		}
		if (value.stripTrailingZeros().scale() > MAX_SCALE || value.precision() - value.scale() > MAX_INTEGER_DIGITS) {
			throw new InvalidAmountException("Amount is out of range");
		}
		return value;
	}

	public static BigDecimal requireValidDebit(String amount, BigDecimal sourceBalance) {
		BigDecimal value = requireValidAmount(amount);
		if (sourceBalance == null || sourceBalance.compareTo(value) < 0) {
			throw new InvalidAmountException("Insufficient funds");
		}
		return value;
	}
}
