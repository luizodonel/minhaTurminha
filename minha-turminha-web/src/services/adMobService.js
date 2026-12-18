export const adMobService = {
  setProStatus(isPro) {
    if (
      typeof window !== 'undefined' &&
      window.AndroidAdMob &&
      typeof window.AndroidAdMob.setProStatus === 'function'
    ) {
      try {
        window.AndroidAdMob.setProStatus(Boolean(isPro));
      } catch {
        // ignore
      }
    }
  },

  setBannerVisible(visible) {
    if (
      typeof window !== 'undefined' &&
      window.AndroidAdMob &&
      typeof window.AndroidAdMob.setBannerVisible === 'function'
    ) {
      try {
        window.AndroidAdMob.setBannerVisible(Boolean(visible));
      } catch {
        // ignore
      }
    }
  },

  onGameExited() {
    if (
      typeof window !== 'undefined' &&
      window.AndroidAdMob &&
      typeof window.AndroidAdMob.onGameExited === 'function'
    ) {
      try {
        window.AndroidAdMob.onGameExited();
      } catch {
        // ignore
      }
    }
  }
};
