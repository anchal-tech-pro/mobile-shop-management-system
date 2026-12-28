
package com.mobileshop.repository;

import com.mobileshop.entity.Mobile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MobileRepository
        extends JpaRepository<Mobile, Long> {

    // Search by brand
    List<Mobile> findByBrandIgnoreCase(String brand);

    // Search by partial model name
    List<Mobile> findByModelContainingIgnoreCase(String model);

    // Find mobiles with quantity greater than given value
    List<Mobile> findByQuantityGreaterThan(Integer quantity);

    // Find low-stock mobiles
    List<Mobile> findByQuantityLessThanEqual(Integer quantity);
}
