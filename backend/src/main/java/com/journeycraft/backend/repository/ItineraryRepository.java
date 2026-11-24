
package com.journeycraft.backend.repository;

import com.journeycraft.backend.entity.ItineraryItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ItineraryRepository
        extends JpaRepository<ItineraryItem, Long> {

    List<ItineraryItem>
    findByTrip_IdAndTrip_User_IdOrderByActivityDateAscStartTimeAsc(
            Long tripId, Long userId
    );

    Optional<ItineraryItem> findByIdAndTrip_IdAndTrip_User_Id(
            Long itemId, Long tripId, Long userId
    );
}
