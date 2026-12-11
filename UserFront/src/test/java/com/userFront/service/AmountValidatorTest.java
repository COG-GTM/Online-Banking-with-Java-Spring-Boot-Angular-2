package com.userFront.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.Assert.fail;

import java.math.BigDecimal;

import org.junit.Test;

public class AmountValidatorTest {

	@Test
	public void acceptsPositiveAmountsWithAtMostTwoDecimals() {
		assertThat(AmountValidator.requireValidAmount("0.01")).isEqualByComparingTo("0.01");
		assertThat(AmountValidator.requireValidAmount(" 25.50 ")).isEqualByComparingTo("25.50");
		assertThat(AmountValidator.requireValidAmount("10.000")).isEqualByComparingTo("10");
		BigDecimal largest = AmountValidator.requireValidAmount("9999999999999.99");
		assertThat(BigDecimal.valueOf(largest.doubleValue())).isEqualByComparingTo(largest);
	}

	@Test
	public void rejectsMissingNonNumericZeroNegativeSubCentAndOversizedAmounts() {
		String[] invalid = { null, "", "abc", "NaN", "Infinity", "0", "0.00", "-0.01", "-1000000", "0.005",
				"1E+18", "12345678901234.56", "1E+2147483647", "1E-2147483647", "1E-2147483648" };
		for (String amount : invalid) {
			try {
				AmountValidator.requireValidAmount(amount);
				fail("Expected amount to be rejected: " + amount);
			} catch (InvalidAmountException expected) {
				// rejected as intended
			}
		}
	}

	@Test
	public void rejectsOverlongInputBeforeParsing() {
		StringBuilder longAmount = new StringBuilder("1");
		for (int i = 0; i < 100000; i++) {
			longAmount.append('0');
		}
		longAmount.append("E-100000");
		try {
			AmountValidator.requireValidAmount(longAmount.toString());
			fail("Expected overlong amount to be rejected");
		} catch (InvalidAmountException expected) {
			assertThat(expected).hasMessage("Amount is out of range");
		}
	}

	@Test
	public void debitMustBeCoveredBySourceBalance() {
		assertThat(AmountValidator.requireValidDebit("100.00", new BigDecimal("100.00"))).isEqualByComparingTo("100");
		try {
			AmountValidator.requireValidDebit("100.01", new BigDecimal("100.00"));
			fail("Expected overdraft to be rejected");
		} catch (InvalidAmountException expected) {
			assertThat(expected).hasMessage("Insufficient funds");
		}
	}
}
