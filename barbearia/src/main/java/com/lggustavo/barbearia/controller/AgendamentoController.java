package com.lggustavo.barbearia.controller;

import com.lggustavo.barbearia.dto.request.AgendamentoRequestDTO;
import com.lggustavo.barbearia.dto.response.AgendamentoResponseDTO;
import com.lggustavo.barbearia.service.AgendamentoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/agendamentos")
public class AgendamentoController {

    private final AgendamentoService agendamentoService;

    public AgendamentoController(AgendamentoService agendamentoService) {
        this.agendamentoService = agendamentoService;
    }

    @PostMapping
    public ResponseEntity<AgendamentoResponseDTO> criar(@Valid @RequestBody AgendamentoRequestDTO request) {
        AgendamentoResponseDTO criado = agendamentoService.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }
}