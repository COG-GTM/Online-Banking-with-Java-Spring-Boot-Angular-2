package com.userFront.domain;

import javax.persistence.Entity;
import javax.persistence.Id;

/** Persistent counter for primary/savings account numbers; row-locked while a number is issued. */
@Entity
public class AccountNumberSequence {

	@Id
	private String name;
	private int lastValue;

	protected AccountNumberSequence() {
	}

	public AccountNumberSequence(String name, int lastValue) {
		this.name = name;
		this.lastValue = lastValue;
	}

	public String getName() {
		return name;
	}

	public int getLastValue() {
		return lastValue;
	}

	public void setLastValue(int lastValue) {
		this.lastValue = lastValue;
	}
}
