package com.lggustavo.barbearia.service;


import com.lggustavo.barbearia.exception.AdministradorJaCadastradoException;
import com.lggustavo.barbearia.model.Administrador;
import com.lggustavo.barbearia.repository.AdministradorRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdministradorServiceTest {

    @Mock
    private AdministradorRepository administradorRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AdministradorService service;

    @Test
    void deveCadastrarPrimeiroAdministradorComSenhaCriptografadaEUsuarioSemEspacos() {
        when(administradorRepository.count()).thenReturn(0L);
        when(passwordEncoder.encode("senha12345")).thenReturn("HASH");

        service.cadastrarPrimeiro("  admin  ", "senha12345");

        ArgumentCaptor<Administrador> captor = ArgumentCaptor.forClass(Administrador.class);
        verify(administradorRepository).saveAndFlush(captor.capture());

        assertEquals("admin", captor.getValue().getUsuario());
        assertEquals("HASH", captor.getValue().getSenhaHash());
    }

    @Test
    void naoDeveCadastrarQuandoJaExisteAdministrador() {
        when(administradorRepository.count()).thenReturn(1L);

        assertThrows(AdministradorJaCadastradoException.class,
                () -> service.cadastrarPrimeiro("admin", "senha12345"));

        verify(administradorRepository, never()).saveAndFlush(any());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void deveConverterViolacaoDoIndiceUnicoEmAdministradorJaCadastrado() {
        when(administradorRepository.count()).thenReturn(0L);
        when(passwordEncoder.encode("senha12345")).thenReturn("HASH");
        when(administradorRepository.saveAndFlush(any()))
                .thenThrow(new DataIntegrityViolationException("uq_administrador_unico"));

        assertThrows(AdministradorJaCadastradoException.class,
                () -> service.cadastrarPrimeiro("admin", "senha12345"));
    }
}