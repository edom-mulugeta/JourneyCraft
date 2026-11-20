
package com.journeycraft.backend.service;

import com.journeycraft.backend.dto.TripRequest;
import com.journeycraft.backend.dto.TripResponse;
import com.journeycraft.backend.entity.Trip;
import com.journeycraft.backend.entity.User;
import com.journeycraft.backend.repository.TripRepository;
import com.journeycraft.backend.repository.UserRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TripServiceTest {

    @Mock
    private TripRepository tripRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TripService tripService;

    private static final String EMAIL = "alex.test@example.com";

    private User createTestUser() {
        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);
        return user;
    }

    private TripRequest createValidRequest() {
        return new TripRequest(
                "Summer Vacation",
                "Paris, France",
                LocalDate.of(2027, 6, 10),
                LocalDate.of(2027, 6, 17)
        );
    }

    // TEST 1: A valid vacation should be saved successfully.
    @Test
    void createTripWithValidDates() {

        // No ID stub needed for this particular test.
        User user = mock(User.class);
        TripRequest request = createValidRequest();

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(tripRepository.save(any(Trip.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        TripResponse result = tripService.createTrip(EMAIL, request);

        assertEquals("Summer Vacation", result.tripName());
        assertEquals("Paris, France", result.destination());

        verify(tripRepository).save(any(Trip.class));
    }

    // TEST 2: Reject vacations whose end date is before their start date.
    @Test
    void rejectTripWhenEndDateIsBeforeStartDate() {

        TripRequest request = new TripRequest(
                "Invalid Trip",
                "Paris",
                LocalDate.of(2027, 6, 20),
                LocalDate.of(2027, 6, 10)
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> tripService.createTrip(EMAIL, request)
        );

        assertEquals(
                HttpStatus.BAD_REQUEST,
                exception.getStatusCode()
        );

        verify(tripRepository, never()).save(any(Trip.class));
    }

    // TEST 3: Retrieve trips belonging to the current user.
    @Test
    void getOnlyCurrentUsersTrips() {

        User user = createTestUser();

        Trip trip = new Trip(
                user,
                "Summer Vacation",
                "Paris, France",
                LocalDate.of(2027, 6, 10),
                LocalDate.of(2027, 6, 17)
        );

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(tripRepository.findByUserId(1L))
                .thenReturn(List.of(trip));

        List<TripResponse> results =
                tripService.getMyTrips(EMAIL);

        assertEquals(1, results.size());
        assertEquals(
                "Paris, France",
                results.get(0).destination()
        );

        verify(tripRepository).findByUserId(1L);
    }

    // TEST 4: Prevent a user from viewing another user's trip.
    @Test
    void cannotViewAnotherUsersTrip() {

        User user = createTestUser();

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(tripRepository.findByIdAndUserId(99L, 1L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> tripService.getTripById(EMAIL, 99L)
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatusCode()
        );

        verify(tripRepository).findByIdAndUserId(99L, 1L);
    }

    // TEST 5: Update an existing vacation.
    @Test
    void updateExistingTrip() {

        User user = createTestUser();

        Trip trip = new Trip(
                user,
                "Old Vacation",
                "London",
                LocalDate.of(2027, 5, 1),
                LocalDate.of(2027, 5, 5)
        );

        TripRequest request = createValidRequest();

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(tripRepository.findByIdAndUserId(5L, 1L))
                .thenReturn(Optional.of(trip));

        when(tripRepository.save(any(Trip.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        TripResponse result = tripService.updateTrip(
                EMAIL,
                5L,
                request
        );

        assertEquals("Summer Vacation", result.tripName());
        assertEquals("Paris, France", result.destination());
        assertEquals(
                LocalDate.of(2027, 6, 10),
                result.startDate()
        );
        assertEquals(
                LocalDate.of(2027, 6, 17),
                result.endDate()
        );

        verify(tripRepository).save(trip);
    }

    // TEST 6: Reject updates containing invalid vacation dates.
    @Test
    void rejectUpdateWithInvalidDates() {

        TripRequest request = new TripRequest(
                "Invalid Vacation",
                "Tokyo",
                LocalDate.of(2027, 8, 20),
                LocalDate.of(2027, 8, 10)
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> tripService.updateTrip(EMAIL, 5L, request)
        );

        assertEquals(
                HttpStatus.BAD_REQUEST,
                exception.getStatusCode()
        );

        verify(tripRepository, never()).save(any(Trip.class));
    }

    // TEST 7: Prevent deletion of another user's vacation.
    @Test
    void cannotDeleteAnotherUsersTrip() {

        User user = createTestUser();

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(tripRepository.findByIdAndUserId(99L, 1L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> tripService.deleteTrip(EMAIL, 99L)
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatusCode()
        );

        verify(tripRepository, never()).delete(any(Trip.class));
    }
}
