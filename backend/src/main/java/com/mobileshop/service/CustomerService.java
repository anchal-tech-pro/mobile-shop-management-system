
package com.mobileshop.service;

import com.mobileshop.entity.Customer;
import com.mobileshop.exception.DuplicateResourceException;
import com.mobileshop.exception.ResourceNotFoundException;
import com.mobileshop.repository.CustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customer not found with ID: " + id
                        )
                );
    }

    public Customer createCustomer(Customer customer) {

        if (customer.getEmail() != null &&
                customerRepository.existsByEmailIgnoreCase(
                        customer.getEmail())) {
            throw new DuplicateResourceException(
                    "Email already registered"
            );
        }

        if (customer.getPhone() != null &&
                customerRepository.existsByPhone(customer.getPhone())) {
            throw new DuplicateResourceException(
                    "Phone number already registered"
            );
        }

        customer.setId(null);
        return customerRepository.save(customer);
    }

    public Customer updateCustomer(Long id, Customer updatedCustomer) {

        Customer existingCustomer = getCustomerById(id);

        existingCustomer.setName(updatedCustomer.getName());
        existingCustomer.setEmail(updatedCustomer.getEmail());
        existingCustomer.setPhone(updatedCustomer.getPhone());
        existingCustomer.setAddress(updatedCustomer.getAddress());

        return customerRepository.save(existingCustomer);
    }

    public void deleteCustomer(Long id) {
        Customer customer = getCustomerById(id);
        customerRepository.delete(customer);
    }
}
