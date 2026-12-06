package com.lggustavo.barbearia.exception;

public class AgendamentoJaCanceladoException extends RuntimeException {

    public AgendamentoJaCanceladoException(String mensagem) {
        super(mensagem);
    }
}