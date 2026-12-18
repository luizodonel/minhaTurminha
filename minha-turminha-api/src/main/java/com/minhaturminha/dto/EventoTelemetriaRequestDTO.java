package com.minhaturminha.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class EventoTelemetriaRequestDTO {

    @NotBlank(message = "Nome do evento é obrigatório")
    @Size(max = 60)
    private String evento;

    @Size(max = 1000)
    private String detalhes;

    @Size(max = 30)
    private String versaoApp;

    @Size(max = 40)
    private String plataforma;
}
