// Telemetria Privacidade-First (100% compatível com Política de Famílias Google Play)
// Coleta apenas eventos anônimos de funil e erros técnicos usando X-Device-Id, sem PII nem AD_ID.

import { API_BASE_URL, APP_VERSION, fetchWithTimeout, getDeviceHeaders, getDeviceId } from './api';
import { nativeBridge } from './nativeBridge';

const FIRST_OPEN_KEY = 'turminha_has_opened_before';
let errorCountThisSession = 0;
let handlersInstalled = false;

export const analyticsService = {
  isFirstOpen() {
    try {
      return localStorage.getItem(FIRST_OPEN_KEY) !== 'true';
    } catch (_) {
      return false;
    }
  },

  markOpened() {
    try {
      localStorage.setItem(FIRST_OPEN_KEY, 'true');
    } catch (_) {}
  },

  track(evento, metadata = {}) {
    if (!evento || typeof evento !== 'string') return;
    const deviceId = getDeviceId();
    const payload = {
      evento: evento.slice(0, 60),
      detalhes: JSON.stringify(metadata || {}).slice(0, 1000),
      versaoApp: APP_VERSION,
      plataforma: nativeBridge.getPlatformName()
    };

    // Fire-and-forget com timeout curto para nunca impactar a experiência da criança
    fetchWithTimeout(
      `${API_BASE_URL}/telemetria/evento?deviceId=${encodeURIComponent(deviceId)}`,
      {
        method: 'POST',
        headers: getDeviceHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      },
      2500
    ).catch(() => {});
  },

  trackError(message, extra = {}) {
    if (errorCountThisSession >= 5) return; // evita flood em loop de erro
    errorCountThisSession += 1;
    this.track('app_error', {
      message: String(message || 'Erro desconhecido').slice(0, 300),
      ...extra
    });
  },

  installGlobalErrorHandlers() {
    if (handlersInstalled || typeof window === 'undefined') return;
    handlersInstalled = true;

    window.addEventListener('error', (event) => {
      this.trackError(event?.message || 'window_error', {
        source: event?.filename ? String(event.filename).slice(-80) : '',
        line: event?.lineno || 0
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      const reason = event?.reason;
      const msg =
        reason instanceof Error
          ? reason.message
          : typeof reason === 'string'
            ? reason
            : 'unhandled_promise_rejection';
      this.trackError(msg, { type: 'unhandledrejection' });
    });
  }
};
