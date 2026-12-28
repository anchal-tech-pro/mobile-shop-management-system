
package com.mobileshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PurchaseResponse(
        Long id,
        SupplierSummary supplier,
        MobileSummary mobile,
        Integer quantity,
        BigDecimal purchasePrice,
        BigDecimal totalAmount,
        LocalDateTime purchaseDate
) {

    public record SupplierSummary(
            Long id,
            String name,
            String companyName
    ) {}

    public record MobileSummary(
            Long id,
            String brand,
            String model
    ) {}
}
