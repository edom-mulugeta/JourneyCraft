
package com.journeycraft.backend.model;

public abstract class ActivityDescription {

    private final String placeName;

    protected ActivityDescription(String placeName) {
        this.placeName = placeName;
    }

    public String getPlaceName() {
        return placeName;
    }

    public abstract String getDescription();
}
