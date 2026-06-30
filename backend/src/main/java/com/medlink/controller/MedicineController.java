package com.medlink.controller;

import com.medlink.exception.BadRequestException;
import com.medlink.model.Medicine;
import com.medlink.model.User;
import com.medlink.security.UserPrincipal;
import com.medlink.service.MedicineService;
import com.medlink.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/medicines")
@Tag(name = "Medicine Listings", description = "Endpoints for creating, searching, updating, and deleting medicine listings")
public class MedicineController {

    @Autowired
    private MedicineService medicineService;

    @Autowired
    private UserService userService;

    @GetMapping
    @Operation(summary = "Search and filter active medicine listings (Public)")
    public ResponseEntity<List<Medicine>> searchMedicines(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate expiryDate) {
        List<Medicine> list = medicineService.searchActiveMedicines(name, category, city, maxPrice, expiryDate);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/my")
    @Operation(summary = "Retrieve current authenticated user's list of donations")
    public ResponseEntity<List<Medicine>> getMyDonations(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User user = userService.getUserById(userPrincipal.getId());
        List<Medicine> list = medicineService.getMedicinesByDonor(user);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Retrieve detailed information of a medicine listing by its ID")
    public ResponseEntity<Medicine> getMedicineById(@PathVariable Long id) {
        Medicine medicine = medicineService.getMedicineById(id);
        return ResponseEntity.ok(medicine);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Create a new medicine donation listing")
    public ResponseEntity<?> createMedicine(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam("name") String name,
            @RequestParam("manufacturer") String manufacturer,
            @RequestParam("category") String category,
            @RequestParam("quantity") Integer quantity,
            @RequestParam("expiryDate") String expiryDateStr,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("location") String location,
            @RequestParam(value = "price", defaultValue = "0.0") BigDecimal price,
            @RequestParam(value = "batchNumber", required = false) String batchNumber,
            @RequestParam(value = "manufacturingDate", required = false) String manufacturingDateStr,
            @RequestParam(value = "image", required = false) MultipartFile file) {

        User donor = userService.getUserById(userPrincipal.getId());

        Medicine medicine = new Medicine();
        medicine.setName(name);
        medicine.setManufacturer(manufacturer);
        medicine.setCategory(category);
        medicine.setQuantity(quantity);
        medicine.setDescription(description);
        medicine.setLocation(location);
        medicine.setPrice(price);
        medicine.setBatchNumber(batchNumber);

        try {
            medicine.setExpiryDate(LocalDate.parse(expiryDateStr));
            if (manufacturingDateStr != null && !manufacturingDateStr.trim().isEmpty()) {
                medicine.setManufacturingDate(LocalDate.parse(manufacturingDateStr));
            }
        } catch (Exception e) {
            throw new BadRequestException("Invalid date format. Use YYYY-MM-DD.");
        }

        Medicine created = medicineService.createMedicine(medicine, file, donor);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Update an existing medicine listing")
    public ResponseEntity<?> updateMedicine(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam("manufacturer") String manufacturer,
            @RequestParam("category") String category,
            @RequestParam("quantity") Integer quantity,
            @RequestParam("expiryDate") String expiryDateStr,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("location") String location,
            @RequestParam(value = "price", defaultValue = "0.0") BigDecimal price,
            @RequestParam(value = "batchNumber", required = false) String batchNumber,
            @RequestParam(value = "manufacturingDate", required = false) String manufacturingDateStr,
            @RequestParam(value = "image", required = false) MultipartFile file) {

        User user = userService.getUserById(userPrincipal.getId());

        Medicine medicineDetails = new Medicine();
        medicineDetails.setName(name);
        medicineDetails.setManufacturer(manufacturer);
        medicineDetails.setCategory(category);
        medicineDetails.setQuantity(quantity);
        medicineDetails.setDescription(description);
        medicineDetails.setLocation(location);
        medicineDetails.setPrice(price);
        medicineDetails.setBatchNumber(batchNumber);

        try {
            medicineDetails.setExpiryDate(LocalDate.parse(expiryDateStr));
            if (manufacturingDateStr != null && !manufacturingDateStr.trim().isEmpty()) {
                medicineDetails.setManufacturingDate(LocalDate.parse(manufacturingDateStr));
            }
        } catch (Exception e) {
            throw new BadRequestException("Invalid date format. Use YYYY-MM-DD.");
        }

        Medicine updated = medicineService.updateMedicine(id, medicineDetails, file, user);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a medicine listing")
    public ResponseEntity<?> deleteMedicine(@AuthenticationPrincipal UserPrincipal userPrincipal, @PathVariable Long id) {
        User user = userService.getUserById(userPrincipal.getId());
        medicineService.deleteMedicine(id, user);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Medicine listing deleted successfully");
        return ResponseEntity.ok(response);
    }
}
