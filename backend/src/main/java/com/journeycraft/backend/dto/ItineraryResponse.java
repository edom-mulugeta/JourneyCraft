
package com.journeycraft.backend.dto;

import com.journeycraft.backend.entity.ActivityType;

import java.time.LocalDate;
import java.time.LocalTime;

public record ItineraryResponse(
        Long id,
        Long tripId,
        String placeName,
        ActivityType activityType,
        LocalDate activityDate,
        LocalTime startTime,
        String notes
) {
}
