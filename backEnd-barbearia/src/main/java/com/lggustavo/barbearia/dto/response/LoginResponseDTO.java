package com.lggustavo.barbearia.dto.response;

import java.time.Instant;

public record LoginResponseDTO(
        String token,
        Instant expiraEm
) {}
