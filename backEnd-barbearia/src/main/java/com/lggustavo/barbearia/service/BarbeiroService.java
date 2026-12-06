package com.lggustavo.barbearia.service;

import com.lggustavo.barbearia.dto.response.BarbeiroResponseDTO;
import com.lggustavo.barbearia.exception.RecursoNaoEncontradoException;
import com.lggustavo.barbearia.mapper.BarbeiroMapper;
import com.lggustavo.barbearia.repository.BarbeiroRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class BarbeiroService {

    private final BarbeiroRepository barbeiroRepository;
    private final BarbeiroMapper barbeiroMapper;

    public BarbeiroService(BarbeiroRepository barbeiroRepository, BarbeiroMapper barbeiroMapper) {
        this.barbeiroRepository = barbeiroRepository;
        this.barbeiroMapper = barbeiroMapper;
    }

    public List<BarbeiroResponseDTO> listarTodos() {
        return barbeiroRepository.findAll().stream()
                .map(barbeiroMapper::toResponse)
                .toList();
    }

    public BarbeiroResponseDTO buscarPorId(Long id) {
        return barbeiroRepository.findById(id)
                .map(barbeiroMapper::toResponse)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Barbeiro não encontrado com id " + id));
    }
}