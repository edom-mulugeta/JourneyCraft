
package com.journeycraft.backend.service;

import com.journeycraft.backend.entity.User;
import com.journeycraft.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import org.springframework.security.authentication.BadCredentialsException;

class UserServiceTest {

    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private UserService userService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);
        userService = new UserService(userRepository, passwordEncoder);
    }

    @Test
    void registerUserSavesUserWithHashedPassword() {
        when(userRepository.existsByEmail("alex@example.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Password123!"))
                .thenReturn("hashedPassword");

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        User result = userService.registerUser(
                "Alex",
                "alex@example.com",
                "Password123!"
        );

        assertEquals("Alex", result.getName());
        assertEquals("alex@example.com", result.getEmail());
        assertEquals("hashedPassword", result.getPasswordHash());

        verify(passwordEncoder).encode("Password123!");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void registerUserRejectsDuplicateEmail() {
        when(userRepository.existsByEmail("alex@example.com"))
                .thenReturn(true);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> userService.registerUser(
                        "Alex",
                        "alex@example.com",
                        "Password123!"
                )
        );

        assertEquals(
                "Email is already registered",
                exception.getMessage()
        );

        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void registerUserNormalizesEmail() {
        when(passwordEncoder.encode("Password123!"))
                .thenReturn("hashedPassword");

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        User result = userService.registerUser(
                "Alex",
                "  ALEX@EXAMPLE.COM  ",
                "Password123!"
        );

        assertEquals("alex@example.com", result.getEmail());

        verify(userRepository)
                .existsByEmail("alex@example.com");
    }


    @Test
    void loginSucceedsWithCorrectPassword() {

        User user = new User(
                "Alex",
                "alex@example.com",
                "storedHashedPassword"
        );

        when(userRepository.findByEmail("alex@example.com"))
                .thenReturn(java.util.Optional.of(user));

        when(passwordEncoder.matches(
                "Password123!",
                "storedHashedPassword"
        )).thenReturn(true);

        User result = userService.verifyLogin(
                "alex@example.com",
                "Password123!"
        );

        assertEquals("alex@example.com", result.getEmail());

        verify(passwordEncoder).matches(
                "Password123!",
                "storedHashedPassword"
        );
    }

    @Test
    void loginFailsWithIncorrectPassword() {

        User user = new User(
                "Alex",
                "alex@example.com",
                "storedHashedPassword"
        );

        when(userRepository.findByEmail("alex@example.com"))
                .thenReturn(java.util.Optional.of(user));

        when(passwordEncoder.matches(
                "WrongPassword",
                "storedHashedPassword"
        )).thenReturn(false);

        assertThrows(
                BadCredentialsException.class,
                () -> userService.verifyLogin(
                        "alex@example.com",
                        "WrongPassword"
                )
        );
    }

    @Test
    void loginFailsWhenUserDoesNotExist() {

        when(userRepository.findByEmail("unknown@example.com"))
                .thenReturn(java.util.Optional.empty());

        assertThrows(
                BadCredentialsException.class,
                () -> userService.verifyLogin(
                        "unknown@example.com",
                        "Password123!"
                )
        );

        verifyNoInteractions(passwordEncoder);
    }

}
