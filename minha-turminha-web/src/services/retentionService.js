// Serviço de Retenção: Jogo PRO Grátis do Dia, Estrelinhas, Streak, Recompensas e Gatilho de Avaliação

import { FREE_GAME_IDS, getDeviceId } from './api';

// Os 18 jogos PRO que entram no rodízio automático do "Jogo Surpresa Grátis de Hoje!"
export const PRO_ROTATION_GAME_IDS = [
  'caca-vogais',
  'fabrica-silabas',
  'tracado-letras',
  'trem-alfabeto',
  'rimas-divertidas',
  'labirinto',
  'qual-nao-pertence',
  'sudoku',
  'balanca',
  'matriz-dupla',
  'causa-efeito',
  'sombras',
  'janelinhas',
  'soletrando',
  'pares-objetos',
  'fantasia-rosto',
  'sequencia',
  'figurinhas'
];

// Mascotes iniciais + recompensas desbloqueáveis por estrelinhas
export const BASE_AVATARS = [
  { emoji: '🦁', name: 'Leãozinho', starsRequired: 0 },
  { emoji: '🐼', name: 'Ursinho Panda', starsRequired: 0 },
  { emoji: '🚀', name: 'Astronauta', starsRequired: 0 },
  { emoji: '🦄', name: 'Unicórnio', starsRequired: 0 },
  { emoji: '🦖', name: 'Dinossauro', starsRequired: 0 }
];

export const REWARD_MILESTONES = [
  { id: 'fox', emoji: '🦊', name: 'Raposinha Mágica', starsRequired: 3 },
  { id: 'dolphin', emoji: '🐬', name: 'Golfinho Alegre', starsRequired: 6 },
  { id: 'butterfly', emoji: '🦋', name: 'Borboleta Arco-Íris', starsRequired: 10 },
  { id: 'dragon', emoji: '🐉', name: 'Dragãozinho Amigo', starsRequired: 15 },
  { id: 'crown', emoji: '👑', name: 'Coroa de Campeão', starsRequired: 22 },
  { id: 'superstar', emoji: '🌟', name: 'Super Estrela', starsRequired: 30 }
];

const DIFFICULTY_STORAGE_KEY = 'turminha_memory_difficulty';
const REVIEW_PROMPTED_KEY = 'turminha_last_review_prompt_ms';
const REVIEW_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

function getProgressKey(childId) {
  return `turminha_progress_${getDeviceId()}_${childId || 'default'}`;
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

// Retorna o ID do jogo PRO que está liberado grátis hoje (muda todo dia às 00h)
export function getDailyFreeGameId(date = new Date()) {
  const startOfEpochDays = Math.floor(
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / (24 * 60 * 60 * 1000)
  );
  const index = Math.abs(startOfEpochDays) % PRO_ROTATION_GAME_IDS.length;
  return PRO_ROTATION_GAME_IDS[index];
}

// Tempo restante até o próximo Jogo Surpresa do Dia
export function getTimeUntilNextDailyGame() {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  const minutes = Math.floor((diffMs % (60 * 60 * 1000)) / (60 * 1000));
  return { hours, minutes };
}

export function isGameUnlocked(gameId, isPro) {
  if (isPro) return true;
  if (FREE_GAME_IDS.includes(gameId)) return true;
  return gameId === getDailyFreeGameId();
}

export const retentionService = {
  getProgress(childId) {
    const defaultProgress = {
      stars: 0,
      gamesCompleted: 0,
      streakDays: 0,
      lastPlayedDate: null,
      gamesPlayedMap: {}
    };
    try {
      const raw = localStorage.getItem(getProgressKey(childId));
      if (!raw) return defaultProgress;
      const parsed = JSON.parse(raw);
      return {
        ...defaultProgress,
        ...parsed,
        gamesPlayedMap: parsed?.gamesPlayedMap || {}
      };
    } catch (_) {
      return defaultProgress;
    }
  },

  recordGameVictory(childId, gameId, starsEarned = 1) {
    const current = this.getProgress(childId);
    const prevStars = current.stars || 0;
    const nextStars = prevStars + Math.max(1, starsEarned);

    const today = getLocalDateKey();
    const yesterday = getYesterdayDateKey();
    let nextStreak = current.streakDays || 0;
    if (current.lastPlayedDate === today) {
      nextStreak = Math.max(1, nextStreak);
    } else if (current.lastPlayedDate === yesterday) {
      nextStreak = nextStreak + 1;
    } else {
      nextStreak = 1;
    }

    const nextMap = { ...(current.gamesPlayedMap || {}) };
    if (gameId) {
      nextMap[gameId] = (nextMap[gameId] || 0) + 1;
    }

    const updated = {
      stars: nextStars,
      gamesCompleted: (current.gamesCompleted || 0) + 1,
      streakDays: nextStreak,
      lastPlayedDate: today,
      gamesPlayedMap: nextMap
    };

    try {
      localStorage.setItem(getProgressKey(childId), JSON.stringify(updated));
    } catch (_) {}

    // Verifica se acabou de desbloquear um novo mascote/recompensa
    const newlyUnlockedReward =
      REWARD_MILESTONES.find((m) => prevStars < m.starsRequired && nextStars >= m.starsRequired) ||
      null;

    return { progress: updated, newlyUnlockedReward };
  },

  getNextReward(stars = 0) {
    const next = REWARD_MILESTONES.find((m) => m.starsRequired > stars);
    if (!next) {
      return {
        completedAll: true,
        nextReward: null,
        remaining: 0,
        percent: 100
      };
    }
    const prevThreshold =
      [...REWARD_MILESTONES].reverse().find((m) => m.starsRequired <= stars)?.starsRequired || 0;
    const span = Math.max(1, next.starsRequired - prevThreshold);
    const gained = Math.max(0, stars - prevThreshold);
    return {
      completedAll: false,
      nextReward: next,
      remaining: next.starsRequired - stars,
      percent: Math.min(100, Math.round((gained / span) * 100))
    };
  },

  getUnlockedAvatars(stars = 0) {
    const unlockedRewards = REWARD_MILESTONES.filter((m) => stars >= m.starsRequired);
    return [...BASE_AVATARS, ...unlockedRewards];
  },

  // Dificuldade adaptativa do Jogo da Memória (inicia em 4 pares para vitória rápida!)
  getSavedDifficulty() {
    try {
      const saved = parseInt(localStorage.getItem(DIFFICULTY_STORAGE_KEY) || '', 10);
      if ([4, 6, 8].includes(saved)) return saved;
    } catch (_) {}
    return 4;
  },

  setSavedDifficulty(pares) {
    if (![4, 6, 8].includes(pares)) return;
    try {
      localStorage.setItem(DIFFICULTY_STORAGE_KEY, String(pares));
    } catch (_) {}
  },

  // Controle de elegibilidade para Google Play In-App Review (máx. 1x a cada 30 dias)
  canPromptReview() {
    try {
      const lastMs = parseInt(localStorage.getItem(REVIEW_PROMPTED_KEY) || '0', 10);
      if (!lastMs) return true;
      return Date.now() - lastMs > REVIEW_COOLDOWN_MS;
    } catch (_) {
      return true;
    }
  },

  markReviewPrompted() {
    try {
      localStorage.setItem(REVIEW_PROMPTED_KEY, String(Date.now()));
    } catch (_) {}
  }
};
