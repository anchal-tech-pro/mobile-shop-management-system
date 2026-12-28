
package com.mobileshop.controller;

import com.mobileshop.dto.PurchaseResponse;
import com.mobileshop.service.PurchaseService;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/purchases")
@Validated
public class PurchaseController {

    private final PurchaseService purchaseService;

    public PurchaseController(PurchaseService purchaseService) {
        this.purchaseService = purchaseService;
    }

    // Get all purchases
    @GetMapping
    public ResponseEntity<List<PurchaseResponse>> getAllPurchases() {
        return ResponseEntity.ok(
                purchaseService.getAllPurchases()
        );
    }

    // Get purchase by ID
    @GetMapping("/{id}")
    public ResponseEntity<PurchaseResponse> getPurchaseById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                purchaseService.getPurchaseById(id)
        );
    }

    // Create purchase
    @PostMapping
    public ResponseEntity<PurchaseResponse> createPurchase(
            @RequestParam @NotNull Long supplierId,
            @RequestParam @NotNull Long mobileId,
            @RequestParam @NotNull @Min(1) Integer quantity,
            @RequestParam @NotNull @DecimalMin("0.01") BigDecimal purchasePrice,
            @RequestParam(required = false) String notes) {

        PurchaseResponse purchase = purchaseService.createPurchase(
                supplierId,
                mobileId,
                quantity,
                purchasePrice,
                notes
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(purchase);
    }

    // Get purchases by supplier
    @GetMapping("/supplier/{supplierId}")
    public ResponseEntity<List<PurchaseResponse>> getPurchasesBySupplier(
            @PathVariable Long supplierId) {

        return ResponseEntity.ok(
                purchaseService.getPurchasesBySupplier(supplierId)
        );
    }

    // Get purchases by mobile
    @GetMapping("/mobile/{mobileId}")
    public ResponseEntity<List<PurchaseResponse>> getPurchasesByMobile(
            @PathVariable Long mobileId) {

        return ResponseEntity.ok(
                purchaseService.getPurchasesByMobile(mobileId)
        );
    }
}
