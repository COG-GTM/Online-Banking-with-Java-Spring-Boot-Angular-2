package com.userFront.dao;

import com.userFront.domain.PrimaryAccount;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;

public interface PrimaryAccountDao extends CrudRepository<PrimaryAccount,Long> {

    PrimaryAccount findByAccountNumber (int accountNumber);

    @Query("select max(a.accountNumber) from PrimaryAccount a")
    Integer findMaxAccountNumber();
}
