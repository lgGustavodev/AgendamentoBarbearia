package com.lggustavo.barbearia.dto.response;


import com.lggustavo.barbearia.model.OrigemAgendamento;
import com.lggustavo.barbearia.model.StatusAgendamento;

import java.time.LocalDateTime;

public record AgendamentoResponseDTO(
        Long id,
        Long barbeiroId,
        String nomeBarbeiro,
        String nomeCliente,
        String telefoneCliente,
        LocalDateTime dataHora,
        StatusAgendamento status,
        OrigemAgendamento origem
) {}