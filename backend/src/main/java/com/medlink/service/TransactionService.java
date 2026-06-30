package com.medlink.service;

import com.medlink.exception.BadRequestException;
import com.medlink.exception.ResourceNotFoundException;
import com.medlink.model.Medicine;
import com.medlink.model.Transaction;
import com.medlink.model.User;
import com.medlink.repository.MedicineRepository;
import com.medlink.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private NotificationService notificationService;

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public List<Transaction> getTransactionsByBuyer(User buyer) {
        return transactionRepository.findAllByBuyer(buyer);
    }

    public List<Transaction> getTransactionsBySeller(User seller) {
        return transactionRepository.findAllBySeller(seller);
    }

    @Transactional
    public Transaction createTransaction(Long medicineId, Integer quantity, User buyer) {
        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine listing not found with id: " + medicineId));

        if (!medicine.getStatus().equals("APPROVED")) {
            throw new BadRequestException("This medicine listing is not approved or is no longer active.");
        }

        if (medicine.getDonor().getId().equals(buyer.getId())) {
            throw new BadRequestException("You cannot purchase/claim your own donated medicine.");
        }

        if (medicine.getQuantity() < quantity) {
            throw new BadRequestException("Insufficient quantity available. Requested: " + quantity + ", Available: " + medicine.getQuantity());
        }

        // Subtract quantity and update medicine
        medicine.setQuantity(medicine.getQuantity() - quantity);
        if (medicine.getQuantity() == 0) {
            medicine.setStatus("CLAIMED");
        }
        medicineRepository.save(medicine);

        // Build Transaction
        Transaction tx = new Transaction();
        tx.setMedicine(medicine);
        tx.setBuyer(buyer);
        tx.setSeller(medicine.getDonor());
        tx.setQuantity(quantity);
        tx.setPrice(medicine.getPrice());
        tx.setStatus("COMPLETED");

        Transaction saved = transactionRepository.save(tx);

        // Send alert to seller (donor)
        notificationService.sendNotification(
                medicine.getDonor(),
                "Your listing '" + medicine.getName() + "' was claimed/purchased by: " + buyer.getName() + " (Qty: " + quantity + ")",
                "NEW_MESSAGE"
        );

        // Send alert to buyer
        notificationService.sendNotification(
                buyer,
                "You have successfully claimed/purchased '" + medicine.getName() + "' (Qty: " + quantity + ") from seller: " + medicine.getDonor().getName(),
                "REQUEST_ACCEPTED"
        );

        return saved;
    }
}
