package com.medlink.service;

import com.medlink.exception.BadRequestException;
import com.medlink.exception.ResourceNotFoundException;
import com.medlink.model.Medicine;
import com.medlink.model.User;
import com.medlink.repository.MedicineRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class MedicineService {

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private NotificationService notificationService;

    @Value("${medlink.upload-dir:uploads}")
    private String uploadDir;

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public List<Medicine> getMedicinesByDonor(User donor) {
        return medicineRepository.findAllByDonor(donor);
    }

    public Medicine getMedicineById(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));
    }

    @Transactional
    public Medicine createMedicine(Medicine medicine, MultipartFile file, User donor) {
        if (file != null && !file.isEmpty()) {
            String imagePath = saveImage(file);
            medicine.setImagePath(imagePath);
        }
        
        medicine.setDonor(donor);
        medicine.setStatus("PENDING"); // Default listing status
        
        Medicine saved = medicineRepository.save(medicine);

        // Notify admins or log
        return saved;
    }

    @Transactional
    public Medicine updateMedicine(Long id, Medicine details, MultipartFile file, User user) {
        Medicine medicine = getMedicineById(id);

        // Security check: Only donor or admin can edit
        if (!user.getRole().equals("ADMIN") && !medicine.getDonor().getId().equals(user.getId())) {
            throw new BadRequestException("You do not have permission to modify this listing.");
        }

        medicine.setName(details.getName());
        medicine.setManufacturer(details.getManufacturer());
        medicine.setCategory(details.getCategory());
        medicine.setQuantity(details.getQuantity());
        medicine.setExpiryDate(details.getExpiryDate());
        medicine.setDescription(details.getDescription());
        medicine.setLocation(details.getLocation());
        medicine.setPrice(details.getPrice());
        medicine.setBatchNumber(details.getBatchNumber());
        medicine.setManufacturingDate(details.getManufacturingDate());

        if (file != null && !file.isEmpty()) {
            // Delete old file if present
            if (medicine.getImagePath() != null) {
                deleteFile(medicine.getImagePath());
            }
            String imagePath = saveImage(file);
            medicine.setImagePath(imagePath);
        }

        return medicineRepository.save(medicine);
    }

    @Transactional
    public void deleteMedicine(Long id, User user) {
        Medicine medicine = getMedicineById(id);

        // Security check: Only donor or admin can delete
        if (!user.getRole().equals("ADMIN") && !medicine.getDonor().getId().equals(user.getId())) {
            throw new BadRequestException("You do not have permission to delete this listing.");
        }

        if (medicine.getImagePath() != null) {
            deleteFile(medicine.getImagePath());
        }

        medicineRepository.delete(medicine);
    }

    @Transactional
    public Medicine verifyListing(Long id, String status) {
        if (!status.equals("APPROVED") && !status.equals("REJECTED")) {
            throw new BadRequestException("Invalid status verification: Use APPROVED or REJECTED.");
        }

        Medicine medicine = getMedicineById(id);
        medicine.setStatus(status);
        Medicine updated = medicineRepository.save(medicine);

        // Notify donor
        String alertType = status.equals("APPROVED") ? "DONATION_APPROVED" : "DONATION_REJECTED";
        notificationService.sendNotification(
                medicine.getDonor(),
                "Your medicine listing '" + medicine.getName() + "' has been " + status.toLowerCase() + " by administration.",
                alertType
        );

        return updated;
    }

    public List<Medicine> searchActiveMedicines(String name, String category, String city, BigDecimal maxPrice, LocalDate expiryDate) {
        // Fallbacks for query mapping
        String queryName = (name != null && !name.trim().isEmpty()) ? name.trim() : null;
        String queryCategory = (category != null && !category.trim().isEmpty() && !category.equalsIgnoreCase("All")) ? category.trim() : null;
        String queryCity = (city != null && !city.trim().isEmpty()) ? city.trim() : null;
        
        return medicineRepository.findActiveListingsFiltered(queryName, queryCategory, queryCity, maxPrice, expiryDate);
    }

    private String saveImage(MultipartFile file) {
        try {
            Path directoryPath = Paths.get(uploadDir).toAbsolutePath();
            if (!Files.exists(directoryPath)) {
                Files.createDirectories(directoryPath);
            }

            String originalFileName = file.getOriginalFilename();
            String extension = "";
            if (originalFileName != null && originalFileName.contains(".")) {
                extension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }

            String fileName = UUID.randomUUID().toString() + extension;
            Path filePath = directoryPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Return relative path to database
            return uploadDir + "/" + fileName;
        } catch (IOException e) {
            throw new BadRequestException("Could not upload file: " + e.getMessage());
        }
    }

    private void deleteFile(String relativePath) {
        try {
            Path filePath = Paths.get(relativePath).toAbsolutePath();
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log warning but don't break operation
            System.err.println("Could not delete file: " + relativePath + ". Reason: " + e.getMessage());
        }
    }
}
