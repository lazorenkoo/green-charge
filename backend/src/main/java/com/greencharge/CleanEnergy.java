package com.greencharge;

import java.util.List;
import java.util.Set;

class CleanEnergy {
    private static final Set<String> FUELS = Set.of("biomass", "nuclear", "hydro", "wind", "solar");

    static boolean includes(String fuel) {
        return FUELS.contains(fuel);
    }

    static double share(List<GenerationClient.FuelShare> mix) {
        return mix.stream()
                .filter(fuel -> includes(fuel.fuel()))
                .mapToDouble(GenerationClient.FuelShare::perc)
                .sum();
    }
}
