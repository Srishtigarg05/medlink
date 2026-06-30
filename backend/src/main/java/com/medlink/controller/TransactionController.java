package com.medlink.controller;

import com.medlink.model.Transaction;
import com.medlink.model.User;
import com.medlink.security.UserPrincipal;
import com.medlink.service.TransactionService;
import com.medlink.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@Tag(name = "Transactions", description = "Endpoints for claiming/purchasing medicines and viewing trade logs")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    @Autowired
    private UserService userService;

    @PostMapping
    @Operation(summary = "Claim or purchase a specified quantity of a medicine listing")
    public ResponseEntity<Transaction> claimMedicine(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam Long medicineId,
            @RequestParam Integer quantity) {
        User buyer = userService.getUserById(userPrincipal.getId());
        Transaction tx = transactionService.createTransaction(medicineId, quantity, buyer);
        return new ResponseEntity<>(tx, HttpStatus.CREATED);
    }

    @GetMapping("/my-purchases")
    @Operation(summary = "Get current user's list of claims (purchases)")
    public ResponseEntity<List<Transaction>> getMyPurchases(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User buyer = userService.getUserById(userPrincipal.getId());
        List<Transaction> list = transactionService.getTransactionsByBuyer(buyer);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/my-sales")
    @Operation(summary = "Get claims/purchases placed on user's donated listings")
    public ResponseEntity<List<Transaction>> getMySales(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User seller = userService.getUserById(userPrincipal.getId());
        List<Transaction> list = transactionService.getTransactionsBySeller(seller);
        return ResponseEntity.ok(list);
    }
}
