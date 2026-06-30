package com.medlink.repository;

import com.medlink.model.Medicine;
import com.medlink.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    List<Medicine> findAllByDonor(User donor);

    long countByDonor(User donor);

    long countByDonorAndStatus(User donor, String status);

    @Query("SELECT COUNT(m) FROM Medicine m WHERE m.status = :status")
    long countByStatus(@Param("status") String status);

    @Query("SELECT m FROM Medicine m WHERE m.status = 'APPROVED' AND m.quantity > 0 " +
            "AND (:name IS NULL OR LOWER(m.name) LIKE LOWER(CONCAT('%', :name, '%'))) " +
            "AND (:category IS NULL OR m.category = :category) " +
            "AND (:city IS NULL OR LOWER(m.location) LIKE LOWER(CONCAT('%', :city, '%'))) " +
            "AND (:maxPrice IS NULL OR m.price <= :maxPrice) " +
            "AND (:expiryDate IS NULL OR m.expiryDate <= :expiryDate) " +
            "AND m.expiryDate >= CURRENT_DATE")
    List<Medicine> findActiveListingsFiltered(
            @Param("name") String name,
            @Param("category") String category,
            @Param("city") String city,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("expiryDate") LocalDate expiryDate);
}
