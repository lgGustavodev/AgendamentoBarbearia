package com.lggustavo.barbearia.dto.request;


import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record RemarcarAgendamentoRequestDTO(
        @NotNull LocalDateTime novaDataHora
) {}