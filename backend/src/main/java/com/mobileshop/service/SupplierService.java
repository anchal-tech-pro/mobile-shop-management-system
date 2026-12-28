package com.mobileshop.service;

import com.mobileshop.entity.Supplier;
import com.mobileshop.exception.DuplicateResourceException;
import com.mobileshop.exception.ResourceNotFoundException;
import com.mobileshop.repository.SupplierRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public SupplierService(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    // Get all suppliers
    @Transactional(readOnly = true)
    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }

    // Get supplier by ID
    @Transactional(readOnly = true)
    public Supplier getSupplierById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Supplier not found with ID: " + id
                        )
                );
    }

    // Create supplier
    public Supplier createSupplier(Supplier supplier) {

        checkDuplicate(supplier, null);

        supplier.setId(null);

        return supplierRepository.save(supplier);
    }

    // Update supplier
    public Supplier updateSupplier(Long id, Supplier updatedSupplier) {

        Supplier existingSupplier = getSupplierById(id);

        checkDuplicate(updatedSupplier, id);

        existingSupplier.setName(updatedSupplier.getName());
        existingSupplier.setCompanyName(updatedSupplier.getCompanyName());
        existingSupplier.setEmail(updatedSupplier.getEmail());
        existingSupplier.setPhone(updatedSupplier.getPhone());
        existingSupplier.setAddress(updatedSupplier.getAddress());

        return supplierRepository.save(existingSupplier);
    }

    // Delete supplier
    public void deleteSupplier(Long id) {

        Supplier supplier = getSupplierById(id);

        supplierRepository.delete(supplier);
    }

    // Check duplicate email and phone
    private void checkDuplicate(Supplier supplier, Long currentId) {

        List<Supplier> suppliers = supplierRepository.findAll();

        for (Supplier existing : suppliers) {

            if (currentId != null && existing.getId().equals(currentId)) {
                continue;
            }

            if (supplier.getEmail() != null
                    && !supplier.getEmail().isBlank()
                    && existing.getEmail() != null
                    && existing.getEmail().equalsIgnoreCase(supplier.getEmail())) {

                throw new DuplicateResourceException(
                        "Supplier email already exists"
                );
            }

            if (supplier.getPhone() != null
                    && !supplier.getPhone().isBlank()
                    && existing.getPhone() != null
                    && existing.getPhone().equals(supplier.getPhone())) {

                throw new DuplicateResourceException(
                        "Supplier phone already exists"
                );
            }
        }
    }
}