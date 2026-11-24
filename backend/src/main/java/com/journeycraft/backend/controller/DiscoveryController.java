
package com.journeycraft.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/discovery")
public class DiscoveryController {

    private final RestClient restClient = RestClient.create();

    @Value("${geoapify.api-key:}")
    private String apiKey;

    public record Place(
            String name,
            String address,
            double lat,
            double lon
    ) {}

    public record DiscoveryResponse(
            String destination,
            List<Place> places
    ) {}

    @GetMapping("/search")
    public DiscoveryResponse search(
            @RequestParam String destination
    ) {

        if (destination == null ||
                destination.isBlank() ||
                destination.length() > 150) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid destination"
            );
        }

        if (apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Geoapify API key is not configured"
            );
        }

        try {
            // STEP 1: Convert the destination to coordinates.
            Map<?, ?> geoResponse = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("https")
                            .host("api.geoapify.com")
                            .path("/v1/geocode/search")
                            .queryParam("text", destination.trim())
                            .queryParam("format", "json")
                            .queryParam("limit", 1)
                            .queryParam("apiKey", apiKey)
                            .build())
                    .retrieve()
                    .body(Map.class);

            if (geoResponse == null) {
                throw new IllegalStateException(
                        "Empty Geoapify geocoding response"
                );
            }

            Object resultsValue = geoResponse.get("results");

            if (!(resultsValue instanceof List<?> results)
                    || results.isEmpty()) {
                return new DiscoveryResponse(
                        destination,
                        List.of()
                );
            }

            if (!(results.get(0) instanceof Map<?, ?> location)) {
                throw new IllegalStateException(
                        "Unexpected geocoding response format"
                );
            }

            double lat = number(location.get("lat"));
            double lon = number(location.get("lon"));

            // STEP 2: Search for tourist attractions
            // within 15 kilometers of the destination.
            String coordinates = lon + "," + lat;

            Map<?, ?> placesResponse = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("https")
                            .host("api.geoapify.com")
                            .path("/v2/places")
                            .queryParam(
                                    "categories",
                                    "tourism.attraction"
                            )
                            .queryParam(
                                    "filter",
                                    "circle:" + coordinates + ",15000"
                            )
                            .queryParam(
                                    "bias",
                                    "proximity:" + coordinates
                            )
                            .queryParam("limit", 20)
                            .queryParam("apiKey", apiKey)
                            .build())
                    .retrieve()
                    .body(Map.class);

            if (placesResponse == null) {
                throw new IllegalStateException(
                        "Empty Geoapify places response"
                );
            }

            List<Place> places = new ArrayList<>();

            Object featuresValue = placesResponse.get("features");

            if (featuresValue instanceof List<?> features) {

                for (Object featureObject : features) {

                    if (!(featureObject instanceof Map<?, ?> feature)) {
                        continue;
                    }

                    Object propertiesValue =
                            feature.get("properties");

                    if (!(propertiesValue instanceof Map<?, ?> properties)) {
                        continue;
                    }

                    Object nameValue = properties.get("name");

                    if (nameValue == null ||
                            nameValue.toString().isBlank()) {
                        continue;
                    }

                    Object latValue = properties.get("lat");
                    Object lonValue = properties.get("lon");

                    if (!(latValue instanceof Number) ||
                            !(lonValue instanceof Number)) {
                        continue;
                    }

                    String name = nameValue.toString();


                    Object formatted = properties.get("formatted");
                    String address = formatted == null ? "" : formatted.toString();


                    places.add(new Place(
                            name,
                            address,
                            number(latValue),
                            number(lonValue)
                    ));
                }
            }

            return new DiscoveryResponse(
                    destination,
                    places
            );

        } catch (ResponseStatusException exception) {
            throw exception;

        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to retrieve Geoapify attractions",
                    exception
            );
        }
    }

    private double number(Object value) {
        if (!(value instanceof Number number)) {
            throw new IllegalStateException(
                    "Missing or invalid Geoapify coordinate"
            );
        }

        return number.doubleValue();
    }
}
