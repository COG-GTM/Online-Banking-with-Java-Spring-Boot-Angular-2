package com.userFront.dao;

import com.userFront.domain.SavingsAccount;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;


public interface SavingsAccountDao extends CrudRepository<SavingsAccount, Long> {

    SavingsAccount findByAccountNumber (int accountNumber);

    @Query("select max(a.accountNumber) from SavingsAccount a")
    Integer findMaxAccountNumber();
}
