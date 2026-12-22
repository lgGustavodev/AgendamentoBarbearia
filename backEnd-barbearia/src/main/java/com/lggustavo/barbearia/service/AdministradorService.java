package com.lggustavo.barbearia.service;

import com.lggustavo.barbearia.exception.AdministradorJaCadastradoException;
import com.lggustavo.barbearia.model.Administrador;
import com.lggustavo.barbearia.repository.AdministradorRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdministradorService {

    private static final String MENSAGEM_JA_CADASTRADO = "Já existe um administrador cadastrado.";

    private final AdministradorRepository administradorRepository;
    private final PasswordEncoder passwordEncoder;

    public AdministradorService(AdministradorRepository administradorRepository,
                                PasswordEncoder passwordEncoder) {
        this.administradorRepository = administradorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public boolean existeAdministrador() {
        return administradorRepository.count() > 0;
    }

    @Transactional
    public void cadastrarPrimeiro(String usuario, String senha) {
        if (existeAdministrador()) {
            throw new AdministradorJaCadastradoException(MENSAGEM_JA_CADASTRADO);
        }

        Administrador administrador = new Administrador();
        administrador.setUsuario(usuario.trim());
        administrador.setSenhaHash(passwordEncoder.encode(senha));

        try {
            administradorRepository.saveAndFlush(administrador);
        } catch (DataIntegrityViolationException e) {
            throw new AdministradorJaCadastradoException(MENSAGEM_JA_CADASTRADO);
        }
    }
}