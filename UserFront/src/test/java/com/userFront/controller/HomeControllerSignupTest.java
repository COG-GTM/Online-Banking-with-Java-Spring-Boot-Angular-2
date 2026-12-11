package com.userFront.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.mockito.Matchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;

import java.util.Set;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.runners.MockitoJUnitRunner;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.userFront.dao.RoleDao;
import com.userFront.domain.User;
import com.userFront.domain.security.Role;
import com.userFront.domain.security.UserRole;
import com.userFront.service.UserService;

@RunWith(MockitoJUnitRunner.class)
public class HomeControllerSignupTest {

	@Mock
	private UserService userService;

	@Mock
	private RoleDao roleDao;

	@InjectMocks
	private HomeController homeController;

	private MockMvc mockMvc;

	@Before
	public void setUp() {
		mockMvc = MockMvcBuilders.standaloneSetup(homeController).build();
		Role userRole = new Role();
		userRole.setName("ROLE_USER");
		when(roleDao.findByName("ROLE_USER")).thenReturn(userRole);
		when(userService.checkUserExists(anyString(), anyString())).thenReturn(false);
	}

	@Test
	@SuppressWarnings("unchecked")
	public void signupIgnoresClientSuppliedIdRolesAndFlags() throws Exception {
		mockMvc.perform(post("/signup")
				.param("username", "attacker")
				.param("password", "pw")
				.param("email", "attacker@example.com")
				.param("firstName", "A")
				.param("lastName", "B")
				.param("phone", "123")
				.param("userId", "1")
				.param("enabled", "false")
				.param("primaryAccount.id", "1")
				.param("savingsAccount.id", "1"))
				.andExpect(redirectedUrl("/"));

		ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
		ArgumentCaptor<Set> rolesCaptor = ArgumentCaptor.forClass(Set.class);
		verify(userService).createUser(userCaptor.capture(), rolesCaptor.capture());

		User created = userCaptor.getValue();
		assertNull(created.getUserId());
		assertTrue(created.isEnabled());
		assertTrue(created.getUserRoles().isEmpty());
		assertNull(created.getPrimaryAccount());
		assertNull(created.getSavingsAccount());
		assertEquals("attacker", created.getUsername());
		assertEquals("attacker@example.com", created.getEmail());
		assertEquals("A", created.getFirstName());
		assertEquals("B", created.getLastName());
		assertEquals("123", created.getPhone());

		Set<UserRole> roles = rolesCaptor.getValue();
		assertEquals(1, roles.size());
		assertEquals("ROLE_USER", roles.iterator().next().getRole().getName());
	}
}
