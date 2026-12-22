package com.pawsandwhiskers.petcare.model;

public enum AppointmentType {
    VET_VISIT("Vet Visit"),
    VACCINATION("Vaccination"),
    GROOMING("Grooming"),
    DENTAL("Dental Care"),
    CHECKUP("Wellness Checkup"),
    OTHER("Other");

    private final String label;

    AppointmentType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
