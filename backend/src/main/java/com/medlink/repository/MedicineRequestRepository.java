package com.medlink.repository;

import com.medlink.model.MedicineRequest;
import com.medlink.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicineRequestRepository extends JpaRepository<MedicineRequest, Long> {
    List<MedicineRequest> findAllByRequester(User requester);
    long countByRequester(User requester);
}
