
package com.mobileshop.service;

import com.mobileshop.entity.Customer;
import com.mobileshop.entity.Mobile;
import com.mobileshop.entity.Sale;
import com.mobileshop.exception.ResourceNotFoundException;
import com.mobileshop.repository.CustomerRepository;
import com.mobileshop.repository.MobileRepository;
import com.mobileshop.repository.SalesRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class SalesService {

    private final SalesRepository salesRepository;
    private final MobileRepository mobileRepository;
    private final CustomerRepository customerRepository;

    public SalesService(
            SalesRepository salesRepository,
            MobileRepository mobileRepository,
            CustomerRepository customerRepository) {

        this.salesRepository = salesRepository;
        this.mobileRepository = mobileRepository;
        this.customerRepository = customerRepository;
    }

    public List<Sale> getAllSales() {
        return salesRepository.findAll();
    }

    public Sale getSaleById(Long id) {
        return salesRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Sale not found with ID: " + id
                        )
                );
    }

    public Sale createSale(Sale sale) {

        validateSale(sale);

        String invoice = normalizeInvoice(sale.getInvoiceNumber());
        checkDuplicateInvoice(invoice, null);

        Mobile mobile = mobileRepository.findById(
                sale.getMobile().getId()
        ).orElseThrow(() ->
                new ResourceNotFoundException("Mobile not found")
        );

        Customer customer = customerRepository.findById(
                sale.getCustomer().getId()
        ).orElseThrow(() ->
                new ResourceNotFoundException("Customer not found")
        );

        if (mobile.getQuantity() < sale.getQuantity()) {
            throw new IllegalArgumentException("Insufficient mobile stock");
        }

        mobile.setQuantity(mobile.getQuantity() - sale.getQuantity());
        mobileRepository.save(mobile);

        sale.setId(null);
        sale.setMobile(mobile);
        sale.setCustomer(customer);
        sale.setInvoiceNumber(invoice);

        return salesRepository.save(sale);
    }

    public Sale updateSale(Long id, Sale updatedSale) {

        Sale existingSale = getSaleById(id);

        validateSale(updatedSale);

        String invoice = normalizeInvoice(
                updatedSale.getInvoiceNumber()
        );

        checkDuplicateInvoice(invoice, id);

        Mobile oldMobile = existingSale.getMobile();

        Mobile newMobile = mobileRepository.findById(
                updatedSale.getMobile().getId()
        ).orElseThrow(() ->
                new ResourceNotFoundException("Mobile not found")
        );

        Customer customer = customerRepository.findById(
                updatedSale.getCustomer().getId()
        ).orElseThrow(() ->
                new ResourceNotFoundException("Customer not found")
        );

        // Restore previous sold quantity.
        oldMobile.setQuantity(
                oldMobile.getQuantity() + existingSale.getQuantity()
        );

        // Check stock after restoring the old sale.
        if (newMobile.getQuantity() < updatedSale.getQuantity()) {
            throw new IllegalArgumentException("Insufficient mobile stock");
        }

        // Deduct the updated sale quantity.
        newMobile.setQuantity(
                newMobile.getQuantity() - updatedSale.getQuantity()
        );

        mobileRepository.save(oldMobile);

        if (!oldMobile.getId().equals(newMobile.getId())) {
            mobileRepository.save(newMobile);
        }

        existingSale.setCustomer(customer);
        existingSale.setMobile(newMobile);
        existingSale.setQuantity(updatedSale.getQuantity());
        existingSale.setSellingPrice(updatedSale.getSellingPrice());
        existingSale.setPaymentMethod(updatedSale.getPaymentMethod());
        existingSale.setInvoiceNumber(invoice);

        return salesRepository.save(existingSale);
    }

    public void deleteSale(Long id) {

        Sale sale = getSaleById(id);

        Mobile mobile = sale.getMobile();

        mobile.setQuantity(
                mobile.getQuantity() + sale.getQuantity()
        );

        mobileRepository.save(mobile);
        salesRepository.delete(sale);
    }

    private void validateSale(Sale sale) {

        if (sale.getQuantity() == null || sale.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Sale quantity must be greater than zero"
            );
        }

        if (sale.getSellingPrice() == null ||
                sale.getSellingPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Selling price must be greater than zero"
            );
        }

        if (sale.getMobile() == null ||
                sale.getMobile().getId() == null) {
            throw new IllegalArgumentException("Mobile ID is required");
        }

        if (sale.getCustomer() == null ||
                sale.getCustomer().getId() == null) {
            throw new IllegalArgumentException("Customer ID is required");
        }
    }

    private String normalizeInvoice(String invoice) {
        if (invoice == null || invoice.isBlank()) {
            return null;
        }
        return invoice.trim();
    }

    private void checkDuplicateInvoice(String invoice, Long currentSaleId) {

        if (invoice == null) {
            return;
        }

        salesRepository.findByInvoiceNumber(invoice)
                .ifPresent(existing -> {
                    if (!existing.getId().equals(currentSaleId)) {
                        throw new IllegalArgumentException(
                                "Invoice number already exists"
                        );
                    }
                });
    }
}
