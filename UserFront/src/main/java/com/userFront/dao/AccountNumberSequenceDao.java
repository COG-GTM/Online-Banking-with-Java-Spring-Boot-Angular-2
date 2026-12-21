package com.userFront.dao;

import org.springframework.data.repository.CrudRepository;

import com.userFront.domain.AccountNumberSequence;

public interface AccountNumberSequenceDao extends CrudRepository<AccountNumberSequence, String> {
}
