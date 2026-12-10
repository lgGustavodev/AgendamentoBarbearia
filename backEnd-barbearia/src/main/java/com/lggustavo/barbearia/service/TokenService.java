package com.lggustavo.barbearia.service;

import com.lggustavo.barbearia.dto.response.LoginResponseDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class TokenService {

    private final JwtEncoder encoder;
    private final long minutosDeValidade;

    public TokenService(JwtEncoder encoder,
                        @Value("${app.jwt.expiration-minutes}") long minutosDeValidade) {
        this.encoder = encoder;
        this.minutosDeValidade = minutosDeValidade;
    }

    public LoginResponseDTO gerar(String usuario) {
        Instant agora = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        Instant expiraEm = agora.plus(minutosDeValidade, ChronoUnit.MINUTES);

        JwtClaimsSet dados = JwtClaimsSet.builder()
                .issuer("barbearia-api")
                .subject(usuario)
                .issuedAt(agora)
                .expiresAt(expiraEm)
                .build();

        JwsHeader cabecalho = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = encoder.encode(JwtEncoderParameters.from(cabecalho, dados)).getTokenValue();

        return new LoginResponseDTO(token, expiraEm);
    }
}
