
package com.mobileshop.service;

import com.mobileshop.dto.PurchaseResponse;
import com.mobileshop.entity.Mobile;
import com.mobileshop.entity.Purchase;
import com.mobileshop.entity.Supplier;
import com.mobileshop.exception.ResourceNotFoundException;
import com.mobileshop.repository.MobileRepository;
import com.mobileshop.repository.PurchaseRepository;
import com.mobileshop.repository.SupplierRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final MobileRepository mobileRepository;
    private final SupplierRepository supplierRepository;

    public PurchaseService(
            PurchaseRepository purchaseRepository,
            MobileRepository mobileRepository,
            SupplierRepository supplierRepository) {

        this.purchaseRepository = purchaseRepository;
        this.mobileRepository = mobileRepository;
        this.supplierRepository = supplierRepository;
    }

    // Convert Purchase entity into DTO
    private PurchaseResponse toResponse(Purchase purchase) {

        Supplier supplier = purchase.getSupplier();
        Mobile mobile = purchase.getMobile();

        return new PurchaseResponse(
                purchase.getId(),

                new PurchaseResponse.SupplierSummary(
                        supplier.getId(),
                        supplier.getName(),
                        supplier.getCompanyName()
                ),

                new PurchaseResponse.MobileSummary(
                        mobile.getId(),
                        mobile.getBrand(),
                        mobile.getModel()
                ),

                purchase.getQuantity(),
                purchase.getPurchasePrice(),
                purchase.getTotalAmount(),
                purchase.getPurchaseDate()
        );
    }

    // Get all purchases
    @Transactional(readOnly = true)
    public List<PurchaseResponse> getAllPurchases() {

        return purchaseRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get purchase by ID
    @Transactional(readOnly = true)
    public PurchaseResponse getPurchaseById(Long id) {

        Purchase purchase = purchaseRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Purchase not found with ID: " + id
                        )
                );

        return toResponse(purchase);
    }

    // Create purchase and increase mobile stock
    public PurchaseResponse createPurchase(
            Long supplierId,
            Long mobileId,
            Integer quantity,
            BigDecimal purchasePrice,
            String notes) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Purchase quantity must be greater than zero"
            );
        }

        if (purchasePrice == null
                || purchasePrice.compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "Purchase price must be greater than zero"
            );
        }

        Supplier supplier = supplierRepository.findById(supplierId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Supplier not found: " + supplierId
                        )
                );

        Mobile mobile = mobileRepository.findById(mobileId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Mobile not found: " + mobileId
                        )
                );

        if (mobile.getQuantity() == null
                || mobile.getQuantity() < 0) {

            throw new IllegalArgumentException(
                    "Invalid existing mobile stock"
            );
        }

        if (quantity > Integer.MAX_VALUE - mobile.getQuantity()) {
            throw new IllegalArgumentException(
                    "Stock quantity exceeds the allowed limit"
            );
        }

        mobile.setQuantity(mobile.getQuantity() + quantity);

        Purchase purchase = new Purchase();
        purchase.setSupplier(supplier);
        purchase.setMobile(mobile);
        purchase.setQuantity(quantity);
        purchase.setPurchasePrice(purchasePrice);
        purchase.setTotalAmount(
                purchasePrice.multiply(BigDecimal.valueOf(quantity))
        );
        purchase.setNotes(notes);

        mobileRepository.save(mobile);

        Purchase savedPurchase = purchaseRepository.save(purchase);

        return toResponse(savedPurchase);
    }

    // Get purchases by supplier
    @Transactional(readOnly = true)
    public List<PurchaseResponse> getPurchasesBySupplier(Long supplierId) {

        if (!supplierRepository.existsById(supplierId)) {
            throw new ResourceNotFoundException(
                    "Supplier not found: " + supplierId
            );
        }

        return purchaseRepository.findBySupplierId(supplierId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get purchases by mobile
    @Transactional(readOnly = true)
    public List<PurchaseResponse> getPurchasesByMobile(Long mobileId) {

        if (!mobileRepository.existsById(mobileId)) {
            throw new ResourceNotFoundException(
                    "Mobile not found: " + mobileId
            );
        }

        return purchaseRepository.findByMobileId(mobileId)
                .stream()
                .map(this::toResponse)
                .toList();
    }
}
