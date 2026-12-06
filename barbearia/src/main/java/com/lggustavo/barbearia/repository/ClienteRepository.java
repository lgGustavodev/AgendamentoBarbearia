package com.lggustavo.barbearia.repository;

import com.lggustavo.barbearia.model.Barbeiro;
import com.lggustavo.barbearia.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    Optional<Cliente> findByTelefone(String telefone);

}
