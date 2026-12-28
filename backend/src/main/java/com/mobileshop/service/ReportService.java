
package com.mobileshop.service;

import com.mobileshop.entity.Mobile;
import com.mobileshop.entity.Sale;
import com.mobileshop.entity.Purchase;
import com.mobileshop.repository.ReportRepository;
import com.mobileshop.repository.MobileRepository;
import com.mobileshop.repository.CustomerRepository;
import com.mobileshop.repository.EmployeeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private static final int LOW_STOCK_LIMIT = 5;

    private final ReportRepository reportRepository;
    private final MobileRepository mobileRepository;
    private final CustomerRepository customerRepository;
    private final EmployeeRepository employeeRepository;

    public ReportService(
            ReportRepository reportRepository,
            MobileRepository mobileRepository,
            CustomerRepository customerRepository,
            EmployeeRepository employeeRepository) {

        this.reportRepository = reportRepository;
        this.mobileRepository = mobileRepository;
        this.customerRepository = customerRepository;
        this.employeeRepository = employeeRepository;
    }

    // Overall business report
    public Map<String, Object> getOverallReport() {

        Map<String, Object> report = new LinkedHashMap<>();

        List<Mobile> mobiles = mobileRepository.findAll();

        int totalStock = mobiles.stream()
                .mapToInt(mobile -> mobile.getQuantity() == null
                        ? 0 : mobile.getQuantity())
                .sum();

        long lowStockCount = mobiles.stream()
                .filter(mobile -> mobile.getQuantity() != null)
                .filter(mobile -> mobile.getQuantity() <= LOW_STOCK_LIMIT)
                .count();

        report.put("totalSalesAmount",
                reportRepository.getTotalSalesAmount());

        report.put("totalPurchaseAmount",
                reportRepository.getTotalPurchaseAmount());

        report.put("totalSales",
                reportRepository.countTotalSales());

        report.put("totalPurchases",
                reportRepository.countTotalPurchases());

        report.put("totalMobiles", mobiles.size());
        report.put("totalStock", totalStock);
        report.put("lowStockCount", lowStockCount);

        report.put("totalCustomers",
                customerRepository.count());

        report.put("totalEmployees",
                employeeRepository.count());

        return report;
    }

    // Inventory report
    public Map<String, Object> getInventoryReport() {

        List<Mobile> mobiles = mobileRepository.findAll();

        List<Map<String, Object>> lowStockMobiles =
                new ArrayList<>();

        int totalStock = 0;
        int outOfStock = 0;

        for (Mobile mobile : mobiles) {

            int quantity = mobile.getQuantity() == null
                    ? 0 : mobile.getQuantity();

            totalStock += quantity;

            if (quantity == 0) {
                outOfStock++;
            }

            if (quantity <= LOW_STOCK_LIMIT) {

                Map<String, Object> item =
                        new LinkedHashMap<>();

                item.put("mobileId", mobile.getId());
                item.put("brand", mobile.getBrand());
                item.put("model", mobile.getModel());
                item.put("quantity", quantity);

                lowStockMobiles.add(item);
            }
        }

        Map<String, Object> report = new LinkedHashMap<>();

        report.put("totalMobiles", mobiles.size());
        report.put("totalStock", totalStock);
        report.put("outOfStock", outOfStock);
        report.put("lowStockCount", lowStockMobiles.size());
        report.put("lowStockLimit", LOW_STOCK_LIMIT);
        report.put("lowStockMobiles", lowStockMobiles);

        return report;
    }

    // Sales report between dates
    public Map<String, Object> getSalesReport(
            LocalDate startDate,
            LocalDate endDate) {

        validateDates(startDate, endDate);

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Sale> sales =
                reportRepository.getSalesBetweenDates(start, end);

        BigDecimal totalAmount = BigDecimal.ZERO;

        List<Map<String, Object>> saleDetails =
                new ArrayList<>();

        for (Sale sale : sales) {

            if (sale.getTotalAmount() != null) {
                totalAmount = totalAmount.add(
                        sale.getTotalAmount());
            }

            Map<String, Object> item =
                    new LinkedHashMap<>();

            item.put("saleId", sale.getId());
            item.put("invoiceNumber", sale.getInvoiceNumber());
            item.put("quantity", sale.getQuantity());
            item.put("sellingPrice", sale.getSellingPrice());
            item.put("totalAmount", sale.getTotalAmount());
            item.put("saleDate", sale.getSaleDate());
            item.put("paymentMethod", sale.getPaymentMethod());

            saleDetails.add(item);
        }

        Map<String, Object> report = new LinkedHashMap<>();

        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("totalTransactions", sales.size());
        report.put("totalSalesAmount", totalAmount);
        report.put("sales", saleDetails);

        return report;
    }

    // Purchase report between dates
    public Map<String, Object> getPurchaseReport(
            LocalDate startDate,
            LocalDate endDate) {

        validateDates(startDate, endDate);

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Purchase> purchases =
                reportRepository.getPurchasesBetweenDates(
                        start, end);

        BigDecimal totalAmount = BigDecimal.ZERO;

        List<Map<String, Object>> purchaseDetails =
                new ArrayList<>();

        for (Purchase purchase : purchases) {

            if (purchase.getTotalAmount() != null) {
                totalAmount = totalAmount.add(
                        purchase.getTotalAmount());
            }

            Map<String, Object> item =
                    new LinkedHashMap<>();

            item.put("purchaseId", purchase.getId());
            item.put("quantity", purchase.getQuantity());
            item.put("purchasePrice", purchase.getPurchasePrice());
            item.put("totalAmount", purchase.getTotalAmount());
            item.put("purchaseDate", purchase.getPurchaseDate());

            purchaseDetails.add(item);
        }

        Map<String, Object> report = new LinkedHashMap<>();

        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("totalTransactions", purchases.size());
        report.put("totalPurchaseAmount", totalAmount);
        report.put("purchases", purchaseDetails);

        return report;
    }

    // Monthly sales versus purchases
    public Map<String, Object> getMonthlyReport(int year) {

        if (year < 2000 || year > 2100) {
            throw new IllegalArgumentException(
                    "Please provide a valid year");
        }

        LocalDateTime start =
                LocalDate.of(year, 1, 1).atStartOfDay();

        LocalDateTime end =
                LocalDate.of(year, 12, 31).atTime(LocalTime.MAX);

        List<Sale> sales =
                reportRepository.getSalesBetweenDates(start, end);

        List<Purchase> purchases =
                reportRepository.getPurchasesBetweenDates(
                        start, end);

        BigDecimal[] monthlySales = new BigDecimal[12];
        BigDecimal[] monthlyPurchases = new BigDecimal[12];

        for (int i = 0; i < 12; i++) {
            monthlySales[i] = BigDecimal.ZERO;
            monthlyPurchases[i] = BigDecimal.ZERO;
        }

        for (Sale sale : sales) {

            if (sale.getSaleDate() != null
                    && sale.getTotalAmount() != null) {

                int month =
                        sale.getSaleDate().getMonthValue() - 1;

                monthlySales[month] =
                        monthlySales[month].add(
                                sale.getTotalAmount());
            }
        }

        for (Purchase purchase : purchases) {

            if (purchase.getPurchaseDate() != null
                    && purchase.getTotalAmount() != null) {

                int month =
                        purchase.getPurchaseDate().getMonthValue() - 1;

                monthlyPurchases[month] =
                        monthlyPurchases[month].add(
                                purchase.getTotalAmount());
            }
        }

        String[] monthNames = {
                "Jan", "Feb", "Mar", "Apr",
                "May", "Jun", "Jul", "Aug",
                "Sep", "Oct", "Nov", "Dec"
        };

        List<Map<String, Object>> monthlyData =
                new ArrayList<>();

        for (int i = 0; i < 12; i++) {

            Map<String, Object> item =
                    new LinkedHashMap<>();

            item.put("month", monthNames[i]);
            item.put("sales", monthlySales[i]);
            item.put("purchases", monthlyPurchases[i]);

            monthlyData.add(item);
        }

        Map<String, Object> report = new LinkedHashMap<>();

        report.put("year", year);
        report.put("monthlyData", monthlyData);

        return report;
    }

    // Date validation
    private void validateDates(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException(
                    "Start date and end date are required");
        }

        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "End date cannot be before start date");
        }
    }
}
