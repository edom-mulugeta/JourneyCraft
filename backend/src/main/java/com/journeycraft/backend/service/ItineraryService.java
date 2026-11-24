
package com.journeycraft.backend.service;

import com.journeycraft.backend.dto.ItineraryRequest;
import com.journeycraft.backend.dto.ItineraryResponse;
import com.journeycraft.backend.entity.ItineraryItem;
import com.journeycraft.backend.entity.Trip;
import com.journeycraft.backend.entity.User;
import com.journeycraft.backend.repository.ItineraryRepository;
import com.journeycraft.backend.repository.TripRepository;
import com.journeycraft.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ItineraryService {

    private final ItineraryRepository itineraryRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    public ItineraryService(
            ItineraryRepository itineraryRepository,
            TripRepository tripRepository,
            UserRepository userRepository
    ) {
        this.itineraryRepository = itineraryRepository;
        this.tripRepository = tripRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"
                ));
    }

    private Trip getOwnedTrip(Long tripId, Long userId) {
        return tripRepository.findByIdAndUserId(tripId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Trip not found"
                ));
    }

    private ItineraryItem getOwnedItem(
            Long itemId, Long tripId, Long userId
    ) {
        return itineraryRepository
                .findByIdAndTrip_IdAndTrip_User_Id(
                        itemId, tripId, userId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Activity not found"
                ));
    }

    private void validateDate(
            Trip trip, ItineraryRequest request
    ) {
        if (request.activityDate().isBefore(trip.getStartDate())
                || request.activityDate().isAfter(trip.getEndDate())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Activity date must be within trip dates"
            );
        }
    }

    @Transactional
    public ItineraryResponse createItem(
            String email, Long tripId, ItineraryRequest request
    ) {
        User user = getUser(email);
        Trip trip = getOwnedTrip(tripId, user.getId());

        validateDate(trip, request);

        ItineraryItem item = new ItineraryItem(
                trip,
                request.placeName().trim(),
                request.activityType(),
                request.activityDate(),
                request.startTime(),
                request.notes()
        );

        return toResponse(itineraryRepository.save(item));
    }

    @Transactional(readOnly = true)
    public List<ItineraryResponse> getItems(
            String email, Long tripId
    ) {
        User user = getUser(email);
        getOwnedTrip(tripId, user.getId());

        return itineraryRepository
                .findByTrip_IdAndTrip_User_IdOrderByActivityDateAscStartTimeAsc(
                        tripId, user.getId()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ItineraryResponse getItem(
            String email, Long tripId, Long itemId
    ) {
        User user = getUser(email);
        getOwnedTrip(tripId, user.getId());

        return toResponse(
                getOwnedItem(itemId, tripId, user.getId())
        );
    }

    @Transactional
    public ItineraryResponse updateItem(
            String email,
            Long tripId,
            Long itemId,
            ItineraryRequest request
    ) {
        User user = getUser(email);
        Trip trip = getOwnedTrip(tripId, user.getId());
        ItineraryItem item = getOwnedItem(
                itemId, tripId, user.getId()
        );

        validateDate(trip, request);

        item.setPlaceName(request.placeName().trim());
        item.setActivityType(request.activityType());
        item.setActivityDate(request.activityDate());
        item.setStartTime(request.startTime());
        item.setNotes(request.notes());

        return toResponse(itineraryRepository.save(item));
    }

    @Transactional
    public void deleteItem(
            String email, Long tripId, Long itemId
    ) {
        User user = getUser(email);
        getOwnedTrip(tripId, user.getId());

        ItineraryItem item = getOwnedItem(
                itemId, tripId, user.getId()
        );

        itineraryRepository.delete(item);
    }

    private ItineraryResponse toResponse(ItineraryItem item) {
        return new ItineraryResponse(
                item.getId(),
                item.getTrip().getId(),
                item.getPlaceName(),
                item.getActivityType(),
                item.getActivityDate(),
                item.getStartTime(),
                item.getNotes()
        );
    }
}
