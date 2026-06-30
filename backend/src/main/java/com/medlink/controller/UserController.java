package com.medlink.controller;

import com.medlink.dto.PasswordDto;
import com.medlink.dto.ProfileDto;
import com.medlink.dto.StatsResponse;
import com.medlink.model.User;
import com.medlink.security.UserPrincipal;
import com.medlink.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Management", description = "Endpoints for user profile, password changes, and dashboard analytics")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/profile")
    @Operation(summary = "Retrieve current user's profile information")
    public ResponseEntity<ProfileDto> getProfile(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User user = userService.getUserById(userPrincipal.getId());
        ProfileDto profileDto = new ProfileDto(
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getCity()
        );
        return ResponseEntity.ok(profileDto);
    }

    @PutMapping("/profile")
    @Operation(summary = "Update current user's profile information")
    public ResponseEntity<?> updateProfile(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                           @Valid @RequestBody ProfileDto profileDto) {
        User updatedUser = userService.updateProfile(userPrincipal.getId(), profileDto);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Profile updated successfully");
        response.put("name", updatedUser.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change current user's password")
    public ResponseEntity<?> changePassword(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                            @Valid @RequestBody PasswordDto passwordDto) {
        userService.changePassword(userPrincipal.getId(), passwordDto);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Password changed successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get user dashboard counts and log records")
    public ResponseEntity<StatsResponse> getDashboard(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User user = userService.getUserById(userPrincipal.getId());
        StatsResponse stats = userService.getDashboardStats(user);
        return ResponseEntity.ok(stats);
    }
}
