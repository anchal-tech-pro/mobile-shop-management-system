
package com.mobileshop.service;

import com.mobileshop.entity.Sale;
import com.mobileshop.exception.ResourceNotFoundException;
import com.mobileshop.repository.SalesRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BillingService {

    private final SalesRepository salesRepository;

    public BillingService(SalesRepository salesRepository) {
        this.salesRepository = salesRepository;
    }

    public Sale getInvoiceBySaleId(Long saleId) {

        return salesRepository.findById(saleId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Invoice not found for Sale ID: " + saleId
                        )
                );
    }

    public Sale getInvoiceByNumber(String invoiceNumber) {

        return salesRepository.findByInvoiceNumber(invoiceNumber)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Invoice not found: " + invoiceNumber
                        )
                );
    }
}
