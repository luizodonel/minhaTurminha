// Dados pedagógicos de Alfabetização em Português (Brasil) para o Minha Turminha PRO

export const ALPHABET_DATA = [
  { letter: 'A', word: 'Abelha', emoji: '🐝', isVowel: true, easy: true, color: '#ef4444' },
  { letter: 'B', word: 'Bola', emoji: '⚽', isVowel: false, easy: true, color: '#f97316' },
  { letter: 'C', word: 'Casa', emoji: '🏠', isVowel: false, easy: true, color: '#f59e0b' },
  { letter: 'D', word: 'Dado', emoji: '🎲', isVowel: false, easy: true, color: '#10b981' },
  { letter: 'E', word: 'Elefante', emoji: '🐘', isVowel: true, easy: true, color: '#06b6d4' },
  { letter: 'F', word: 'Flor', emoji: '🌸', isVowel: false, easy: true, color: '#3b82f6' },
  { letter: 'G', word: 'Gato', emoji: '🐱', isVowel: false, easy: true, color: '#6366f1' },
  { letter: 'H', word: 'Hipopótamo', emoji: '🦛', isVowel: false, easy: false, color: '#8b5cf6' },
  { letter: 'I', word: 'Ilha', emoji: '🏝️', isVowel: true, easy: true, color: '#ec4899' },
  { letter: 'J', word: 'Jacaré', emoji: '🐊', isVowel: false, easy: false, color: '#14b8a6' },
  { letter: 'K', word: 'Kiwi', emoji: '🥝', isVowel: false, easy: false, color: '#84cc16' },
  { letter: 'L', word: 'Leão', emoji: '🦁', isVowel: false, easy: true, color: '#f59e0b' },
  { letter: 'M', word: 'Macaco', emoji: '🐵', isVowel: false, easy: true, color: '#ea580c' },
  { letter: 'N', word: 'Nuvem', emoji: '☁️', isVowel: false, easy: false, color: '#0ea5e9' },
  { letter: 'O', word: 'Ovelha', emoji: '🐑', isVowel: true, easy: true, color: '#10b981' },
  { letter: 'P', word: 'Pato', emoji: '🦆', isVowel: false, easy: true, color: '#8b5cf6' },
  { letter: 'Q', word: 'Queijo', emoji: '🧀', isVowel: false, easy: false, color: '#eab308' },
  { letter: 'R', word: 'Rato', emoji: '🐭', isVowel: false, easy: true, color: '#ec4899' },
  { letter: 'S', word: 'Sol', emoji: '☀️', isVowel: false, easy: true, color: '#f97316' },
  { letter: 'T', word: 'Tartaruga', emoji: '🐢', isVowel: false, easy: true, color: '#059669' },
  { letter: 'U', word: 'Uva', emoji: '🍇', isVowel: true, easy: true, color: '#7c3aed' },
  { letter: 'V', word: 'Vaca', emoji: '🐄', isVowel: false, easy: false, color: '#2563eb' },
  { letter: 'W', word: 'Waffle', emoji: '🧇', isVowel: false, easy: false, color: '#d97706' },
  { letter: 'X', word: 'Xícara', emoji: '☕', isVowel: false, easy: false, color: '#db2777' },
  { letter: 'Y', word: 'Yoga', emoji: '🧘', isVowel: false, easy: false, color: '#0891b2' },
  { letter: 'Z', word: 'Zebra', emoji: '🦓', isVowel: false, easy: false, color: '#4f46e5' }
];

export const VOWEL_WORDS = [
  // Nível Fácil (1 ou 2 vogais curtas)
  { word: 'SOL', display: 'SOL', syllables: 'SOL', emoji: '☀️', level: 'facil' },
  { word: 'LUA', display: 'LUA', syllables: 'LU - A', emoji: '🌙', level: 'facil' },
  { word: 'UVA', display: 'UVA', syllables: 'U - VA', emoji: '🍇', level: 'facil' },
  { word: 'OVO', display: 'OVO', syllables: 'O - VO', emoji: '🥚', level: 'facil' },
  { word: 'GATO', display: 'GATO', syllables: 'GA - TO', emoji: '🐱', level: 'facil' },
  { word: 'PATO', display: 'PATO', syllables: 'PA - TO', emoji: '🦆', level: 'facil' },
  { word: 'BOLA', display: 'BOLA', syllables: 'BO - LA', emoji: '⚽', level: 'facil' },
  { word: 'CASA', display: 'CASA', syllables: 'CA - SA', emoji: '🏠', level: 'facil' },
  { word: 'SAPO', display: 'SAPO', syllables: 'SA - PO', emoji: '🐸', level: 'facil' },
  { word: 'VACA', display: 'VACA', syllables: 'VA - CA', emoji: '🐄', level: 'facil' },
  { word: 'DADO', display: 'DADO', syllables: 'DA - DO', emoji: '🎲', level: 'facil' },
  { word: 'RATO', display: 'RATO', syllables: 'RA - TO', emoji: '🐭', level: 'facil' },

  // Nível Desafio (3+ vogais)
  { word: 'BANANA', display: 'BANANA', syllables: 'BA - NA - NA', emoji: '🍌', level: 'desafio' },
  { word: 'MACACO', display: 'MACACO', syllables: 'MA - CA - CO', emoji: '🐵', level: 'desafio' },
  { word: 'PIPOCA', display: 'PIPOCA', syllables: 'PI - PO - CA', emoji: '🍿', level: 'desafio' },
  { word: 'GIRAFA', display: 'GIRAFA', syllables: 'GI - RA - FA', emoji: '🦒', level: 'desafio' },
  { word: 'ABELHA', display: 'ABELHA', syllables: 'A - BE - LHA', emoji: '🐝', level: 'desafio' },
  { word: 'CAVALO', display: 'CAVALO', syllables: 'CA - VA - LO', emoji: '🐴', level: 'desafio' },
  { word: 'MORANGO', display: 'MORANGO', syllables: 'MO - RAN - GO', emoji: '🍓', level: 'desafio' },
  { word: 'SORVETE', display: 'SORVETE', syllables: 'SOR - VE - TE', emoji: '🍦', level: 'desafio' },
  { word: 'ELEFANTE', display: 'ELEFANTE', syllables: 'E - LE - FAN - TE', emoji: '🐘', level: 'desafio' },
  { word: 'FOGUETE', display: 'FOGUETE', syllables: 'FO - GUE - TE', emoji: '🚀', level: 'desafio' }
];

export const SYLLABLE_WORDS = [
  // 2 sílabas (Fácil)
  { word: 'GATO', emoji: '🐱', syllables: ['GA', 'TO'], distractors: ['PA', 'BO'], level: 'facil' },
  { word: 'PATO', emoji: '🦆', syllables: ['PA', 'TO'], distractors: ['MA', 'LU'], level: 'facil' },
  { word: 'BOLA', emoji: '⚽', syllables: ['BO', 'LA'], distractors: ['CA', 'PE'], level: 'facil' },
  { word: 'CASA', emoji: '🏠', syllables: ['CA', 'SA'], distractors: ['BO', 'TO'], level: 'facil' },
  { word: 'SAPO', emoji: '🐸', syllables: ['SA', 'PO'], distractors: ['LA', 'GA'], level: 'facil' },
  { word: 'DADO', emoji: '🎲', syllables: ['DA', 'DO'], distractors: ['FA', 'CO'], level: 'facil' },
  { word: 'VACA', emoji: '🐄', syllables: ['VA', 'CA'], distractors: ['PA', 'SO'], level: 'facil' },
  { word: 'LEÃO', emoji: '🦁', syllables: ['LE', 'ÃO'], distractors: ['MA', 'PO'], level: 'facil' },
  { word: 'URSO', emoji: '🐻', syllables: ['UR', 'SO'], distractors: ['GA', 'LA'], level: 'facil' },
  { word: 'BOLO', emoji: '🎂', syllables: ['BO', 'LO'], distractors: ['CA', 'TA'], level: 'facil' },
  { word: 'FADA', emoji: '🧚', syllables: ['FA', 'DA'], distractors: ['BO', 'ME'], level: 'facil' },
  { word: 'LUVA', emoji: '🧤', syllables: ['LU', 'VA'], distractors: ['PA', 'CA'], level: 'facil' },

  // 3 sílabas (Desafio)
  { word: 'BANANA', emoji: '🍌', syllables: ['BA', 'NA', 'NA'], distractors: ['CA', 'PO'], level: 'desafio' },
  { word: 'MACACO', emoji: '🐵', syllables: ['MA', 'CA', 'CO'], distractors: ['BA', 'TO'], level: 'desafio' },
  { word: 'PIPOCA', emoji: '🍿', syllables: ['PI', 'PO', 'CA'], distractors: ['MA', 'LU'], level: 'desafio' },
  { word: 'GIRAFA', emoji: '🦒', syllables: ['GI', 'RA', 'FA'], distractors: ['BO', 'NA'], level: 'desafio' },
  { word: 'CAVALO', emoji: '🐴', syllables: ['CA', 'VA', 'LO'], distractors: ['PE', 'MI'], level: 'desafio' },
  { word: 'SAPATO', emoji: '👟', syllables: ['SA', 'PA', 'TO'], distractors: ['BO', 'CO'], level: 'desafio' },
  { word: 'TOMATE', emoji: '🍅', syllables: ['TO', 'MA', 'TE'], distractors: ['LA', 'PU'], level: 'desafio' },
  { word: 'CORUJA', emoji: '🦉', syllables: ['CO', 'RU', 'JA'], distractors: ['MA', 'PE'], level: 'desafio' },
  { word: 'JANELA', emoji: '🪟', syllables: ['JA', 'NE', 'LA'], distractors: ['BO', 'TI'], level: 'desafio' },
  { word: 'CANETA', emoji: '🖊️', syllables: ['CA', 'NE', 'TA'], distractors: ['PO', 'RO'], level: 'desafio' }
];

export const RHYME_CHALLENGES = [
  {
    target: { word: 'GATO', emoji: '🐱', ending: 'ATO' },
    match: { word: 'PATO', emoji: '🦆', ending: 'ATO' },
    distractors: [
      { word: 'BOLA', emoji: '⚽' },
      { word: 'SOL', emoji: '☀️' }
    ]
  },
  {
    target: { word: 'LEÃO', emoji: '🦁', ending: 'ÃO' },
    match: { word: 'BALÃO', emoji: '🎈', ending: 'ÃO' },
    distractors: [
      { word: 'CASA', emoji: '🏠' },
      { word: 'UVA', emoji: '🍇' }
    ]
  },
  {
    target: { word: 'BOLA', emoji: '⚽', ending: 'OLA' },
    match: { word: 'ESCOLA', emoji: '🏫', ending: 'OLA' },
    distractors: [
      { word: 'SAPO', emoji: '🐸' },
      { word: 'FLOR', emoji: '🌸' }
    ]
  },
  {
    target: { word: 'PÃO', emoji: '🍞', ending: 'ÃO' },
    match: { word: 'MÃO', emoji: '✋', ending: 'ÃO' },
    distractors: [
      { word: 'PEIXE', emoji: '🐟' },
      { word: 'LUA', emoji: '🌙' }
    ]
  },
  {
    target: { word: 'RATO', emoji: '🐭', ending: 'ATO' },
    match: { word: 'SAPATO', emoji: '👟', ending: 'ATO' },
    distractors: [
      { word: 'TREM', emoji: '🚂' },
      { word: 'BOLO', emoji: '🎂' }
    ]
  },
  {
    target: { word: 'ANEL', emoji: '💍', ending: 'EL' },
    match: { word: 'MEL', emoji: '🍯', ending: 'EL' },
    distractors: [
      { word: 'DADO', emoji: '🎲' },
      { word: 'NUVEM', emoji: '☁️' }
    ]
  },
  {
    target: { word: 'JANELA', emoji: '🪟', ending: 'ELA' },
    match: { word: 'PANELA', emoji: '🍲', ending: 'ELA' },
    distractors: [
      { word: 'GATO', emoji: '🐱' },
      { word: 'PÉ', emoji: '🦶' }
    ]
  },
  {
    target: { word: 'BOCA', emoji: '👄', ending: 'OCA' },
    match: { word: 'PIPOCA', emoji: '🍿', ending: 'OCA' },
    distractors: [
      { word: 'VACA', emoji: '🐄' },
      { word: 'SOL', emoji: '☀️' }
    ]
  },
  {
    target: { word: 'MALA', emoji: '🧳', ending: 'ALA' },
    match: { word: 'BALA', emoji: '🍬', ending: 'ALA' },
    distractors: [
      { word: 'OVO', emoji: '🥚' },
      { word: 'CARRO', emoji: '🚗' }
    ]
  },
  {
    target: { word: 'PENTE', emoji: '🪮', ending: 'ENTE' },
    match: { word: 'DENTE', emoji: '🦷', ending: 'ENTE' },
    distractors: [
      { word: 'LIVRO', emoji: '📖' },
      { word: 'URSO', emoji: '🐻' }
    ]
  },
  {
    target: { word: 'CORAÇÃO', emoji: '❤️', ending: 'ÃO' },
    match: { word: 'AVIÃO', emoji: '✈️', ending: 'ÃO' },
    distractors: [
      { word: 'FLOR', emoji: '🌸' },
      { word: 'SAPO', emoji: '🐸' }
    ]
  },
  {
    target: { word: 'FADA', emoji: '🧚', ending: 'ADA' },
    match: { word: 'ESCADA', emoji: '🪜', ending: 'ADA' },
    distractors: [
      { word: 'BOLO', emoji: '🎂' },
      { word: 'PATO', emoji: '🦆' }
    ]
  },
  {
    target: { word: 'PÉ', emoji: '🦶', ending: 'É' },
    match: { word: 'CAFÉ', emoji: '☕', ending: 'É' },
    distractors: [
      { word: 'LUA', emoji: '🌙' },
      { word: 'BOLA', emoji: '⚽' }
    ]
  },
  {
    target: { word: 'CAMA', emoji: '🛏️', ending: 'AMA' },
    match: { word: 'PIJAMA', emoji: '🛌', ending: 'AMA' },
    distractors: [
      { word: 'MACACO', emoji: '🐵' },
      { word: 'QUEIJO', emoji: '🧀' }
    ]
  }
];
