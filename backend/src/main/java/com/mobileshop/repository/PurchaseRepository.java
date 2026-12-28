
package com.mobileshop.repository;

import com.mobileshop.entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PurchaseRepository
        extends JpaRepository<Purchase, Long> {

    List<Purchase> findBySupplierId(Long supplierId);

    List<Purchase> findByMobileId(Long mobileId);

    List<Purchase> findByPurchaseDateBetween(
            LocalDateTime startDate,
            LocalDateTime endDate
    );
}
