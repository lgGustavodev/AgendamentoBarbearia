package com.lggustavo.barbearia.controller;


import com.lggustavo.barbearia.dto.request.AgendamentoBalcaoRequestDTO;
import com.lggustavo.barbearia.dto.request.RemarcarAgendamentoRequestDTO;
import com.lggustavo.barbearia.dto.response.AgendamentoResponseDTO;
import com.lggustavo.barbearia.dto.response.GradeResponseDTO;
import com.lggustavo.barbearia.service.AgendamentoService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/admin/agendamentos")
public class AdminAgendamentoController {

    private final AgendamentoService agendamentoService;

    public AdminAgendamentoController(AgendamentoService agendamentoService) {
        this.agendamentoService = agendamentoService;
    }

    @GetMapping
    public ResponseEntity<List<AgendamentoResponseDTO>> listarPorData(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return ResponseEntity.ok(agendamentoService.listarPorData(data));
    }

    @GetMapping("/horarios-livres")
    public ResponseEntity<List<LocalTime>> horariosLivres(
            @RequestParam Long barbeiroId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return ResponseEntity.ok(agendamentoService.horariosLivresPresencial(barbeiroId, data));
    }

    @PostMapping
    public ResponseEntity<AgendamentoResponseDTO> criarPresencial(
            @Valid @RequestBody AgendamentoBalcaoRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(agendamentoService.criarPresencial(request));
    }

    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<AgendamentoResponseDTO> cancelar(@PathVariable Long id) {
        return ResponseEntity.ok(agendamentoService.cancelar(id));
    }

    @GetMapping("/grade")
    public ResponseEntity<GradeResponseDTO> grade() {
        return ResponseEntity.ok(agendamentoService.grade());
    }

    @PatchMapping("/{id}/remarcar")
    public ResponseEntity<AgendamentoResponseDTO> remarcar(
            @PathVariable Long id,
            @Valid @RequestBody RemarcarAgendamentoRequestDTO request) {
        return ResponseEntity.ok(agendamentoService.remarcar(id, request.novaDataHora()));
    }
}
