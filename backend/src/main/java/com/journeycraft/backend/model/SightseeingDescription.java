
package com.journeycraft.backend.model;

public class SightseeingDescription extends ActivityDescription {

    public SightseeingDescription(String placeName) {
        super(placeName);
    }

    @Override
    public String getDescription() {
        return "Explore and visit " + getPlaceName() + ".";
    }
}
