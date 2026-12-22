package com.lggustavo.barbearia.controller;


import com.lggustavo.barbearia.dto.request.AdministradorCadastroRequestDTO;
import com.lggustavo.barbearia.dto.request.LoginRequestDTO;
import com.lggustavo.barbearia.dto.response.AuthStatusResponseDTO;
import com.lggustavo.barbearia.dto.response.LoginResponseDTO;
import com.lggustavo.barbearia.service.AdministradorService;
import com.lggustavo.barbearia.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final AdministradorService administradorService;

    public AuthController(AuthService authService, AdministradorService administradorService) {
        this.authService = authService;
        this.administradorService = administradorService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        return ResponseEntity.ok(authService.login(request));
    }


    @PostMapping("/cadastrar")
    public ResponseEntity<Void> cadastrar(@Valid @RequestBody AdministradorCadastroRequestDTO request) {
        administradorService.cadastrarPrimeiro(request.usuario(), request.senha());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/status")
    public ResponseEntity<AuthStatusResponseDTO> status() {
        return ResponseEntity.ok(new AuthStatusResponseDTO(administradorService.existeAdministrador()));
    }
}