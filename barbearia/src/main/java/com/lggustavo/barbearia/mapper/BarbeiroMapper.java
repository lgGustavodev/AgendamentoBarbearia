package com.lggustavo.barbearia.mapper;

import com.lggustavo.barbearia.dto.response.BarbeiroResponseDTO;
import com.lggustavo.barbearia.model.Barbeiro;
import org.springframework.stereotype.Component;

@Component
public class BarbeiroMapper {

    public BarbeiroResponseDTO toResponse(Barbeiro barbeiro) {
        return new BarbeiroResponseDTO(barbeiro.getId(), barbeiro.getNome());
    }
}