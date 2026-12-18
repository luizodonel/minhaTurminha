package com.minhaturminha.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "eventos_telemetria",
        indexes = {
                @Index(name = "idx_telemetria_evento_data", columnList = "evento, criado_em"),
                @Index(name = "idx_telemetria_device", columnList = "device_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EventoTelemetria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_id", nullable = false, length = 120)
    private String deviceId;

    @Column(nullable = false, length = 60)
    private String evento;

    @Column(length = 1000)
    private String detalhes;

    @Column(name = "versao_app", length = 30)
    private String versaoApp;

    @Column(length = 40)
    private String plataforma;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
    }
}
