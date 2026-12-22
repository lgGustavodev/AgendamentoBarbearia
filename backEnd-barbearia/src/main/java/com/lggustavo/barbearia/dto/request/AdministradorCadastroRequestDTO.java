package com.lggustavo.barbearia.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdministradorCadastroRequestDTO(

        @NotBlank
        @Size(max = 100)
        String usuario,

        @NotBlank
        @Size(min = 8, max = 200)
        String senha

) {}