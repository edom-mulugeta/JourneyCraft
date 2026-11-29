
package com.journeycraft.backend.model;

import com.journeycraft.backend.dto.ItineraryResponse;
import com.journeycraft.backend.entity.ActivityType;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class ActivityDescriptionTest {

    @Test
    void sightseeingDescriptionUsesInheritedMethod() {
        ActivityDescription description =
                new SightseeingDescription("Eiffel Tower");

        assertEquals(
                "Explore and visit Eiffel Tower.",
                description.getDescription()
        );
    }

    @Test
    void diningDescriptionUsesInheritedMethod() {
        ActivityDescription description =
                new DiningDescription("Le Jules Verne");

        assertEquals(
                "Enjoy a dining experience at Le Jules Verne.",
                description.getDescription()
        );
    }

    @Test
    void otherActivityUsesInheritedMethod() {
        ActivityDescription description =
                new OtherActivityDescription("Central Park");

        assertEquals(
                "Planned activity at Central Park.",
                description.getDescription()
        );
    }

    @Test
    void itineraryResponseGeneratesDescription() {
        ItineraryResponse response = new ItineraryResponse(
                1L,
                1L,
                "Eiffel Tower",
                ActivityType.SIGHTSEEING,
                LocalDate.of(2026, 12, 10),
                null,
                null
        );

        assertEquals(
                "Explore and visit Eiffel Tower.",
                response.getActivityDescription()
        );
    }
}
