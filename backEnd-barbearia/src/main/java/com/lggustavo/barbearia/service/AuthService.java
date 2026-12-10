package com.lggustavo.barbearia.service;


import com.lggustavo.barbearia.dto.request.LoginRequestDTO;
import com.lggustavo.barbearia.dto.response.LoginResponseDTO;
import com.lggustavo.barbearia.exception.CredenciaisInvalidasException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final String usuarioAdmin;
    private final String hashDaSenha;
    private final PasswordEncoder encoder;
    private final TokenService tokenService;

    public AuthService(@Value("${app.admin.username}") String usuarioAdmin,
                       @Value("${app.admin.password}") String senhaAdmin,
                       PasswordEncoder encoder,
                       TokenService tokenService) {
        this.usuarioAdmin = usuarioAdmin;
        this.hashDaSenha = encoder.encode(senhaAdmin);
        this.encoder = encoder;
        this.tokenService = tokenService;
    }

    public LoginResponseDTO login(LoginRequestDTO request) {
        boolean usuarioCorreto = usuarioAdmin.equals(request.usuario());
        boolean senhaCorreta = encoder.matches(request.senha(), hashDaSenha);

        if (!usuarioCorreto || !senhaCorreta) {
            throw new CredenciaisInvalidasException("Usuário ou senha inválidos.");
        }
        return tokenService.gerar(usuarioAdmin);
    }
}
