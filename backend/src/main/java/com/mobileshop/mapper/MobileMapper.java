
package com.mobileshop.mapper;

import com.mobileshop.dto.MobileRequest;
import com.mobileshop.entity.Mobile;

public class MobileMapper {

    private MobileMapper() {
    }

    public static Mobile toEntity(MobileRequest request) {

        Mobile mobile = new Mobile();

        mobile.setBrand(request.getBrand());
        mobile.setModel(request.getModel());
        mobile.setDescription(request.getDescription());
        mobile.setPrice(request.getPrice());
        mobile.setQuantity(request.getQuantity());
        mobile.setRam(request.getRam());
        mobile.setStorage(request.getStorage());
        mobile.setColor(request.getColor());

        return mobile;
    }

    public static MobileRequest toDto(Mobile mobile) {

        MobileRequest request = new MobileRequest();

        request.setBrand(mobile.getBrand());
        request.setModel(mobile.getModel());
        request.setDescription(mobile.getDescription());
        request.setPrice(mobile.getPrice());
        request.setQuantity(mobile.getQuantity());
        request.setRam(mobile.getRam());
        request.setStorage(mobile.getStorage());
        request.setColor(mobile.getColor());

        return request;
    }
}
