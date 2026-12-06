package com.lggustavo.barbearia.dto.response;


import java.time.LocalDateTime;

public record ErroResponseDTO(
        int status,
        String erro,
        String mensagem,
        LocalDateTime timestamp
) {}