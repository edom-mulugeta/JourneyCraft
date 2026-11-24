
package com.journeycraft.backend.service;

import com.journeycraft.backend.dto.ItineraryRequest;
import com.journeycraft.backend.dto.ItineraryResponse;
import com.journeycraft.backend.entity.*;
import com.journeycraft.backend.repository.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ItineraryServiceTest {

    @Mock
    private ItineraryRepository itineraryRepository;

    @Mock
    private TripRepository tripRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ItineraryService itineraryService;

    private static final String EMAIL = "alex.test@example.com";

    private User user() {
        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);
        return user;
    }

    private Trip trip() {
        Trip trip = mock(Trip.class);
        when(trip.getStartDate())
                .thenReturn(LocalDate.of(2027, 6, 10));
        when(trip.getEndDate())
                .thenReturn(LocalDate.of(2027, 6, 17));
        return trip;
    }

    private ItineraryRequest request(LocalDate date) {
        return new ItineraryRequest(
                "Eiffel Tower",
                ActivityType.SIGHTSEEING,
                date,
                LocalTime.of(10, 0),
                "Visit the landmark"
        );
    }

    @Test
    void createValidActivity() {
        User user = user();
        Trip trip = trip();

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));
        when(tripRepository.findByIdAndUserId(5L, 1L))
                .thenReturn(Optional.of(trip));
        when(trip.getId()).thenReturn(5L);
        when(itineraryRepository.save(any(ItineraryItem.class)))
                .thenAnswer(i -> i.getArgument(0));

        ItineraryResponse result = itineraryService.createItem(
                EMAIL, 5L,
                request(LocalDate.of(2027, 6, 11))
        );

        assertEquals("Eiffel Tower", result.placeName());
        assertEquals(ActivityType.SIGHTSEEING,
                result.activityType());
        assertEquals(5L, result.tripId());
        verify(itineraryRepository).save(any(ItineraryItem.class));
    }

    @Test
    void rejectActivityOutsideTripDates() {
        User user = user();
        Trip trip = trip();

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));
        when(tripRepository.findByIdAndUserId(5L, 1L))
                .thenReturn(Optional.of(trip));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> itineraryService.createItem(
                        EMAIL, 5L,
                        request(LocalDate.of(2027, 7, 1))
                )
        );

        assertEquals(HttpStatus.BAD_REQUEST,
                exception.getStatusCode());
        verify(itineraryRepository, never())
                .save(any(ItineraryItem.class));
    }

    @Test
    void rejectActivityOnAnotherUsersTrip() {
        User user = user();

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));
        when(tripRepository.findByIdAndUserId(99L, 1L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> itineraryService.createItem(
                        EMAIL, 99L,
                        request(LocalDate.of(2027, 6, 11))
                )
        );

        assertEquals(HttpStatus.NOT_FOUND,
                exception.getStatusCode());
        verify(itineraryRepository, never())
                .save(any(ItineraryItem.class));
    }

    @Test
    void returnEmptyItineraryForNewTrip() {
        User user = user();
        Trip trip = mock(Trip.class);

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));
        when(tripRepository.findByIdAndUserId(5L, 1L))
                .thenReturn(Optional.of(trip));
        when(itineraryRepository
                .findByTrip_IdAndTrip_User_IdOrderByActivityDateAscStartTimeAsc(
                        5L, 1L
                ))
                .thenReturn(List.of());

        List<ItineraryResponse> results =
                itineraryService.getItems(EMAIL, 5L);

        assertTrue(results.isEmpty());
    }
}
