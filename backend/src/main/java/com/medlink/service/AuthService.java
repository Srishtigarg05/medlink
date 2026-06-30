package com.medlink.service;

import com.medlink.dto.ForgotPasswordRequest;
import com.medlink.dto.JwtResponse;
import com.medlink.dto.LoginRequest;
import com.medlink.dto.RegisterRequest;
import com.medlink.exception.BadRequestException;
import com.medlink.model.User;
import com.medlink.repository.UserRepository;
import com.medlink.security.JwtTokenProvider;
import com.medlink.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Transactional
    public User registerUser(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Email address already in use.");
        }

        // Set role - Seed admin dynamically if email is admin@medlink.com
        String role = "USER";
        if (registerRequest.getEmail().equalsIgnoreCase("admin@medlink.com")) {
            role = "ADMIN";
        }

        User user = new User(
                registerRequest.getName(),
                registerRequest.getEmail(),
                passwordEncoder.encode(registerRequest.getPassword()),
                registerRequest.getPhone(),
                registerRequest.getAddress(),
                registerRequest.getCity(),
                role
        );

        return userRepository.save(user);
    }

    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

        // Extract raw role without ROLE_ prefix for the client side
        String rawRole = userPrincipal.getAuthorities().stream()
                .map(auth -> auth.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .orElse("USER");

        return new JwtResponse(
                jwt,
                userPrincipal.getId(),
                userPrincipal.getName(),
                userPrincipal.getEmail(),
                rawRole
        );
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("User not found with the provided email."));

        // Match phone to verify ownership
        if (user.getPhone() == null || !user.getPhone().replaceAll("[^0-9]", "").equals(request.getPhone().replaceAll("[^0-9]", ""))) {
            throw new BadRequestException("The phone number does not match our records for this email.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
}
