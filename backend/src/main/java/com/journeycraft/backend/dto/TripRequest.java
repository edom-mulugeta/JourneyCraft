
package com.journeycraft.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record TripRequest(

        @NotBlank
        @Size(max = 150)
        String tripName,

        @NotBlank
        @Size(max = 255)
        String destination,

        @NotNull
        LocalDate startDate,

        @NotNull
        LocalDate endDate

) {
}
