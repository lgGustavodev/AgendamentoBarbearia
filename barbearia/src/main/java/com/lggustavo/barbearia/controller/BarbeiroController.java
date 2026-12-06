package com.lggustavo.barbearia.controller;


import com.lggustavo.barbearia.dto.response.BarbeiroResponseDTO;
import com.lggustavo.barbearia.service.AgendamentoService;
import com.lggustavo.barbearia.service.BarbeiroService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/barbeiros")
public class BarbeiroController {

    private final BarbeiroService barbeiroService;
    private final AgendamentoService agendamentoService;

    public BarbeiroController(BarbeiroService barbeiroService, AgendamentoService agendamentoService) {
        this.barbeiroService = barbeiroService;
        this.agendamentoService = agendamentoService;
    }

    @GetMapping
    public ResponseEntity<List<BarbeiroResponseDTO>> listar() {
        return ResponseEntity.ok(barbeiroService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BarbeiroResponseDTO> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(barbeiroService.buscarPorId(id));
    }

    @GetMapping("/{id}/horarios-livres")
    public ResponseEntity<List<LocalTime>> horariosLivres(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return ResponseEntity.ok(agendamentoService.horariosLivres(id, data));
    }
}