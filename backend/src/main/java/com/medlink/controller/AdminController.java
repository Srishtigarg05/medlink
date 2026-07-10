package com.medlink.controller;

import com.medlink.dto.StatsResponse;
import com.medlink.model.Medicine;
import com.medlink.model.User;
import com.medlink.repository.MedicineRepository;
import com.medlink.repository.MedicineRequestRepository;
import com.medlink.repository.TransactionRepository;
import com.medlink.repository.UserRepository;
import com.medlink.security.UserPrincipal;
import com.medlink.service.MedicineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Operations", description = "Endpoints restricted to administrative roles for user auditing and listing moderation")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private MedicineRequestRepository requestRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private MedicineService medicineService;

    @GetMapping("/users")
    @Operation(summary = "Get list of all registered platform users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/medicines")
    @Operation(summary = "Get list of all medicine listings including pending ones")
    public ResponseEntity<List<Medicine>> getAllMedicines() {
        return ResponseEntity.ok(medicineService.getAllMedicines());
    }

    @PutMapping("/medicines/{id}/verify")
    @Operation(summary = "Approve or reject a pending medicine listing")
    public ResponseEntity<Medicine> verifyListing(
            @PathVariable Long id,
            @RequestParam String status) {
        Medicine verified = medicineService.verifyListing(id, status);
        return ResponseEntity.ok(verified);
    }

    @DeleteMapping("/medicines/{id}")
    @Operation(summary = "Delete an inappropriate listing")
    public ResponseEntity<?> deleteListing(@AuthenticationPrincipal UserPrincipal userPrincipal, @PathVariable Long id) {
        User user = userRepository.findById(userPrincipal.getId()).orElseThrow();
        medicineService.deleteMedicine(id, user);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Listing deleted by administrator");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/stats")
    @Operation(summary = "Get global administrator analytics and statistics")
    public ResponseEntity<StatsResponse> getAdminStats() {
        long totalUsers = userRepository.count();
        long pendingListings = medicineRepository.countByStatus("PENDING");
        long activeListings = medicineRepository.countByStatus("APPROVED");
        long totalRequests = requestRepository.count();
        long totalTransactions = transactionRepository.count();

        StatsResponse stats = new StatsResponse();
        stats.setTotalUsers(totalUsers);
        stats.setPendingListings(pendingListings);
        stats.setActiveListings(activeListings);
        stats.setMedicineRequests(totalRequests);
        stats.setPurchasedMedicines(totalTransactions);

        return ResponseEntity.ok(stats);
    }
}
