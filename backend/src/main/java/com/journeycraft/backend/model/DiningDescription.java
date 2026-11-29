
package com.journeycraft.backend.model;

public class DiningDescription extends ActivityDescription {

    public DiningDescription(String placeName) {
        super(placeName);
    }

    @Override
    public String getDescription() {
        return "Enjoy a dining experience at " + getPlaceName() + ".";
    }
}
