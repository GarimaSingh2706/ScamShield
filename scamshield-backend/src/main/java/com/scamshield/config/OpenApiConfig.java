
package com.scamshield.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI scamShieldOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("ScamShield API")
                        .description("""
                                ScamShield is a security-focused application
                                that analyzes suspicious messages and URLs.

                                It identifies potentially suspicious patterns,
                                calculates heuristic risk scores, and provides
                                safety recommendations.

                                Risk scores are indicators, not probabilities
                                or guarantees that content is fraudulent or safe.
                                """)
                        .version("1.0.0")
                );
    }
}
