package com.medlink.controller;

import com.medlink.dto.MedicineRequestDto;
import com.medlink.model.MedicineRequest;
import com.medlink.model.User;
import com.medlink.security.UserPrincipal;
import com.medlink.service.RequestService;
import com.medlink.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
@Tag(name = "Medicine Requests", description = "Endpoints for creating and managing requests for needed medicines")
public class RequestController {

    @Autowired
    private RequestService requestService;

    @Autowired
    private UserService userService;

    @GetMapping
    @Operation(summary = "Get all open medicine requests (Public)")
    public ResponseEntity<List<MedicineRequest>> getAllRequests() {
        List<MedicineRequest> list = requestService.getAllRequests();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/my")
    @Operation(summary = "Retrieve current authenticated user's requests")
    public ResponseEntity<List<MedicineRequest>> getMyRequests(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User requester = userService.getUserById(userPrincipal.getId());
        List<MedicineRequest> list = requestService.getRequestsByRequester(requester);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get details of a specific medicine request")
    public ResponseEntity<MedicineRequest> getRequestById(@PathVariable Long id) {
        MedicineRequest request = requestService.getRequestById(id);
        return ResponseEntity.ok(request);
    }

    @PostMapping
    @Operation(summary = "Create a new medicine request listing")
    public ResponseEntity<MedicineRequest> createRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody MedicineRequestDto dto) {
        User requester = userService.getUserById(userPrincipal.getId());
        MedicineRequest created = requestService.createRequest(dto, requester);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update the status of a medicine request (e.g. mark FULFILLED)")
    public ResponseEntity<MedicineRequest> updateRequestStatus(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @RequestParam String status) {
        User user = userService.getUserById(userPrincipal.getId());
        MedicineRequest updated = requestService.updateRequestStatus(id, status, user);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a medicine request")
    public ResponseEntity<?> deleteRequest(@AuthenticationPrincipal UserPrincipal userPrincipal, @PathVariable Long id) {
        User user = userService.getUserById(userPrincipal.getId());
        requestService.deleteRequest(id, user);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Medicine request deleted successfully");
        return ResponseEntity.ok(response);
    }
}
