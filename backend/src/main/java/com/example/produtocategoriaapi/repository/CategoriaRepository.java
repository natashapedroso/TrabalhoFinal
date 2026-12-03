package com.example.produtocategoriaapi.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.produtocategoriaapi.model.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    boolean existsByNomeIgnoreCase(String nome);
    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
