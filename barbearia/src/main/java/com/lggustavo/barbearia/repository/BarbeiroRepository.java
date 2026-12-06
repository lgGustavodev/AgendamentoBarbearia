package com.lggustavo.barbearia.repository;

import com.lggustavo.barbearia.model.Barbeiro;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BarbeiroRepository  extends JpaRepository<Barbeiro, Long> {
}
