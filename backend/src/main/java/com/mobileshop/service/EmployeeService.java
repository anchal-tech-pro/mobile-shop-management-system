package com.mobileshop.service;

import com.mobileshop.entity.Employee;
import com.mobileshop.exception.DuplicateResourceException;
import com.mobileshop.exception.ResourceNotFoundException;
import com.mobileshop.repository.EmployeeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // Get all employees
    @Transactional(readOnly = true)
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // Get employee by ID
    @Transactional(readOnly = true)
    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Employee not found with ID: " + id
                        )
                );
    }

    // Create employee
    public Employee createEmployee(Employee employee) {

        checkDuplicate(employee, null);

        employee.setId(null);

        return employeeRepository.save(employee);
    }

    // Update employee
    public Employee updateEmployee(Long id, Employee updatedEmployee) {

        Employee existingEmployee = getEmployeeById(id);

        checkDuplicate(updatedEmployee, id);

        existingEmployee.setName(updatedEmployee.getName());
        existingEmployee.setEmail(updatedEmployee.getEmail());
        existingEmployee.setPhone(updatedEmployee.getPhone());
        existingEmployee.setDesignation(updatedEmployee.getDesignation());
        existingEmployee.setSalary(updatedEmployee.getSalary());
        existingEmployee.setJoiningDate(updatedEmployee.getJoiningDate());

        return employeeRepository.save(existingEmployee);
    }

    // Delete employee
    public void deleteEmployee(Long id) {

        Employee employee = getEmployeeById(id);

        employeeRepository.delete(employee);
    }

    // Check duplicate email and phone
    private void checkDuplicate(Employee employee, Long currentId) {

        List<Employee> employees = employeeRepository.findAll();

        for (Employee existing : employees) {

            if (currentId != null
                    && existing.getId().equals(currentId)) {
                continue;
            }

            if (employee.getEmail() != null
                    && existing.getEmail() != null
                    && existing.getEmail().equalsIgnoreCase(
                            employee.getEmail())) {

                throw new DuplicateResourceException(
                        "Employee email already exists"
                );
            }

            if (employee.getPhone() != null
                    && !employee.getPhone().isBlank()
                    && existing.getPhone() != null
                    && existing.getPhone().equals(employee.getPhone())) {

                throw new DuplicateResourceException(
                        "Employee phone already exists"
                );
            }
        }
    }
}