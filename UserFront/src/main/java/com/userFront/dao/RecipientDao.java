package com.userFront.dao;

import java.util.List;

import org.springframework.data.repository.CrudRepository;

import com.userFront.domain.Recipient;
import com.userFront.domain.User;

public interface RecipientDao extends CrudRepository<Recipient, Long> {
    List<Recipient> findAll();

    Recipient findFirstByNameAndUser(String recipientName, User user);

    Long deleteByNameAndUser(String recipientName, User user);
}
