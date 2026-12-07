package com.lggustavo.barbearia.mapper;

import com.lggustavo.barbearia.dto.response.AgendamentoResponseDTO;
import com.lggustavo.barbearia.model.Agendamento;
import com.lggustavo.barbearia.model.Barbeiro;
import com.lggustavo.barbearia.model.Cliente;
import com.lggustavo.barbearia.model.OrigemAgendamento;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class AgendamentoMapper {

    public Agendamento toEntity(Barbeiro barbeiro, Cliente cliente,
                                LocalDateTime dataHora, OrigemAgendamento origem) {
        Agendamento agendamento = new Agendamento();
        agendamento.setBarbeiro(barbeiro);
        agendamento.setCliente(cliente);
        agendamento.setDataHora(dataHora);
        agendamento.setOrigem(origem);
        return agendamento;
    }

    public AgendamentoResponseDTO toResponse(Agendamento agendamento) {
        return new AgendamentoResponseDTO(
                agendamento.getId(),
                agendamento.getBarbeiro().getId(),
                agendamento.getBarbeiro().getNome(),
                agendamento.getCliente().getNome(),
                agendamento.getCliente().getTelefone(),
                agendamento.getDataHora(),
                agendamento.getStatus(),
                agendamento.getOrigem()
        );
    }
}