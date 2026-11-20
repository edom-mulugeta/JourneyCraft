
package com.journeycraft.backend.controller;

import com.journeycraft.backend.dto.TripRequest;
import com.journeycraft.backend.dto.TripResponse;
import com.journeycraft.backend.service.TripService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    private final TripService tripService;

    public TripController(TripService tripService) {
        this.tripService = tripService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TripResponse createTrip(
            @Valid @RequestBody TripRequest request,
            Authentication authentication
    ) {
        return tripService.createTrip(
                authentication.getName(),
                request
        );
    }

    @GetMapping
    public List<TripResponse> getMyTrips(
            Authentication authentication
    ) {
        return tripService.getMyTrips(
                authentication.getName()
        );
    }


    @GetMapping("/{id}")
    public TripResponse getTripById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return tripService.getTripById(
                authentication.getName(), id
        );
    }

    @PutMapping("/{id}")
    public TripResponse updateTrip(
            @PathVariable Long id,
            @Valid @RequestBody TripRequest request,
            Authentication authentication
    ) {
        return tripService.updateTrip(
                authentication.getName(), id, request
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTrip(
            @PathVariable Long id,
            Authentication authentication
    ) {
        tripService.deleteTrip(
                authentication.getName(), id
        );
    }

}
