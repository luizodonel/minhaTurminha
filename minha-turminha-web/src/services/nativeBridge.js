// Ponte segura para recursos nativos Android (In-App Review, Lembretes Locais e Play Store)

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.minhaturminha.app';
const LOCAL_REMINDER_STORAGE_KEY = 'turminha_local_reminder_enabled';

export const nativeBridge = {
  isAndroidNative() {
    return typeof window !== 'undefined' && Boolean(window.AndroidAppBridge);
  },

  requestInAppReview() {
    if (
      typeof window !== 'undefined' &&
      window.AndroidAppBridge &&
      typeof window.AndroidAppBridge.requestInAppReview === 'function'
    ) {
      try {
        window.AndroidAppBridge.requestInAppReview();
        return true;
      } catch (_) {
        return false;
      }
    }
    return false;
  },

  openPlayStoreListing() {
    if (
      typeof window !== 'undefined' &&
      window.AndroidAppBridge &&
      typeof window.AndroidAppBridge.openPlayStoreListing === 'function'
    ) {
      try {
        window.AndroidAppBridge.openPlayStoreListing();
        return true;
      } catch (_) {}
    }
    if (typeof window !== 'undefined') {
      window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
      return true;
    }
    return false;
  },

  isDailyReminderEnabled() {
    if (
      typeof window !== 'undefined' &&
      window.AndroidAppBridge &&
      typeof window.AndroidAppBridge.isDailyReminderEnabled === 'function'
    ) {
      try {
        return Boolean(window.AndroidAppBridge.isDailyReminderEnabled());
      } catch (_) {}
    }
    try {
      return localStorage.getItem(LOCAL_REMINDER_STORAGE_KEY) === 'true';
    } catch (_) {
      return false;
    }
  },

  setDailyReminderEnabled(enabled) {
    const value = Boolean(enabled);
    try {
      localStorage.setItem(LOCAL_REMINDER_STORAGE_KEY, value ? 'true' : 'false');
    } catch (_) {}

    if (
      typeof window !== 'undefined' &&
      window.AndroidAppBridge &&
      typeof window.AndroidAppBridge.setDailyReminderEnabled === 'function'
    ) {
      try {
        window.AndroidAppBridge.setDailyReminderEnabled(value);
        return true;
      } catch (_) {}
    }
    return false;
  },

  getPlatformName() {
    if (typeof window === 'undefined') return 'unknown';
    if (window.AndroidAppBridge || window.AndroidAdMob || window.AndroidPlayBilling) {
      return 'android_capacitor';
    }
    if (window.location.protocol === 'capacitor:') {
      return 'capacitor';
    }
    return 'web';
  }
};
