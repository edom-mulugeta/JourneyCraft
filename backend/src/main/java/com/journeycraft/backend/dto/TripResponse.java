
package com.journeycraft.backend.dto;

import java.time.LocalDate;

public record TripResponse(
        Long id,
        String tripName,
        String destination,
        LocalDate startDate,
        LocalDate endDate
) {
}
