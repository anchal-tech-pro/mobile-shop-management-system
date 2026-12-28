
package com.mobileshop.controller;

import com.mobileshop.dto.MobileRequest;
import com.mobileshop.entity.Mobile;
import com.mobileshop.mapper.MobileMapper;
import com.mobileshop.service.MobileService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mobiles")
public class MobileController {

    private final MobileService mobileService;

    public MobileController(MobileService mobileService) {
        this.mobileService = mobileService;
    }

    // Get all mobiles
    @GetMapping
    public ResponseEntity<List<Mobile>> getAllMobiles() {
        return ResponseEntity.ok(mobileService.getAllMobiles());
    }

    // Get mobile by ID
    @GetMapping("/{id}")
    public ResponseEntity<Mobile> getMobileById(@PathVariable Long id) {
        return ResponseEntity.ok(mobileService.getMobileById(id));
    }

    // Search mobiles by brand
    @GetMapping("/search")
    public ResponseEntity<List<Mobile>> searchByBrand(
            @RequestParam String brand) {

        return ResponseEntity.ok(mobileService.searchByBrand(brand));
    }

    // Get low-stock mobiles
    @GetMapping("/low-stock")
    public ResponseEntity<List<Mobile>> getLowStockMobiles(
            @RequestParam(defaultValue = "5") Integer threshold) {

        return ResponseEntity.ok(
                mobileService.getLowStockMobiles(threshold));
    }

    // Add new mobile
    @PostMapping
    public ResponseEntity<Mobile> createMobile(
            @Valid @RequestBody MobileRequest request) {

        Mobile mobile = MobileMapper.toEntity(request);

        Mobile savedMobile = mobileService.createMobile(mobile);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedMobile);
    }

    // Update mobile
    @PutMapping("/{id}")
    public ResponseEntity<Mobile> updateMobile(
            @PathVariable Long id,
            @Valid @RequestBody MobileRequest request) {

        Mobile mobile = MobileMapper.toEntity(request);

        return ResponseEntity.ok(
                mobileService.updateMobile(id, mobile));
    }

    // Delete mobile
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMobile(@PathVariable Long id) {

        mobileService.deleteMobile(id);

        return ResponseEntity.noContent().build();
    }
}
