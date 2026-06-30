package com.medlink.repository;

import com.medlink.model.Transaction;
import com.medlink.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findAllByBuyer(User buyer);
    List<Transaction> findAllBySeller(User seller);
    long countByBuyer(User buyer);
    long countBySeller(User seller);
}
