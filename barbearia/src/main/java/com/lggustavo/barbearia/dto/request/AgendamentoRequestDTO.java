package com.lggustavo.barbearia.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AgendamentoRequestDTO(
        @NotNull Long barbeiroId,
        @NotBlank @Size(max = 100) String nomeCliente,
        @NotBlank
        @Pattern(regexp = "\\d{10,11}", message = "deve ter 10 ou 11 dígitos, somente números, com DDD")
        String telefoneCliente,
        @NotNull LocalDateTime dataHora
) {}