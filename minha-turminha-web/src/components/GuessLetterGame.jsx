import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Trophy, Volume2, Sparkles, Star } from 'lucide-react';
import { ALPHABET_DATA } from '../data/literacyData';
import { soundService } from '../services/soundService';

const TOTAL_ROUNDS = 8;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function GuessLetterGame({ currentChild, onBack }) {
  // 'adivinhar' (aparece figura/som e adivinha a letra), 'figura' (aparece a letra gigante e escolhe a figura), 'explorar' (alfabeto falante)
  const [mode, setMode] = useState('adivinhar');
  const [level, setLevel] = useState('vogais'); // 'vogais' | 'facil' | 'completo'

  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [target, setTarget] = useState(null);
  const [options, setOptions] = useState([]);
  const [wrongIds, setWrongIds] = useState(new Set());
  const [roundWon, setRoundWon] = useState(false);
  const [showShadowHint, setShowShadowHint] = useState(false);
  const [selectedExplore, setSelectedExplore] = useState(ALPHABET_DATA[0]);

  const pool = useMemo(() => {
    if (level === 'vogais') return ALPHABET_DATA.filter((item) => item.isVowel);
    if (level === 'facil') return ALPHABET_DATA.filter((item) => item.easy);
    return ALPHABET_DATA;
  }, [level]);

  const [deck, setDeck] = useState([]);

  useEffect(() => {
    return () => soundService.stopSpeaking();
  }, []);

  useEffect(() => {
    if (mode !== 'explorar') {
      startNewSession(pool, mode);
    }
  }, [pool, mode]);

  const startNewSession = (currentPool, currentMode) => {
    const roundsCount = Math.min(TOTAL_ROUNDS, currentPool.length);
    const shuffledDeck = shuffle(currentPool).slice(0, roundsCount);
    setDeck(shuffledDeck);
    setRound(1);
    setScore(0);
    setStreak(0);
    setIsFinished(false);
    setupRound(shuffledDeck, 0, currentPool, currentMode);
  };

  const setupRound = (currentDeck, index, currentPool, currentMode) => {
    const item = currentDeck[index];
    if (!item) return;

    const distractors = shuffle(currentPool.filter((x) => x.letter !== item.letter)).slice(0, 3);
    const roundOptions = shuffle([item, ...distractors]);

    setTarget(item);
    setOptions(roundOptions);
    setWrongIds(new Set());
    setRoundWon(false);
    setShowShadowHint(false);

    setTimeout(() => {
      if (currentMode === 'adivinhar') {
        soundService.speak(`Qual é a letra de ${item.word}? Letra ${item.letter}`);
      } else if (currentMode === 'figura') {
        soundService.speak(`Letra ${item.letter}! Qual desenho começa com a letra ${item.letter}?`);
      }
    }, 220);
  };

  const handleSpeakPrompt = () => {
    if (!target) return;
    soundService.playPop();
    if (mode === 'adivinhar') {
      soundService.speak(`Letra ${target.letter}, de ${target.word}!`);
    } else {
      soundService.speak(`Letra ${target.letter}! Qual desenho começa com a letra ${target.letter}?`);
    }
  };

  const handleOptionClick = (opt) => {
    if (roundWon || !target) return;

    if (opt.letter === target.letter) {
      setRoundWon(true);
      setScore((s) => s + (wrongIds.size === 0 ? 1 : 0));
      setStreak((st) => st + 1);
      soundService.playSuccess();
      soundService.speak(`Muito bem! Letra ${target.letter} de ${target.word}!`, 0.95);
      confetti({
        particleCount: 55,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#10b981', '#ea580c', '#8b5cf6', '#3b82f6']
      });
    } else {
      soundService.playBoop();
      soundService.speak(`Essa é a letra ${opt.letter}. Tente outra!`, 0.95);
      setStreak(0);
      setWrongIds((prev) => new Set(prev).add(opt.letter));
    }
  };

  const handleNextRound = () => {
    soundService.playPop();
    if (round >= deck.length) {
      setIsFinished(true);
      soundService.playFanfare();
      soundService.speak(`Parabéns ${currentChild?.nome || 'amiguinho'}! Você arrasou no alfabeto!`);
      confetti({
        particleCount: 120,
        spread: 95,
        origin: { y: 0.5 },
        colors: ['#f59e0b', '#10b981', '#ea580c', '#8b5cf6', '#ec4899']
      });
    } else {
      const nextIdx = round;
      setRound(round + 1);
      setupRound(deck, nextIdx, pool, mode);
    }
  };

  const handleExploreTap = (item) => {
    setSelectedExplore(item);
    soundService.playSparkle();
    soundService.speak(`Letra ${item.letter}, de ${item.word}!`);
  };

  const maskedWord = target
    ? `${roundWon ? target.word[0] : '_'}${target.word.slice(1)}`
    : '';

  if (isFinished && mode !== 'explorar') {
    return (
      <div style={{
        maxWidth: '560px',
        margin: '2rem auto',
        padding: '2rem 1.5rem',
        background: '#fff',
        borderRadius: '2.5rem',
        textAlign: 'center',
        boxShadow: 'var(--card-shadow)',
        border: '4px solid #fde68a'
      }}>
        <div style={{
          width: '92px',
          height: '92px',
          background: 'linear-gradient(135deg, #fef08a 0%, #f59e0b 100%)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          boxShadow: '0 8px 20px rgba(245, 158, 11, 0.35)'
        }}>
          <Trophy size={48} color="#fff" />
        </div>

        <h2 style={{ fontSize: '2rem', color: '#ea580c', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
          Parabéns, Craque das Letras! 🌟
        </h2>
        <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '1.5rem' }}>
          Você completou o desafio de alfabetização! Acertos de primeira: <strong>{score} de {deck.length}</strong>!
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => startNewSession(pool, mode)}
            className="kid-btn"
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#fff',
              fontSize: '1.05rem',
              padding: '0.75rem 1.75rem'
            }}
          >
            <RotateCcw size={20} />
            <span>Jogar Novamente</span>
          </button>

          <button
            onClick={() => {
              soundService.stopSpeaking();
              onBack();
            }}
            className="kid-btn"
            style={{
              background: '#f1f5f9',
              color: '#475569',
              fontSize: '1.05rem',
              padding: '0.75rem 1.5rem'
            }}
          >
            <ArrowLeft size={20} />
            <span>Outros Jogos</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '1rem' }}>
      {/* Barra Superior */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#fff',
        padding: '0.75rem 1.15rem',
        borderRadius: '1.5rem',
        marginBottom: '0.85rem',
        boxShadow: 'var(--card-shadow)',
        border: '3px solid #fde68a',
        gap: '0.5rem',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={() => {
            soundService.stopSpeaking();
            soundService.playPop();
            onBack();
          }}
          className="kid-btn"
          style={{ background: '#f1f5f9', color: '#475569', padding: '0.45rem 0.9rem', fontSize: '0.9rem' }}
        >
          <ArrowLeft size={18} />
          <span>Voltar</span>
        </button>

        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#ea580c', fontSize: '1.05rem' }}>
          {mode === 'explorar' ? '🔤 ALFABETO FALANTE' : `🔤 ADIVINHE A LETRA (${round}/${deck.length || 1})`}
        </span>

        {mode !== 'explorar' ? (
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            background: '#fef3c7',
            color: '#b45309',
            padding: '0.35rem 0.75rem',
            borderRadius: '9999px',
            fontWeight: 800,
            fontSize: '0.88rem'
          }}>
            <Star size={16} fill="#f59e0b" color="#f59e0b" />
            <span>{streak} seguidas</span>
          </div>
        ) : (
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#059669' }}>
            Toque nas letras 🔊
          </span>
        )}
      </div>

      {/* Seletor de Modos */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
        {[
          { id: 'adivinhar', label: '🎯 Qual é a Letra?' },
          { id: 'figura', label: '🖼️ Letra & Figura' },
          { id: 'explorar', label: '🔊 Explorar A–Z' }
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => {
              soundService.playPop();
              setMode(m.id);
            }}
            className="kid-btn"
            style={{
              background: mode === m.id ? '#ea580c' : '#fff',
              color: mode === m.id ? '#fff' : '#475569',
              padding: '0.45rem 0.9rem',
              fontSize: '0.84rem',
              border: mode === m.id ? '2px solid #c2410c' : '2px solid #e2e8f0',
              boxShadow: 'none'
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Seletor de Nível (para os modos de quiz) */}
      {mode !== 'explorar' && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {[
            { id: 'vogais', label: '⭐ Vogais (A-E-I-O-U)' },
            { id: 'facil', label: '🌱 Fácil (15 letras)' },
            { id: 'completo', label: '🚀 Alfabeto A–Z' }
          ].map((lvl) => (
            <button
              key={lvl.id}
              onClick={() => {
                soundService.playPop();
                setLevel(lvl.id);
              }}
              style={{
                background: level === lvl.id ? '#fef3c7' : '#f8fafc',
                color: level === lvl.id ? '#b45309' : '#64748b',
                border: level === lvl.id ? '2px solid #f59e0b' : '2px solid #e2e8f0',
                borderRadius: '9999px',
                padding: '0.32rem 0.8rem',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      )}

      {/* MODO EXPLORAR A-Z */}
      {mode === 'explorar' ? (
        <div style={{
          background: '#fff',
          borderRadius: '2rem',
          padding: '1.25rem',
          boxShadow: 'var(--card-shadow)',
          border: '4px solid #fde68a'
        }}>
          {/* Carta gigante em destaque */}
          <div
            onClick={() => handleExploreTap(selectedExplore)}
            style={{
              background: `linear-gradient(135deg, ${selectedExplore.color}22 0%, ${selectedExplore.color}44 100%)`,
              border: `4px solid ${selectedExplore.color}`,
              borderRadius: '1.75rem',
              padding: '1.25rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1.5rem',
              flexWrap: 'wrap',
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: '104px',
              height: '104px',
              borderRadius: '1.5rem',
              background: selectedExplore.color,
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '4.4rem',
              fontWeight: 900,
              fontFamily: 'var(--font-display)',
              boxShadow: '0 8px 18px rgba(0,0,0,0.18)'
            }}>
              {selectedExplore.letter}
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3.6rem', lineHeight: 1.05 }}>{selectedExplore.emoji}</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', fontFamily: 'var(--font-display)' }}>
                <span style={{ color: selectedExplore.color }}>{selectedExplore.word[0]}</span>
                {selectedExplore.word.slice(1)}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.2rem' }}>
                <Volume2 size={15} /> Toque para ouvir novamente
              </div>
            </div>
          </div>

          {/* Teclado A-Z completo */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))',
            gap: '0.55rem'
          }}>
            {ALPHABET_DATA.map((item) => {
              const isSelected = selectedExplore.letter === item.letter;
              return (
                <button
                  key={item.letter}
                  onClick={() => handleExploreTap(item)}
                  style={{
                    height: '58px',
                    borderRadius: '1rem',
                    border: isSelected ? '3px solid #0f172a' : 'none',
                    background: item.color,
                    color: '#fff',
                    fontSize: '1.65rem',
                    fontWeight: 900,
                    fontFamily: 'var(--font-display)',
                    cursor: 'pointer',
                    boxShadow: '0 4px 0 rgba(0,0,0,0.18)',
                    transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                    transition: 'transform 0.15s ease'
                  }}
                >
                  {item.letter}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        target && (
          <>
            {/* CARD CENTRAL DO DESAFIO */}
            <div style={{
              background: '#fff',
              borderRadius: '2rem',
              padding: '1.5rem 1.25rem',
              boxShadow: 'var(--card-shadow)',
              border: `4px solid ${roundWon ? '#10b981' : '#fde68a'}`,
              textAlign: 'center',
              marginBottom: '1.1rem'
            }}>
              {mode === 'adivinhar' ? (
                <>
                  <p style={{ fontSize: '1rem', fontWeight: 800, color: '#475569', marginBottom: '0.85rem' }}>
                    Qual letra começa a palavra abaixo? Ouça e toque na letra certa! 👇
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                    {/* Caixa da Letra Misteriosa / Revelada */}
                    <div
                      onClick={handleSpeakPrompt}
                      style={{
                        width: '122px',
                        height: '122px',
                        borderRadius: '1.75rem',
                        background: roundWon
                          ? target.color
                          : showShadowHint
                          ? `${target.color}22`
                          : 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                        border: `4px ${roundWon ? 'solid' : 'dashed'} ${roundWon ? target.color : '#f59e0b'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '4.8rem',
                        fontWeight: 900,
                        fontFamily: 'var(--font-display)',
                        color: roundWon ? '#fff' : showShadowHint ? `${target.color}55` : '#ea580c',
                        cursor: 'pointer',
                        boxShadow: '0 10px 22px rgba(245, 158, 11, 0.22)',
                        transition: 'all 0.25s ease'
                      }}
                      title="Toque para ouvir a letra"
                    >
                      {roundWon ? target.letter : showShadowHint ? target.letter : '?'}
                    </div>

                    {/* Ilustração + Palavra com lacuna */}
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '4.4rem', lineHeight: 1.05, marginBottom: '0.25rem' }}>
                        {target.emoji}
                      </div>
                      <div style={{
                        fontSize: '1.75rem',
                        fontWeight: 900,
                        letterSpacing: '2px',
                        fontFamily: 'var(--font-display)',
                        color: '#0f172a'
                      }}>
                        <span style={{ color: roundWon ? '#10b981' : '#ea580c' }}>
                          {maskedWord[0]}
                        </span>
                        {maskedWord.slice(1).toUpperCase()}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p style={{ fontSize: '1rem', fontWeight: 800, color: '#475569', marginBottom: '0.85rem' }}>
                    Olhe a letra gigante! Qual desenho começa com essa letra? 👇
                  </p>

                  <div
                    onClick={handleSpeakPrompt}
                    style={{
                      width: '132px',
                      height: '132px',
                      borderRadius: '2rem',
                      background: target.color,
                      color: '#fff',
                      margin: '0 auto 0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '5.5rem',
                      fontWeight: 900,
                      fontFamily: 'var(--font-display)',
                      boxShadow: `0 12px 24px ${target.color}55`,
                      cursor: 'pointer',
                      border: '5px solid #fff'
                    }}
                  >
                    {target.letter}
                  </div>
                </>
              )}

              {/* Botões de Ouvir e Dica */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  onClick={handleSpeakPrompt}
                  className="kid-btn"
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    color: '#fff',
                    padding: '0.5rem 1.15rem',
                    fontSize: '0.9rem'
                  }}
                >
                  <Volume2 size={18} />
                  <span>Ouvir Letra</span>
                </button>

                {mode === 'adivinhar' && !roundWon && !showShadowHint && (
                  <button
                    onClick={() => {
                      soundService.playSparkle();
                      setShowShadowHint(true);
                    }}
                    className="kid-btn"
                    style={{
                      background: 'linear-gradient(135deg, #fef08a 0%, #f59e0b 100%)',
                      color: '#78350f',
                      padding: '0.5rem 1rem',
                      fontSize: '0.9rem'
                    }}
                  >
                    <Sparkles size={16} />
                    <span>Espiar Sombra</span>
                  </button>
                )}
              </div>

              {/* Botão Próxima Rodada */}
              {roundWon && (
                <div style={{ marginTop: '1rem' }}>
                  <p style={{ fontSize: '1.15rem', fontWeight: 900, color: '#059669', marginBottom: '0.55rem' }}>
                    🎉 Isso mesmo! {target.letter} de {target.word}!
                  </p>
                  <button
                    onClick={handleNextRound}
                    className="kid-btn"
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: '#fff',
                      fontSize: '1.05rem',
                      padding: '0.7rem 1.85rem'
                    }}
                  >
                    <span>{round >= deck.length ? 'Ver Troféu 🏆' : 'Próxima Letra ➡️'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* OPÇÕES GRANDES DE RESPOSTA */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '0.9rem'
            }}>
              {options.map((opt) => {
                const isWrong = wrongIds.has(opt.letter);
                const isWinner = roundWon && opt.letter === target.letter;

                return (
                  <button
                    key={opt.letter}
                    disabled={isWrong || roundWon}
                    onClick={() => handleOptionClick(opt)}
                    style={{
                      background: isWinner
                        ? '#10b981'
                        : isWrong
                        ? '#f1f5f9'
                        : mode === 'adivinhar'
                        ? opt.color
                        : '#fff',
                      color: isWinner
                        ? '#fff'
                        : isWrong
                        ? '#94a3b8'
                        : mode === 'adivinhar'
                        ? '#fff'
                        : '#0f172a',
                      border: isWinner
                        ? '4px solid #047857'
                        : mode === 'figura'
                        ? `4px solid ${isWrong ? '#e2e8f0' : opt.color}`
                        : '4px solid rgba(255,255,255,0.65)',
                      borderRadius: '1.75rem',
                      padding: mode === 'adivinhar' ? '1.35rem 1rem' : '1.1rem 0.75rem',
                      cursor: isWrong || roundWon ? 'default' : 'pointer',
                      opacity: isWrong ? 0.42 : 1,
                      boxShadow: isWrong ? 'none' : '0 8px 0 rgba(0,0,0,0.14)',
                      transform: isWinner ? 'scale(1.03)' : 'scale(1)',
                      transition: 'all 0.18s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    {mode === 'adivinhar' ? (
                      <span style={{
                        fontSize: '3.4rem',
                        fontWeight: 900,
                        lineHeight: 1,
                        fontFamily: 'var(--font-display)'
                      }}>
                        {opt.letter}
                      </span>
                    ) : (
                      <>
                        <span style={{ fontSize: '3.2rem', lineHeight: 1.05 }}>{opt.emoji}</span>
                        <span style={{
                          fontSize: '1.15rem',
                          fontWeight: 800,
                          fontFamily: 'var(--font-display)'
                        }}>
                          {opt.word}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )
      )}
    </div>
  );
}
