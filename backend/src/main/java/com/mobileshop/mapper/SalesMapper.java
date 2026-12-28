
package com.mobileshop.mapper;

import com.mobileshop.dto.SalesResponse;
import com.mobileshop.entity.Sale;

public class SalesMapper {

    private SalesMapper() {
    }

    public static SalesResponse toDto(Sale sale) {

        SalesResponse response = new SalesResponse();

        response.setSaleId(sale.getId());

        if (sale.getCustomer() != null) {
            response.setCustomerId(sale.getCustomer().getId());
            response.setCustomerName(sale.getCustomer().getName());
        }

        if (sale.getMobile() != null) {
            response.setMobileId(sale.getMobile().getId());
            response.setMobileBrand(sale.getMobile().getBrand());
            response.setMobileModel(sale.getMobile().getModel());
        }

        response.setQuantity(sale.getQuantity());
        response.setSellingPrice(sale.getSellingPrice());
        response.setTotalAmount(sale.getTotalAmount());
        response.setPaymentMethod(sale.getPaymentMethod());
        response.setInvoiceNumber(sale.getInvoiceNumber());
        response.setSaleDate(sale.getSaleDate());

        return response;
    }
}
