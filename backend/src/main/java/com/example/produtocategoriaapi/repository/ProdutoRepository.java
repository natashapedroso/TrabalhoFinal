package com.example.produtocategoriaapi.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.produtocategoriaapi.model.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    long countByCategoria_Id(Long categoriaId);
    boolean existsByCategoria_Id(Long categoriaId);
}
