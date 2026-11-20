
package com.journeycraft.backend.service;

import com.journeycraft.backend.dto.TripRequest;
import com.journeycraft.backend.dto.TripResponse;
import com.journeycraft.backend.entity.Trip;
import com.journeycraft.backend.entity.User;
import com.journeycraft.backend.repository.TripRepository;
import com.journeycraft.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class TripService {

    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    public TripService(TripRepository tripRepository,
                       UserRepository userRepository) {
        this.tripRepository = tripRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public TripResponse createTrip(String userEmail, TripRequest request) {

        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be before start date"
            );
        }

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        Trip trip = new Trip(
                user,
                request.tripName().trim(),
                request.destination().trim(),
                request.startDate(),
                request.endDate()
        );

        Trip savedTrip = tripRepository.save(trip);

        return toResponse(savedTrip);
    }

    @Transactional(readOnly = true)
    public List<TripResponse> getMyTrips(String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        return tripRepository.findByUserId(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }


    @Transactional(readOnly = true)
    public TripResponse getTripById(String userEmail, Long tripId) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        Trip trip = tripRepository.findByIdAndUserId(
                tripId, user.getId()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Trip not found"
        ));

        return toResponse(trip);
    }

    @Transactional
    public TripResponse updateTrip(
            String userEmail, Long tripId, TripRequest request) {

        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be before start date"
            );
        }

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        Trip trip = tripRepository.findByIdAndUserId(
                tripId, user.getId()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Trip not found"
        ));

        trip.setTripName(request.tripName().trim());
        trip.setDestination(request.destination().trim());
        trip.setStartDate(request.startDate());
        trip.setEndDate(request.endDate());

        Trip updatedTrip = tripRepository.save(trip);

        return toResponse(updatedTrip);
    }

    @Transactional
    public void deleteTrip(String userEmail, Long tripId) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        Trip trip = tripRepository.findByIdAndUserId(
                tripId, user.getId()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Trip not found"
        ));

        tripRepository.delete(trip);
    }


    private TripResponse toResponse(Trip trip) {
        return new TripResponse(
                trip.getId(),
                trip.getTripName(),
                trip.getDestination(),
                trip.getStartDate(),
                trip.getEndDate()
        );
    }


}
