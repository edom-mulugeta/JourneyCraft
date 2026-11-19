
package com.journeycraft.backend.controller;

import com.journeycraft.backend.dto.LoginRequest;
import com.journeycraft.backend.dto.RegisterRequest;
import com.journeycraft.backend.dto.UserResponse;
import com.journeycraft.backend.entity.User;
import com.journeycraft.backend.service.UserService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(
            UserService userService,
            SecurityContextRepository securityContextRepository
    ) {
        this.userService = userService;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(
            @Valid @RequestBody RegisterRequest request
    ) {
        User user = userService.registerUser(
                request.name(),
                request.email(),
                request.password()
        );

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }

    @PostMapping("/login")
    public UserResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        User user = userService.verifyLogin(
                request.email(),
                request.password()
        );

        var authentication =
                new UsernamePasswordAuthenticationToken(
                        user.getEmail(),
                        null,
                        List.of()
                );

        SecurityContext context =
                SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        // Rotate the session ID after successful authentication.
        httpRequest.getSession(true);
        httpRequest.changeSessionId();

        securityContextRepository.saveContext(
                context,
                httpRequest,
                httpResponse
        );

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }


    @GetMapping("/me")
    public UserResponse getCurrentUser(Authentication authentication) {

        User user = userService.findUserByEmail(
                authentication.getName()
        );

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }

}
