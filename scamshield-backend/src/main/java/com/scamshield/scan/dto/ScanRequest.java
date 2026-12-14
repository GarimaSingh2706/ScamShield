package com.scamshield.scan.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ScanRequest(

        @NotNull
        ScanType type,

        @NotBlank(message = "Content cannot be empty")
        @Size(max = 10000, message = "Content must not exceed 10000 characters")
        String content

) {
}