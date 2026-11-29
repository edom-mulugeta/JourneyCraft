
package com.journeycraft.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.journeycraft.backend.entity.ActivityType;
import com.journeycraft.backend.model.ActivityDescription;
import com.journeycraft.backend.model.DiningDescription;
import com.journeycraft.backend.model.OtherActivityDescription;
import com.journeycraft.backend.model.SightseeingDescription;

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

    @JsonProperty("activityDescription")
    public String getActivityDescription() {

        ActivityDescription description;

        if (activityType == null) {
            description = new OtherActivityDescription(placeName);
        } else {
            description = switch (activityType) {
                case SIGHTSEEING ->
                        new SightseeingDescription(placeName);
                case DINING ->
                        new DiningDescription(placeName);
                case OTHER ->
                        new OtherActivityDescription(placeName);
            };
        }

        return description.getDescription();
    }
}
