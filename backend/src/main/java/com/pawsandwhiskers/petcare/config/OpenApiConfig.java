package com.pawsandwhiskers.petcare.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI petCareOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Paws & Whiskers PetCare Scheduler API")
                        .version("1.0.0")
                        .description("REST API for managing registered pets, appointments, care reports, and JSON backups.")
                        .contact(new Contact().name("Paws & Whiskers Engineering")));
    }
}
