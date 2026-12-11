package com.userFront.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.mockito.Matchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.invocation.InvocationOnMock;
import org.mockito.runners.MockitoJUnitRunner;
import org.mockito.stubbing.Answer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.userFront.dao.RoleDao;
import com.userFront.dao.UserDao;
import com.userFront.domain.User;
import com.userFront.domain.security.Role;
import com.userFront.domain.security.UserRole;
import com.userFront.service.UserServiceImpl.UserServiceImpl;

@RunWith(MockitoJUnitRunner.class)
public class UserServiceImplCreateUserTest {

	@Mock
	private UserDao userDao;

	@Mock
	private RoleDao roleDao;

	@Mock
	private AccountService accountService;

	@Mock
	private BCryptPasswordEncoder passwordEncoder;

	@InjectMocks
	private UserServiceImpl userService;

	private static Role role(String name) {
		Role role = new Role();
		role.setName(name);
		return role;
	}

	@Test
	public void createUserAlwaysInsertsNewUserWithOnlyGrantedRoles() {
		when(passwordEncoder.encode("pw")).thenReturn("hashed");
		when(userDao.save(any(User.class))).thenAnswer(new Answer<User>() {
			@Override
			public User answer(InvocationOnMock invocation) {
				return (User) invocation.getArguments()[0];
			}
		});

		User user = new User();
		user.setUsername("attacker");
		user.setPassword("pw");
		user.setEmail("attacker@example.com");
		user.setUserId(1L);
		user.setEnabled(false);
		user.getUserRoles().add(new UserRole(user, role("ROLE_ADMIN")));

		UserRole granted = new UserRole(user, role("ROLE_USER"));
		Set<UserRole> userRoles = new HashSet<>(Collections.singleton(granted));

		userService.createUser(user, userRoles);

		ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
		verify(userDao).save(saved.capture());
		User persisted = saved.getValue();
		assertNull(persisted.getUserId());
		assertTrue(persisted.isEnabled());
		assertEquals("hashed", persisted.getPassword());
		assertEquals(Collections.singleton(granted), persisted.getUserRoles());
	}
}
