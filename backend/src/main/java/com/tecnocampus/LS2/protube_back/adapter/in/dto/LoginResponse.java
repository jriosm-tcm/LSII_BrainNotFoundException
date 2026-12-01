package com.tecnocampus.LS2.protube_back.adapter.in.dto;

import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.Instant;

public record LoginResponse(
        String email,
        String accessToken,

        @JsonFormat(shape = JsonFormat.Shape.STRING)
        Instant expiresAt
) {
}
