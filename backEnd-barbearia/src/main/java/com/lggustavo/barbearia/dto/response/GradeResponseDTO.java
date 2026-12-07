package com.lggustavo.barbearia.dto.response;
import java.time.LocalTime;
import java.util.List;

public record GradeResponseDTO(
        List<LocalTime> horarios,
        int duracaoMinutos
) {}