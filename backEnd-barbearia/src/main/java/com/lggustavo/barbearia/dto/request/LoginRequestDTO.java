package com.lggustavo.barbearia.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequestDTO(
        @NotBlank @Size(max = 100) String usuario,
        @NotBlank @Size(max = 200) String senha
) {}
