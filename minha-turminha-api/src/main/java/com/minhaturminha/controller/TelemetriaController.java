package com.minhaturminha.controller;

import com.minhaturminha.dto.EventoTelemetriaRequestDTO;
import com.minhaturminha.model.EventoTelemetria;
import com.minhaturminha.repository.EventoTelemetriaRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Telemetria anônima privacidade-first (compatível com Política de Famílias Google Play).
 * Permite acompanhar o funil real de ativação, retenção, monetização e erros sem coletar dados pessoais.
 */
@RestController
@RequestMapping("/api/telemetria")
@RequiredArgsConstructor
public class TelemetriaController {

    private final EventoTelemetriaRepository telemetriaRepository;

    private String resolveDeviceId(String headerDeviceId, String paramDeviceId) {
        if (headerDeviceId != null && !headerDeviceId.isBlank()) {
            return headerDeviceId.trim();
        }
        if (paramDeviceId != null && !paramDeviceId.isBlank()) {
            return paramDeviceId.trim();
        }
        return "anonymous";
    }

    private double pct(long num, long den) {
        if (den <= 0) return 0.0;
        return Math.round((num * 1000.0) / den) / 10.0;
    }

    @PostMapping("/evento")
    public ResponseEntity<Void> registrarEvento(
            @Valid @RequestBody EventoTelemetriaRequestDTO dto,
            @RequestHeader(value = "X-Device-Id", required = false) String headerDeviceId,
            @RequestParam(value = "deviceId", required = false) String paramDeviceId
    ) {
        String deviceId = resolveDeviceId(headerDeviceId, paramDeviceId);
        EventoTelemetria entity = EventoTelemetria.builder()
                .deviceId(deviceId.length() > 120 ? deviceId.substring(0, 120) : deviceId)
                .evento(dto.getEvento().trim())
                .detalhes(dto.getDetalhes())
                .versaoApp(dto.getVersaoApp())
                .plataforma(dto.getPlataforma())
                .build();

        telemetriaRepository.save(entity);
        return ResponseEntity.accepted().build();
    }

    @GetMapping("/funil")
    public ResponseEntity<Map<String, Object>> obterFunil(
            @RequestParam(value = "dias", defaultValue = "7") int dias
    ) {
        int safeDays = Math.max(1, Math.min(90, dias));
        LocalDateTime desde = LocalDateTime.now().minusDays(safeDays);

        long appOpened = telemetriaRepository.countDistinctDevicesByEventoSince("app_opened", desde);
        long gameStarted = telemetriaRepository.countDistinctDevicesByEventoSince("game_started", desde);
        long gameCompleted = telemetriaRepository.countDistinctDevicesByEventoSince("game_completed", desde);
        long firstPhoto = telemetriaRepository.countDistinctDevicesByEventoSince("first_photo_uploaded", desde);
        long proModalOpened = telemetriaRepository.countDistinctDevicesByEventoSince("pro_modal_opened", desde);
        long proPurchased = telemetriaRepository.countDistinctDevicesByEventoSince("pro_purchased", desde);
        long reviewShown = telemetriaRepository.countDistinctDevicesByEventoSince("review_prompt_shown", desde);
        long errorsTotal = telemetriaRepository.countEventsByEventoSince("app_error", desde);

        Map<String, Long> etapas = new LinkedHashMap<>();
        etapas.put("app_opened", appOpened);
        etapas.put("game_started", gameStarted);
        etapas.put("game_completed", gameCompleted);
        etapas.put("first_photo_uploaded", firstPhoto);
        etapas.put("pro_modal_opened", proModalOpened);
        etapas.put("pro_purchased", proPurchased);
        etapas.put("review_prompt_shown", reviewShown);

        Map<String, Double> taxas = new LinkedHashMap<>();
        taxas.put("aberturaParaJogoPct", pct(gameStarted, appOpened));
        taxas.put("jogoParaVitoriaPct", pct(gameCompleted, gameStarted));
        taxas.put("aberturaParaFotoPct", pct(firstPhoto, appOpened));
        taxas.put("aberturaParaProModalPct", pct(proModalOpened, appOpened));
        taxas.put("aberturaParaProCompraPct", pct(proPurchased, appOpened));

        List<Map<String, Object>> ultimosErros = telemetriaRepository
                .findTop15ByEventoOrderByCriadoEmDesc("app_error")
                .stream()
                .map(err -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("criadoEm", err.getCriadoEm());
                    item.put("versaoApp", err.getVersaoApp());
                    item.put("plataforma", err.getPlataforma());
                    item.put("detalhes", err.getDetalhes());
                    return item;
                })
                .toList();

        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("periodoDias", safeDays);
        resposta.put("geradoEm", LocalDateTime.now());
        resposta.put("dispositivosUnicosPorEtapa", etapas);
        resposta.put("taxasConversao", taxas);
        resposta.put("totalErrosNoPeriodo", errorsTotal);
        resposta.put("ultimosErros", ultimosErros);

        return ResponseEntity.ok(resposta);
    }
}
