
package com.mobileshop.service;

import com.mobileshop.entity.Mobile;
import com.mobileshop.exception.ResourceNotFoundException;
import com.mobileshop.repository.MobileRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MobileService {

    private final MobileRepository mobileRepository;

    public MobileService(MobileRepository mobileRepository) {
        this.mobileRepository = mobileRepository;
    }

    public List<Mobile> getAllMobiles() {
        return mobileRepository.findAll();
    }

    public Mobile getMobileById(Long id) {
        return mobileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Mobile not found with ID: " + id));
    }

    public Mobile createMobile(Mobile mobile) {
        mobile.setId(null);
        return mobileRepository.save(mobile);
    }

    public Mobile updateMobile(Long id, Mobile updatedMobile) {

        Mobile existingMobile = getMobileById(id);

        existingMobile.setBrand(updatedMobile.getBrand());
        existingMobile.setModel(updatedMobile.getModel());
        existingMobile.setDescription(updatedMobile.getDescription());
        existingMobile.setPrice(updatedMobile.getPrice());
        existingMobile.setQuantity(updatedMobile.getQuantity());
        existingMobile.setRam(updatedMobile.getRam());
        existingMobile.setStorage(updatedMobile.getStorage());
        existingMobile.setColor(updatedMobile.getColor());

        return mobileRepository.save(existingMobile);
    }

    public void deleteMobile(Long id) {
        Mobile mobile = getMobileById(id);
        mobileRepository.delete(mobile);
    }

    public List<Mobile> searchByBrand(String brand) {
        return mobileRepository.findByBrandIgnoreCase(brand);
    }

    // Get low-stock mobiles
    public List<Mobile> getLowStockMobiles(Integer threshold) {

        return mobileRepository.findByQuantityLessThanEqual(threshold);
    }
}
