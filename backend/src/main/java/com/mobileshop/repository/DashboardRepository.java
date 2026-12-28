package com.mobileshop.repository;

import com.mobileshop.entity.Mobile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface DashboardRepository
        extends JpaRepository<Mobile, Long> {

    // Total number of mobile products
    @Query("SELECT COUNT(m) FROM Mobile m")
    long countTotalMobiles();

    // Total available stock
    @Query("SELECT COALESCE(SUM(m.quantity), 0) FROM Mobile m")
    Long getTotalStock();

    // Total inventory value
    @Query("SELECT COALESCE(SUM(m.price * m.quantity), 0) FROM Mobile m")
    java.math.BigDecimal getInventoryValue();

    // Low stock products (quantity <= 5)
    @Query("SELECT COUNT(m) FROM Mobile m WHERE m.quantity <= 5")
    long countLowStockMobiles();
}