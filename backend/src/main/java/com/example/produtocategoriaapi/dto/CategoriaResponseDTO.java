package com.example.produtocategoriaapi.dto;

public class CategoriaResponseDTO {

    private Long id;
    private String nome;
    private String descricao;
    private long quantidadeProdutos;

    public CategoriaResponseDTO() {
    }

    public CategoriaResponseDTO(Long id, String nome, String descricao, long quantidadeProdutos) {
        this.id = id;
        this.nome = nome;
        this.descricao = descricao;
        this.quantidadeProdutos = quantidadeProdutos;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public long getQuantidadeProdutos() {
        return quantidadeProdutos;
    }

    public void setQuantidadeProdutos(long quantidadeProdutos) {
        this.quantidadeProdutos = quantidadeProdutos;
    }
}
