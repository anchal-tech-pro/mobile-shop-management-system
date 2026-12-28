
package com.mobileshop.controller;

import com.mobileshop.dto.SalesResponse;
import com.mobileshop.entity.Sale;
import com.mobileshop.mapper.SalesMapper;
import com.mobileshop.repository.SalesRepository;
import com.mobileshop.service.SalesService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SalesController {

    private final SalesService salesService;
    private final SalesRepository salesRepository;

    public SalesController(
            SalesService salesService,
            SalesRepository salesRepository) {

        this.salesService = salesService;
        this.salesRepository = salesRepository;
    }

    // Get all sales
    @GetMapping
    public ResponseEntity<List<SalesResponse>> getAllSales() {

        List<SalesResponse> response = salesRepository.findAll()
                .stream()
                .map(SalesMapper::toDto)
                .toList();

        return ResponseEntity.ok(response);
    }

    // Get sale by ID
    @GetMapping("/{id}")
    public ResponseEntity<SalesResponse> getSaleById(
            @PathVariable Long id) {

        Sale sale = salesService.getSaleById(id);

        return ResponseEntity.ok(SalesMapper.toDto(sale));
    }

    // Get sales by customer
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<SalesResponse>> getSalesByCustomer(
            @PathVariable Long customerId) {

        List<SalesResponse> response =
                salesRepository.findByCustomerId(customerId)
                        .stream()
                        .map(SalesMapper::toDto)
                        .toList();

        return ResponseEntity.ok(response);
    }

    // Get sales by mobile
    @GetMapping("/mobile/{mobileId}")
    public ResponseEntity<List<SalesResponse>> getSalesByMobile(
            @PathVariable Long mobileId) {

        List<SalesResponse> response =
                salesRepository.findByMobileId(mobileId)
                        .stream()
                        .map(SalesMapper::toDto)
                        .toList();

        return ResponseEntity.ok(response);
    }

    // Create sale
    @PostMapping
    public ResponseEntity<SalesResponse> createSale(
            @RequestBody Sale sale) {

        Sale savedSale = salesService.createSale(sale);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(SalesMapper.toDto(savedSale));
    }

    // Update sale
    @PutMapping("/{id}")
    public ResponseEntity<SalesResponse> updateSale(
            @PathVariable Long id,
            @RequestBody Sale sale) {

        Sale updatedSale = salesService.updateSale(id, sale);

        return ResponseEntity.ok(SalesMapper.toDto(updatedSale));
    }

    // Delete sale
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSale(
            @PathVariable Long id) {

        salesService.deleteSale(id);

        return ResponseEntity.noContent().build();
    }
}
