package com.example.produtocategoriaapi.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.produtocategoriaapi.dto.CategoriaRequestDTO;
import com.example.produtocategoriaapi.dto.CategoriaResponseDTO;
import com.example.produtocategoriaapi.exception.ResourceConflictException;
import com.example.produtocategoriaapi.exception.ResourceNotFoundException;
import com.example.produtocategoriaapi.model.Categoria;
import com.example.produtocategoriaapi.repository.CategoriaRepository;
import com.example.produtocategoriaapi.repository.ProdutoRepository;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProdutoRepository produtoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, ProdutoRepository produtoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.produtoRepository = produtoRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponseDTO> listarTodas() {
        return categoriaRepository.findAll().stream().map(this::toResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponseDTO buscarPorId(Long id) {
        return toResponseDTO(buscarEntidade(id));
    }

    @Transactional
    public CategoriaResponseDTO criar(CategoriaRequestDTO dto) {
        String nome = dto.getNome().trim();
        if (categoriaRepository.existsByNomeIgnoreCase(nome)) {
            throw new ResourceConflictException("Já existe uma categoria com esse nome.");
        }

        Categoria categoria = new Categoria(nome, normalizarDescricao(dto.getDescricao()));
        return toResponseDTO(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponseDTO atualizar(Long id, CategoriaRequestDTO dto) {
        Categoria categoria = buscarEntidade(id);
        String nome = dto.getNome().trim();
        if (categoriaRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new ResourceConflictException("Já existe outra categoria com esse nome.");
        }

        categoria.setNome(nome);
        categoria.setDescricao(normalizarDescricao(dto.getDescricao()));
        return toResponseDTO(categoriaRepository.save(categoria));
    }

    @Transactional
    public void deletar(Long id) {
        Categoria categoria = buscarEntidade(id);
        if (produtoRepository.existsByCategoria_Id(id)) {
            throw new ResourceConflictException(
                    "Esta categoria possui produtos vinculados. Mova ou exclua os produtos antes de removê-la.");
        }
        categoriaRepository.delete(categoria);
    }

    private Categoria buscarEntidade(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada: " + id));
    }

    private String normalizarDescricao(String descricao) {
        return descricao == null || descricao.isBlank() ? null : descricao.trim();
    }

    private CategoriaResponseDTO toResponseDTO(Categoria categoria) {
        long quantidade = produtoRepository.countByCategoria_Id(categoria.getId());
        return new CategoriaResponseDTO(
                categoria.getId(), categoria.getNome(), categoria.getDescricao(), quantidade);
    }
}
