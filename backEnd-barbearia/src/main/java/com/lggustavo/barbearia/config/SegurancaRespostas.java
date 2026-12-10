package com.lggustavo.barbearia.config;


import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Component
public class SegurancaRespostas implements AuthenticationEntryPoint, AccessDeniedHandler {

    private static final ZoneId FUSO = ZoneId.of("America/Fortaleza");

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException ex) throws IOException {
        escrever(response, 401, "Unauthorized",
                "Autenticação necessária ou sessão expirada. Faça login novamente.");
    }

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response,
                       AccessDeniedException ex) throws IOException {
        escrever(response, 403, "Forbidden", "Você não tem permissão para acessar este recurso.");
    }

    private void escrever(HttpServletResponse response, int status, String erro, String mensagem)
            throws IOException {
        response.setStatus(status);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.getWriter().write("""
                {"status":%d,"erro":"%s","mensagem":"%s","timestamp":"%s"}"""
                .formatted(status, erro, mensagem, LocalDateTime.now(FUSO)));
    }
}