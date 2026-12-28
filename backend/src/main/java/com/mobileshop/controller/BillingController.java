
package com.mobileshop.controller;

import com.mobileshop.dto.SalesResponse;
import com.mobileshop.entity.Sale;
import com.mobileshop.mapper.SalesMapper;
import com.mobileshop.service.BillingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    // Get invoice by sale ID
    @GetMapping("/sale/{saleId}")
    public ResponseEntity<SalesResponse> getInvoiceBySaleId(
            @PathVariable Long saleId) {

        Sale sale = billingService.getInvoiceBySaleId(saleId);

        return ResponseEntity.ok(SalesMapper.toDto(sale));
    }

    // Get invoice by invoice number
    @GetMapping("/invoice/{invoiceNumber}")
    public ResponseEntity<SalesResponse> getInvoiceByNumber(
            @PathVariable String invoiceNumber) {

        Sale sale = billingService.getInvoiceByNumber(invoiceNumber);

        return ResponseEntity.ok(SalesMapper.toDto(sale));
    }
}
