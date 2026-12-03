package com.example.produtocategoriaapi.controller;

import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.produtocategoriaapi.exception.ResourceConflictException;
import com.example.produtocategoriaapi.model.Usuario;
import com.example.produtocategoriaapi.repository.UsuarioRepository;
import com.example.produtocategoriaapi.service.TokenService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final TokenService tokenService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthenticationManager authenticationManager,
                          UsuarioRepository usuarioRepository,
                          TokenService tokenService,
                          PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.tokenService = tokenService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<DadosTokenJWT> login(@RequestBody @Valid DadosAutenticacao dados) {
        String login = normalizarLogin(dados.login());
        var authenticationRequest = new UsernamePasswordAuthenticationToken(login, dados.senha());
        var authentication = authenticationManager.authenticate(authenticationRequest);
        var token = tokenService.gerarToken((Usuario) authentication.getPrincipal());
        return ResponseEntity.ok(new DadosTokenJWT(token, "Bearer"));
    }

    @PostMapping("/register")
    public ResponseEntity<MensagemResposta> register(@RequestBody @Valid DadosAutenticacao dados) {
        String login = normalizarLogin(dados.login());
        if (usuarioRepository.existsByLoginIgnoreCase(login)) {
            throw new ResourceConflictException("Este nome de usuário já está cadastrado.");
        }

        Usuario usuario = new Usuario(login, passwordEncoder.encode(dados.senha()));
        usuarioRepository.save(usuario);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new MensagemResposta("Usuário cadastrado com sucesso."));
    }

    private String normalizarLogin(String login) {
        return login.trim().toLowerCase(Locale.ROOT);
    }

    public record DadosAutenticacao(
            @NotBlank(message = "O login é obrigatório.") @Size(max = 60, message = "O login deve ter até 60 caracteres.") String login,
            @NotBlank(message = "A senha é obrigatória.") @Size(min = 3, max = 100, message = "A senha deve ter entre 3 e 100 caracteres.") String senha) {
    }

    public record DadosTokenJWT(String token, String tipo) {
    }

    public record MensagemResposta(String mensagem) {
    }
}
