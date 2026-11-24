
package com.journeycraft.backend.dto;

import com.journeycraft.backend.entity.ActivityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record ItineraryRequest(
        @NotBlank @Size(max = 255)
        String placeName,

        @NotNull
        ActivityType activityType,

        @NotNull
        LocalDate activityDate,

        LocalTime startTime,

        String notes
) {
}
