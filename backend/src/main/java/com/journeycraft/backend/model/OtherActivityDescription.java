
package com.journeycraft.backend.model;

public class OtherActivityDescription extends ActivityDescription {

    public OtherActivityDescription(String placeName) {
        super(placeName);
    }

    @Override
    public String getDescription() {
        return "Planned activity at " + getPlaceName() + ".";
    }
}
