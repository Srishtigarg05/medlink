package com.medlink.service;

import com.medlink.dto.PasswordDto;
import com.medlink.dto.ProfileDto;
import com.medlink.dto.StatsResponse;
import com.medlink.exception.BadRequestException;
import com.medlink.exception.ResourceNotFoundException;
import com.medlink.model.Medicine;
import com.medlink.model.MedicineRequest;
import com.medlink.model.Transaction;
import com.medlink.model.User;
import com.medlink.repository.MedicineRepository;
import com.medlink.repository.MedicineRequestRepository;
import com.medlink.repository.TransactionRepository;
import com.medlink.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private MedicineRequestRepository requestRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    @Transactional
    public User updateProfile(Long userId, ProfileDto profileDto) {
        User user = getUserById(userId);

        if (!user.getEmail().equalsIgnoreCase(profileDto.getEmail()) && userRepository.existsByEmail(profileDto.getEmail())) {
            throw new BadRequestException("Email address already in use.");
        }

        user.setName(profileDto.getName());
        user.setEmail(profileDto.getEmail());
        user.setPhone(profileDto.getPhone());
        user.setAddress(profileDto.getAddress());
        user.setCity(profileDto.getCity());

        return userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long userId, PasswordDto passwordDto) {
        User user = getUserById(userId);

        if (!passwordEncoder.matches(passwordDto.getOldPassword(), user.getPassword())) {
            throw new BadRequestException("Current password does not match.");
        }

        user.setPassword(passwordEncoder.encode(passwordDto.getNewPassword()));
        userRepository.save(user);
    }

    public StatsResponse getDashboardStats(User user) {
        long totalDonations = medicineRepository.countByDonor(user);
        long activeListings = medicineRepository.countByDonorAndStatus(user, "APPROVED");
        long medicineRequests = requestRepository.countByRequester(user);
        long purchasedMedicines = transactionRepository.countByBuyer(user);

        // Compile recent activities from different streams dynamically
        List<ActivityLog> logs = new ArrayList<>();
        DateTimeFormatter df = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

        // 1. Medicine donations
        List<Medicine> donations = medicineRepository.findAllByDonor(user);
        for (Medicine m : donations) {
            logs.add(new ActivityLog(
                    "You listed medicine '" + m.getName() + "' for donation (" + m.getStatus() + ").",
                    m.getCreatedAt() != null ? m.getCreatedAt() : java.time.LocalDateTime.now()
            ));
        }

        // 2. Medicine requests
        List<MedicineRequest> reqs = requestRepository.findAllByRequester(user);
        for (MedicineRequest r : reqs) {
            logs.add(new ActivityLog(
                    "You requested medicine '" + r.getName() + "' (Qty: " + r.getQuantity() + ").",
                    r.getCreatedAt() != null ? r.getCreatedAt() : java.time.LocalDateTime.now()
            ));
        }

        // 3. Transactions as buyer
        List<Transaction> purchases = transactionRepository.findAllByBuyer(user);
        for (Transaction t : purchases) {
            logs.add(new ActivityLog(
                    "You claimed/purchased '" + t.getMedicine().getName() + "' (Qty: " + t.getQuantity() + ") from " + t.getSeller().getName() + ".",
                    t.getTransactionDate() != null ? t.getTransactionDate() : java.time.LocalDateTime.now()
            ));
        }

        // 4. Transactions as seller
        List<Transaction> sales = transactionRepository.findAllBySeller(user);
        for (Transaction t : sales) {
            logs.add(new ActivityLog(
                    "User '" + t.getBuyer().getName() + "' claimed quantity " + t.getQuantity() + " of your donated medicine '" + t.getMedicine().getName() + "'.",
                    t.getTransactionDate() != null ? t.getTransactionDate() : java.time.LocalDateTime.now()
            ));
        }

        // Sort by timestamp desc and map to strings
        List<String> activities = logs.stream()
                .sorted(Comparator.comparing(ActivityLog::getTimestamp).reversed())
                .limit(6)
                .map(log -> log.getMessage() + " [" + log.getTimestamp().format(df) + "]")
                .collect(Collectors.toList());

        return new StatsResponse(totalDonations, activeListings, medicineRequests, purchasedMedicines, activities);
    }

    private static class ActivityLog {
        private final String message;
        private final java.time.LocalDateTime timestamp;

        public ActivityLog(String message, java.time.LocalDateTime timestamp) {
            this.message = message;
            this.timestamp = timestamp;
        }

        public String getMessage() {
            return message;
        }

        public java.time.LocalDateTime getTimestamp() {
            return timestamp;
        }
    }
}
