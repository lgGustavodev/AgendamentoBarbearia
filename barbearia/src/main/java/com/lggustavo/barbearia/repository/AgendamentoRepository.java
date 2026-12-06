package com.lggustavo.barbearia.repository;

import com.lggustavo.barbearia.model.Agendamento;
import com.lggustavo.barbearia.model.StatusAgendamento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    List<Agendamento> findByBarbeiroIdAndDataHoraBetweenAndStatus(
            Long barbeiroId, LocalDateTime inicio, LocalDateTime fim, StatusAgendamento status);

    Optional<Agendamento> findByBarbeiroIdAndDataHora(Long barbeiroId, LocalDateTime dataHora);

    List<Agendamento> findByDataHoraBetweenAndStatusOrderByDataHora(
            LocalDateTime inicio, LocalDateTime fim, StatusAgendamento status);
}