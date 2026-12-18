package com.minhaturminha.repository;

import com.minhaturminha.model.EventoTelemetria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventoTelemetriaRepository extends JpaRepository<EventoTelemetria, Long> {

    @Query("SELECT COUNT(DISTINCT e.deviceId) FROM EventoTelemetria e WHERE e.evento = :evento AND e.criadoEm >= :desde")
    long countDistinctDevicesByEventoSince(@Param("evento") String evento, @Param("desde") LocalDateTime desde);

    @Query("SELECT COUNT(e) FROM EventoTelemetria e WHERE e.evento = :evento AND e.criadoEm >= :desde")
    long countEventsByEventoSince(@Param("evento") String evento, @Param("desde") LocalDateTime desde);

    List<EventoTelemetria> findTop15ByEventoOrderByCriadoEmDesc(String evento);
}
