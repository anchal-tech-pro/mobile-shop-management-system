package com.mobileshop.service;

import com.mobileshop.repository.CustomerRepository;
import com.mobileshop.repository.DashboardRepository;
import com.mobileshop.repository.EmployeeRepository;
import com.mobileshop.repository.SupplierRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final DashboardRepository dashboardRepository;
    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final EmployeeRepository employeeRepository;

    public DashboardService(
            DashboardRepository dashboardRepository,
            CustomerRepository customerRepository,
            SupplierRepository supplierRepository,
            EmployeeRepository employeeRepository) {

        this.dashboardRepository = dashboardRepository;
        this.customerRepository = customerRepository;
        this.supplierRepository = supplierRepository;
        this.employeeRepository = employeeRepository;
    }

    public Map<String, Object> getDashboardStatistics() {

        Map<String, Object> statistics = new LinkedHashMap<>();

        statistics.put(
                "totalMobiles",
                dashboardRepository.countTotalMobiles()
        );

        statistics.put(
                "totalStock",
                dashboardRepository.getTotalStock()
        );

        statistics.put(
                "inventoryValue",
                dashboardRepository.getInventoryValue()
        );

        statistics.put(
                "lowStockMobiles",
                dashboardRepository.countLowStockMobiles()
        );

        statistics.put(
                "totalCustomers",
                customerRepository.count()
        );

        statistics.put(
                "totalSuppliers",
                supplierRepository.count()
        );

        statistics.put(
                "totalEmployees",
                employeeRepository.count()
        );

        return statistics;
    }
}