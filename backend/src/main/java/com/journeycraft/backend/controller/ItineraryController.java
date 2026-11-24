
package com.journeycraft.backend.controller;

import com.journeycraft.backend.dto.ItineraryRequest;
import com.journeycraft.backend.dto.ItineraryResponse;
import com.journeycraft.backend.service.ItineraryService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/activities")
public class ItineraryController {

    private final ItineraryService itineraryService;

    public ItineraryController(ItineraryService itineraryService) {
        this.itineraryService = itineraryService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ItineraryResponse create(
            @PathVariable Long tripId,
            @Valid @RequestBody ItineraryRequest request,
            Authentication authentication
    ) {
        return itineraryService.createItem(
                authentication.getName(), tripId, request
        );
    }

    @GetMapping
    public List<ItineraryResponse> getAll(
            @PathVariable Long tripId,
            Authentication authentication
    ) {
        return itineraryService.getItems(
                authentication.getName(), tripId
        );
    }

    @GetMapping("/{itemId}")
    public ItineraryResponse getOne(
            @PathVariable Long tripId,
            @PathVariable Long itemId,
            Authentication authentication
    ) {
        return itineraryService.getItem(
                authentication.getName(), tripId, itemId
        );
    }

    @PutMapping("/{itemId}")
    public ItineraryResponse update(
            @PathVariable Long tripId,
            @PathVariable Long itemId,
            @Valid @RequestBody ItineraryRequest request,
            Authentication authentication
    ) {
        return itineraryService.updateItem(
                authentication.getName(),
                tripId,
                itemId,
                request
        );
    }

    @DeleteMapping("/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long tripId,
            @PathVariable Long itemId,
            Authentication authentication
    ) {
        itineraryService.deleteItem(
                authentication.getName(), tripId, itemId
        );
    }
}
