package com.lggustavo.barbearia.service;


import com.lggustavo.barbearia.dto.request.LoginRequestDTO;
import com.lggustavo.barbearia.dto.response.LoginResponseDTO;
import com.lggustavo.barbearia.exception.CredenciaisInvalidasException;
import com.lggustavo.barbearia.model.Administrador;
import com.lggustavo.barbearia.repository.AdministradorRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AdministradorRepository administradorRepository;

    @Mock
    private PasswordEncoder encoder;

    @Mock
    private TokenService tokenService;

    private AuthService service;

    @BeforeEach
    void preparar() {
        when(encoder.encode(any())).thenReturn("HASH_FALSO");
        service = new AuthService(administradorRepository, encoder, tokenService);
    }

    @Test
    void deveRetornarTokenQuandoUsuarioESenhaEstaoCorretos() {
        Administrador admin = administrador("admin", "HASH");
        when(administradorRepository.findByUsuario("admin")).thenReturn(Optional.of(admin));
        when(encoder.matches("senha12345", "HASH")).thenReturn(true);
        when(tokenService.gerar("admin")).thenReturn(new LoginResponseDTO("TOKEN", Instant.now()));

        LoginResponseDTO resposta = service.login(new LoginRequestDTO("admin", "senha12345"));

        assertEquals("TOKEN", resposta.token());
    }

    @Test
    void deveRecusarQuandoASenhaEstaErrada() {
        Administrador admin = administrador("admin", "HASH");
        when(administradorRepository.findByUsuario("admin")).thenReturn(Optional.of(admin));
        when(encoder.matches("errada", "HASH")).thenReturn(false);

        assertThrows(CredenciaisInvalidasException.class,
                () -> service.login(new LoginRequestDTO("admin", "errada")));

        verify(tokenService, never()).gerar(any());
    }

    @Test
    void deveRecusarUsuarioInexistenteMasAindaConferirASenhaContraOHashFalso() {
        when(administradorRepository.findByUsuario("fantasma")).thenReturn(Optional.empty());
        when(encoder.matches("qualquer", "HASH_FALSO")).thenReturn(false);

        assertThrows(CredenciaisInvalidasException.class,
                () -> service.login(new LoginRequestDTO("fantasma", "qualquer")));

        verify(encoder).matches("qualquer", "HASH_FALSO");
        verify(tokenService, never()).gerar(any());
    }

    @Test
    void deveIgnorarEspacosNoUsuarioAoBuscar() {
        when(administradorRepository.findByUsuario("admin")).thenReturn(Optional.empty());

        assertThrows(CredenciaisInvalidasException.class,
                () -> service.login(new LoginRequestDTO("  admin  ", "senha12345")));

        verify(administradorRepository).findByUsuario("admin");
    }

    private Administrador administrador(String usuario, String hash) {
        Administrador admin = new Administrador();
        admin.setUsuario(usuario);
        admin.setSenhaHash(hash);
        return admin;
    }
}