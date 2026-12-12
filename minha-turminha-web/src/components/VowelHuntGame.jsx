import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Trophy, Volume2, Sparkles } from 'lucide-react';
import { VOWEL_WORDS } from '../data/literacyData';
import { soundService } from '../services/soundService';

const VOWELS = [
  { letter: 'A', color: '#ef4444' },
  { letter: 'E', color: '#f59e0b' },
  { letter: 'I', color: '#10b981' },
  { letter: 'O', color: '#3b82f6' },
  { letter: 'U', color: '#8b5cf6' }
];

const VOWEL_SET = new Set(['A', 'E', 'I', 'O', 'U']);
const TOTAL_ROUNDS = 6;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function VowelHuntGame({ currentChild, onBack }) {
  const [level, setLevel] = useState('facil');
  const [deck, setDeck] = useState([]);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [filledIndices, setFilledIndices] = useState(new Set());
  const [activeSlotIdx, setActiveSlotIdx] = useState(null);
  const [shakeVowel, setShakeVowel] = useState(null);
  const [roundWon, setRoundWon] = useState(false);
  const [hadError, setHadError] = useState(false);

  const pool = useMemo(
    () => VOWEL_WORDS.filter((w) => w.level === level),
    [level]
  );

  useEffect(() => {
    return () => soundService.stopSpeaking();
  }, []);

  useEffect(() => {
    startNewGame(pool);
  }, [pool]);

  const currentItem = deck[round - 1] || null;

  const startNewGame = (wordPool) => {
    const chosen = shuffle(wordPool).slice(0, Math.min(TOTAL_ROUNDS, wordPool.length));
    setDeck(chosen);
    setRound(1);
    setScore(0);
    setIsFinished(false);
    initWord(chosen[0]);
  };

  const initWord = (item) => {
    if (!item) return;
    const firstVowelIdx = item.word.split('').findIndex((ch) => VOWEL_SET.has(ch));
    setFilledIndices(new Set());
    setActiveSlotIdx(firstVowelIdx >= 0 ? firstVowelIdx : null);
    setRoundWon(false);
    setHadError(false);
    setShakeVowel(null);
    setTimeout(() => {
      soundService.speak(`Complete as vogais da palavra ${item.display}!`);
    }, 220);
  };

  const handleVowelTap = (vowel) => {
    if (roundWon || !currentItem || activeSlotIdx === null) return;

    const expected = currentItem.word[activeSlotIdx];
    if (vowel === expected) {
      soundService.playSuccess();
      const nextFilled = new Set(filledIndices);
      nextFilled.add(activeSlotIdx);
      setFilledIndices(nextFilled);

      // Encontra próxima vogal vazia
      const nextEmpty = currentItem.word
        .split('')
        .findIndex((ch, idx) => VOWEL_SET.has(ch) && !nextFilled.has(idx));

      if (nextEmpty === -1) {
        setActiveSlotIdx(null);
        setRoundWon(true);
        if (!hadError) setScore((s) => s + 1);
        soundService.playFanfare();
        soundService.speak(`Muito bem! ${currentItem.display}!`, 0.92);
        confetti({
          particleCount: 60,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']
        });
      } else {
        setActiveSlotIdx(nextEmpty);
        soundService.speak(`Vogal ${vowel}!`, 1.0);
      }
    } else {
      soundService.playBoop();
      soundService.speak(`Essa é a vogal ${vowel}. Tente outra!`, 0.98);
      setHadError(true);
      setShakeVowel(vowel);
      setTimeout(() => setShakeVowel(null), 400);
    }
  };

  const handleHint = () => {
    if (roundWon || !currentItem || activeSlotIdx === null) return;
    soundService.playSparkle();
    handleVowelTap(currentItem.word[activeSlotIdx]);
  };

  const handleNext = () => {
    soundService.playPop();
    if (round >= deck.length) {
      setIsFinished(true);
      soundService.playFanfare();
      soundService.speak(`Parabéns ${currentChild?.nome || 'amiguinho'}! Você dominou as vogais!`);
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
    } else {
      const nextRound = round + 1;
      setRound(nextRound);
      initWord(deck[nextRound - 1]);
    }
  };

  if (isFinished) {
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
          width: '90px',
          height: '90px',
          background: 'linear-gradient(135deg, #34d399 0%, #059669 100%)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem'
        }}>
          <Trophy size={46} color="#fff" />
        </div>
        <h2 style={{ fontSize: '2rem', color: '#059669', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
          Mestre das Vogais! 🌈
        </h2>
        <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '1.5rem' }}>
          Você completou todas as palavrinhas! Perfeitas de primeira: <strong>{score} de {deck.length}</strong>!
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => startNewGame(pool)}
            className="kid-btn"
            style={{ background: '#10b981', color: '#fff', padding: '0.75rem 1.75rem', fontSize: '1rem' }}
          >
            <RotateCcw size={18} />
            <span>Jogar Novamente</span>
          </button>
          <button
            onClick={() => {
              soundService.stopSpeaking();
              onBack();
            }}
            className="kid-btn"
            style={{ background: '#f1f5f9', color: '#475569', padding: '0.75rem 1.5rem', fontSize: '1rem' }}
          >
            <ArrowLeft size={18} />
            <span>Outros Jogos</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '1rem' }}>
      {/* Topo */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#fff',
        padding: '0.75rem 1.15rem',
        borderRadius: '1.5rem',
        marginBottom: '0.85rem',
        boxShadow: 'var(--card-shadow)',
        border: '3px solid #a7f3d0',
        gap: '0.5rem'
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

        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#059669', fontSize: '1rem' }}>
          🌈 CAÇA ÀS VOGAIS ({round}/{deck.length || 1})
        </span>

        <button
          onClick={handleHint}
          disabled={roundWon}
          className="kid-btn"
          style={{
            background: 'linear-gradient(135deg, #fef08a 0%, #f59e0b 100%)',
            color: '#78350f',
            padding: '0.45rem 0.85rem',
            fontSize: '0.88rem'
          }}
        >
          <Sparkles size={16} />
          <span>Dica</span>
        </button>
      </div>

      {/* Nível */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        {[
          { id: 'facil', label: '🌱 Palavras Curtas' },
          { id: 'desafio', label: '🚀 Palavras Maiores' }
        ].map((lvl) => (
          <button
            key={lvl.id}
            onClick={() => {
              soundService.playPop();
              setLevel(lvl.id);
            }}
            style={{
              background: level === lvl.id ? '#10b981' : '#fff',
              color: level === lvl.id ? '#fff' : '#475569',
              border: level === lvl.id ? '2px solid #059669' : '2px solid #e2e8f0',
              borderRadius: '9999px',
              padding: '0.4rem 1rem',
              fontWeight: 800,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {lvl.label}
          </button>
        ))}
      </div>

      {currentItem && (
        <>
          {/* Card Principal */}
          <div style={{
            background: '#fff',
            borderRadius: '2rem',
            padding: '1.5rem 1rem',
            boxShadow: 'var(--card-shadow)',
            border: `4px solid ${roundWon ? '#10b981' : '#fde68a'}`,
            textAlign: 'center',
            marginBottom: '1.1rem'
          }}>
            <div style={{ fontSize: '5rem', lineHeight: 1.05, marginBottom: '0.6rem' }}>
              {currentItem.emoji}
            </div>

            <button
              onClick={() => {
                soundService.playPop();
                soundService.speak(currentItem.display);
              }}
              className="kid-btn"
              style={{
                background: '#3b82f6',
                color: '#fff',
                padding: '0.45rem 1.1rem',
                fontSize: '0.88rem',
                marginBottom: '1.15rem'
              }}
            >
              <Volume2 size={16} />
              <span>Ouvir Palavra</span>
            </button>

            {/* Letras da Palavra */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.45rem',
              flexWrap: 'wrap',
              marginBottom: '0.75rem'
            }}>
              {currentItem.word.split('').map((ch, idx) => {
                const isVowel = VOWEL_SET.has(ch);
                const isFilled = !isVowel || filledIndices.has(idx) || roundWon;
                const isActive = idx === activeSlotIdx;
                const vowelInfo = VOWELS.find((v) => v.letter === ch);

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      if (isVowel && !isFilled) {
                        soundService.playPop();
                        setActiveSlotIdx(idx);
                      }
                    }}
                    style={{
                      width: '50px',
                      height: '58px',
                      borderRadius: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2rem',
                      fontWeight: 900,
                      fontFamily: 'var(--font-display)',
                      background: isVowel
                        ? isFilled
                          ? vowelInfo?.color || '#10b981'
                          : isActive
                          ? '#fef3c7'
                          : '#f8fafc'
                        : '#f1f5f9',
                      color: isVowel
                        ? isFilled
                          ? '#fff'
                          : '#ea580c'
                        : '#1e293b',
                      border: isActive
                        ? '4px solid #f59e0b'
                        : isVowel && !isFilled
                        ? '3px dashed #cbd5e1'
                        : '3px solid transparent',
                      transform: isActive ? 'scale(1.1)' : 'scale(1)',
                      transition: 'all 0.2s ease',
                      cursor: isVowel && !isFilled ? 'pointer' : 'default',
                      boxShadow: isFilled && isVowel ? '0 4px 10px rgba(0,0,0,0.14)' : 'none'
                    }}
                  >
                    {isFilled ? ch : '?'}
                  </div>
                );
              })}
            </div>

            {roundWon ? (
              <div style={{ marginTop: '0.75rem' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#059669', marginBottom: '0.2rem' }}>
                  ✨ {currentItem.syllables} = {currentItem.display}! ✨
                </div>
                <button
                  onClick={handleNext}
                  className="kid-btn"
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#fff',
                    fontSize: '1rem',
                    padding: '0.7rem 1.75rem',
                    marginTop: '0.5rem'
                  }}
                >
                  <span>{round >= deck.length ? 'Ver Troféu 🏆' : 'Próxima Palavra ➡️'}</span>
                </button>
              </div>
            ) : (
              <p style={{ fontSize: '0.92rem', color: '#64748b', fontWeight: 700 }}>
                Toque na vogal correta para preencher o quadradinho destacado! 👇
              </p>
            )}
          </div>

          {/* Teclado das 5 Vogais Arco-Íris */}
          <div style={{
            background: '#fff',
            borderRadius: '2rem',
            padding: '1.15rem 0.75rem',
            boxShadow: 'var(--card-shadow)',
            border: '3px solid #e2e8f0'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '0.6rem',
              maxWidth: '500px',
              margin: '0 auto'
            }}>
              {VOWELS.map((v) => (
                <button
                  key={v.letter}
                  disabled={roundWon}
                  onClick={() => handleVowelTap(v.letter)}
                  style={{
                    height: '72px',
                    borderRadius: '1.25rem',
                    border: 'none',
                    background: v.color,
                    color: '#fff',
                    fontSize: '2.2rem',
                    fontWeight: 900,
                    fontFamily: 'var(--font-display)',
                    boxShadow: '0 6px 0 rgba(0,0,0,0.18)',
                    cursor: roundWon ? 'default' : 'pointer',
                    opacity: roundWon ? 0.5 : 1,
                    transform: shakeVowel === v.letter ? 'translateX(-5px) scale(0.94)' : 'scale(1)',
                    transition: 'transform 0.15s ease'
                  }}
                >
                  {v.letter}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
