package com.example.produtocategoriaapi.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.example.produtocategoriaapi.model.Usuario;

@Service
public class TokenService {

    private static final String ISSUER = "produto-categoria-api";

    private final Algorithm algorithm;

    public TokenService(@Value("${api.security.token.secret}") String secret) {
        if (secret == null || secret.length() < 32) {
            throw new IllegalArgumentException("JWT_SECRET precisa ter pelo menos 32 caracteres.");
        }
        this.algorithm = Algorithm.HMAC256(secret);
    }

    public String gerarToken(Usuario usuario) {
        return JWT.create()
                .withIssuer(ISSUER)
                .withSubject(usuario.getLogin())
                .withIssuedAt(Instant.now())
                .withExpiresAt(Instant.now().plus(2, ChronoUnit.HOURS))
                .sign(algorithm);
    }

    public String getSubject(String tokenJWT) {
        DecodedJWT decodedJWT = JWT.require(algorithm)
                .withIssuer(ISSUER)
                .build()
                .verify(tokenJWT);
        return decodedJWT.getSubject();
    }
}
