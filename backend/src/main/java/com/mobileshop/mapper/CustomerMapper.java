
package com.mobileshop.mapper;

import com.mobileshop.dto.CustomerRequest;
import com.mobileshop.entity.Customer;

public class CustomerMapper {

    private CustomerMapper() {
    }

    public static Customer toEntity(CustomerRequest request) {

        Customer customer = new Customer();

        customer.setName(request.getName());
        customer.setEmail(request.getEmail());
        customer.setPhone(request.getPhone());
        customer.setAddress(request.getAddress());

        return customer;
    }

    public static CustomerRequest toDto(Customer customer) {

        CustomerRequest request = new CustomerRequest();

        request.setName(customer.getName());
        request.setEmail(customer.getEmail());
        request.setPhone(customer.getPhone());
        request.setAddress(customer.getAddress());

        return request;
    }
}
