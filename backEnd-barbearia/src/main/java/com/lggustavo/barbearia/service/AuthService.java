package com.lggustavo.barbearia.service;

import com.lggustavo.barbearia.dto.request.LoginRequestDTO;
import com.lggustavo.barbearia.dto.response.LoginResponseDTO;
import com.lggustavo.barbearia.exception.CredenciaisInvalidasException;
import com.lggustavo.barbearia.model.Administrador;
import com.lggustavo.barbearia.repository.AdministradorRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AuthService {

    private final AdministradorRepository administradorRepository;
    private final PasswordEncoder encoder;
    private final TokenService tokenService;
    private final String hashFalso;

    public AuthService(AdministradorRepository administradorRepository,
                       PasswordEncoder encoder,
                       TokenService tokenService) {
        this.administradorRepository = administradorRepository;
        this.encoder = encoder;
        this.tokenService = tokenService;
        this.hashFalso = encoder.encode("senha-inexistente");
    }

    public LoginResponseDTO login(LoginRequestDTO request) {
        Administrador admin = administradorRepository
                .findByUsuario(request.usuario().trim())
                .orElse(null);

        String hash = (admin != null) ? admin.getSenhaHash() : hashFalso;
        boolean senhaCorreta = encoder.matches(request.senha(), hash);

        if (admin == null || !senhaCorreta) {
            throw new CredenciaisInvalidasException("Usuário ou senha inválidos.");
        }
        return tokenService.gerar(admin.getUsuario());
    }
}