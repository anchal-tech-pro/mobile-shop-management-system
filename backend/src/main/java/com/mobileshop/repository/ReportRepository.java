package com.mobileshop.repository;

import com.mobileshop.entity.Sale;
import com.mobileshop.entity.Purchase;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReportRepository
        extends JpaRepository<Sale, Long> {

    // Total sales amount
    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s")
    BigDecimal getTotalSalesAmount();

    // Total purchase amount
    @Query("SELECT COALESCE(SUM(p.totalAmount), 0) FROM Purchase p")
    BigDecimal getTotalPurchaseAmount();

    // Sales between two dates
    @Query("""
            SELECT s FROM Sale s
            WHERE s.saleDate BETWEEN :startDate AND :endDate
            ORDER BY s.saleDate DESC
            """)
    List<Sale> getSalesBetweenDates(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Purchase between two dates
    @Query("""
            SELECT p FROM Purchase p
            WHERE p.purchaseDate BETWEEN :startDate AND :endDate
            ORDER BY p.purchaseDate DESC
            """)
    List<Purchase> getPurchasesBetweenDates(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Total number of sales
    @Query("SELECT COUNT(s) FROM Sale s")
    long countTotalSales();

    // Total number of purchases
    @Query("SELECT COUNT(p) FROM Purchase p")
    long countTotalPurchases();
}