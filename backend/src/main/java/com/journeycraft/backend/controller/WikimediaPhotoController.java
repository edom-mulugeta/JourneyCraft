
package com.journeycraft.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/discovery")
public class WikimediaPhotoController {

    private final RestClient restClient = RestClient.create();

    @Value("${wikimedia.user-agent:}")
    private String userAgent;

    private static final Set<String> IGNORED_WORDS = Set.of(
            "the", "a", "an", "of", "and", "in",
            "at", "de", "la", "le", "museum",
            "building", "place"
    );

    public record PhotoResponse(
            String imageUrl,
            String pageUrl,
            String artist,
            String license,
            String licenseUrl
    ) {}

    @GetMapping("/photo")
    public ResponseEntity<PhotoResponse> findPhoto(
            @RequestParam String name
    ) {

        if (name == null || name.isBlank()
                || name.length() > 150) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid attraction name"
            );
        }

        if (userAgent == null || userAgent.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Wikimedia User-Agent is not configured"
            );
        }

        Map<?, ?> response;

        try {
            response = restClient.get()
                    .uri(builder -> builder
                            .scheme("https")
                            .host("commons.wikimedia.org")
                            .path("/w/api.php")
                            .queryParam("action", "query")
                            .queryParam("generator", "search")
                            .queryParam("gsrsearch", name.trim())
                            .queryParam("gsrnamespace", 6)
                            .queryParam("gsrlimit", 10)
                            .queryParam("prop", "imageinfo")
                            .queryParam(
                                    "iiprop",
                                    "url|extmetadata|mime"
                            )
                            .queryParam("iiurlwidth", 900)
                            .queryParam("format", "json")
                            .queryParam("formatversion", 2)
                            .build())
                    .header("User-Agent", userAgent)
                    .retrieve()
                    .body(Map.class);

        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to retrieve Wikimedia photos"
            );
        }

        if (response == null) {
            return ResponseEntity.noContent().build();
        }

        Object queryObject = response.get("query");

        if (!(queryObject instanceof Map<?, ?> query)) {
            return ResponseEntity.noContent().build();
        }

        Object pagesObject = query.get("pages");

        if (!(pagesObject instanceof List<?> pages)) {
            return ResponseEntity.noContent().build();
        }

        PhotoResponse bestPhoto = null;
        int bestScore = 0;

        List<String> keywords = keywords(name);

        for (Object pageObject : pages) {

            if (!(pageObject instanceof Map<?, ?> page)) {
                continue;
            }

            String title = text(page.get("title"));

            int score = matchScore(title, keywords);

            int requiredMatches = Math.min(
                    2, keywords.size()
            );

            if (keywords.isEmpty()
                    || score < requiredMatches
                    || score <= bestScore) {
                continue;
            }

            Object infoObject = page.get("imageinfo");

            if (!(infoObject instanceof List<?> infoList)
                    || infoList.isEmpty()
                    || !(infoList.get(0) instanceof Map<?, ?> info)) {
                continue;
            }

            String mime = text(info.get("mime"));

            if (!Set.of(
                    "image/jpeg",
                    "image/png",
                    "image/webp"
            ).contains(mime)) {
                continue;
            }

            String imageUrl = text(info.get("thumburl"));

            if (imageUrl.isBlank()) {
                imageUrl = text(info.get("url"));
            }

            String pageUrl =
                    text(info.get("descriptionurl"));

            if (!imageUrl.startsWith("https://")
                    || !pageUrl.startsWith("https://")) {
                continue;
            }

            Object metadataObject =
                    info.get("extmetadata");

            if (!(metadataObject instanceof Map<?, ?> metadata)) {
                continue;
            }

            String artist = metadataValue(
                    metadata, "Artist"
            );

            if (artist.isBlank()) {
                artist = metadataValue(
                        metadata, "Credit"
                );
            }

            String license = metadataValue(
                    metadata, "LicenseShortName"
            );

            String licenseUrl = metadataValue(
                    metadata, "LicenseUrl"
            );

            // Do not display photos without licensing
            // information and an attribution source.
            if (license.isBlank()
                    || artist.isBlank()) {
                continue;
            }

            bestPhoto = new PhotoResponse(
                    imageUrl,
                    pageUrl,
                    artist,
                    license,
                    licenseUrl.startsWith("https://")
                            ? licenseUrl
                            : pageUrl
            );

            bestScore = score;
        }

        if (bestPhoto == null) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(bestPhoto);
    }

    private List<String> keywords(String name) {
        String normalized = normalize(name);
        List<String> result = new ArrayList<>();

        for (String word : normalized.split(" ")) {
            if (word.length() > 2
                    && !IGNORED_WORDS.contains(word)) {
                result.add(word);
            }
        }

        return result;
    }

    private int matchScore(
            String title,
            List<String> keywords
    ) {
        String normalizedTitle = " "
                + normalize(title) + " ";

        int score = 0;

        for (String keyword : keywords) {
            if (normalizedTitle.contains(
                    " " + keyword + " "
            )) {
                score++;
            }
        }

        return score;
    }

    private String normalize(String value) {
        return value.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", " ")
                .trim();
    }

    private String metadataValue(
            Map<?, ?> metadata,
            String key
    ) {
        Object field = metadata.get(key);

        if (!(field instanceof Map<?, ?> data)) {
            return "";
        }

        String value = text(data.get("value"));

        // Wikimedia metadata may contain HTML.
        // Return plain text only.
        return value.replaceAll("<[^>]*>", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private String text(Object value) {
        return value == null ? "" : value.toString();
    }
}
