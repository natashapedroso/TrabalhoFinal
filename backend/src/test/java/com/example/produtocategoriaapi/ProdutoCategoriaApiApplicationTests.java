package com.example.produtocategoriaapi;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import com.example.produtocategoriaapi.model.Usuario;
import com.example.produtocategoriaapi.repository.UsuarioRepository;
import com.example.produtocategoriaapi.service.TokenService;

@SpringBootTest
@ActiveProfiles("test")
class ProdutoCategoriaApiApplicationTests {

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Test
    void contextLoads() {
        assertNotNull(tokenService);
    }

    @Test
    void tokenGeradoDeveRetornarLoginDoUsuario() {
        Usuario usuario = new Usuario("teste", "senha-criptografada");

        String token = tokenService.gerarToken(usuario);

        assertNotNull(token);
        assertEquals("teste", tokenService.getSubject(token));
    }

    @Test
    @Transactional
    void usuarioCadastradoDeveSerAutenticadoComSenhaCriptografada() {
        String senha = "123456";
        Usuario usuario = new Usuario("teste-login", passwordEncoder.encode(senha));
        usuarioRepository.save(usuario);

        var autenticacao = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken("teste-login", senha));

        assertTrue(autenticacao.isAuthenticated());
        assertEquals("teste-login", autenticacao.getName());
    }
}
