import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Trophy, Volume2, Sparkles } from 'lucide-react';
import { SYLLABLE_WORDS } from '../data/literacyData';
import { soundService } from '../services/soundService';

const TILE_COLORS = ['#ea580c', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899'];
const TOTAL_ROUNDS = 6;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function SyllableBuilderGame({ currentChild, onBack }) {
  const [level, setLevel] = useState('facil');
  const [deck, setDeck] = useState([]);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [tiles, setTiles] = useState([]); // { id, text, color, used }
  const [placedIds, setPlacedIds] = useState([]);
  const [roundWon, setRoundWon] = useState(false);
  const [wrongFeedback, setWrongFeedback] = useState(false);
  const [hadError, setHadError] = useState(false);

  const pool = useMemo(
    () => SYLLABLE_WORDS.filter((w) => w.level === level),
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
    initRound(chosen[0]);
  };

  const initRound = (item) => {
    if (!item) return;
    const allSyllables = [...item.syllables, ...item.distractors];
    const tileList = shuffle(
      allSyllables.map((text, idx) => ({
        id: `${item.word}-${idx}-${text}`,
        text,
        color: TILE_COLORS[idx % TILE_COLORS.length]
      }))
    );
    setTiles(tileList);
    setPlacedIds([]);
    setRoundWon(false);
    setWrongFeedback(false);
    setHadError(false);

    setTimeout(() => {
      soundService.speak(`Monte as sílabas da palavra ${item.word}!`);
    }, 220);
  };

  const handleTileTap = (tile) => {
    if (roundWon || !currentItem) return;
    if (placedIds.includes(tile.id)) return;
    if (placedIds.length >= currentItem.syllables.length) return;

    const nextIndex = placedIds.length;
    const expectedSyllable = currentItem.syllables[nextIndex];

    if (tile.text === expectedSyllable) {
      soundService.playSuccess();
      soundService.speak(tile.text.toLowerCase(), 0.95);
      const nextPlaced = [...placedIds, tile.id];
      setPlacedIds(nextPlaced);
      setWrongFeedback(false);

      if (nextPlaced.length === currentItem.syllables.length) {
        setRoundWon(true);
        if (!hadError) setScore((s) => s + 1);
        setTimeout(() => {
          soundService.playFanfare();
          soundService.speak(`Parabéns! ${currentItem.word}!`, 0.9);
          confetti({
            particleCount: 65,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#ea580c', '#10b981', '#f59e0b', '#8b5cf6', '#3b82f6']
          });
        }, 280);
      }
    } else {
      soundService.playBoop();
      soundService.speak(`Essa sílaba é ${tile.text.toLowerCase()}. Qual vem agora?`, 0.95);
      setHadError(true);
      setWrongFeedback(true);
      setTimeout(() => setWrongFeedback(false), 600);
    }
  };

  const handleHint = () => {
    if (roundWon || !currentItem) return;
    const nextIndex = placedIds.length;
    const needed = currentItem.syllables[nextIndex];
    const matchTile = tiles.find((t) => t.text === needed && !placedIds.includes(t.id));
    if (matchTile) {
      soundService.playSparkle();
      handleTileTap(matchTile);
    }
  };

  const handleNext = () => {
    soundService.playPop();
    if (round >= deck.length) {
      setIsFinished(true);
      soundService.playFanfare();
      soundService.speak(`Incrível ${currentChild?.nome || 'amiguinho'}! Você é um construtor de palavras!`);
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
    } else {
      const nextR = round + 1;
      setRound(nextR);
      initRound(deck[nextR - 1]);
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
        border: '4px solid #fed7aa'
      }}>
        <div style={{
          width: '90px',
          height: '90px',
          background: 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem'
        }}>
          <Trophy size={46} color="#fff" />
        </div>
        <h2 style={{ fontSize: '2rem', color: '#ea580c', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
          Fábrica Concluída! 🏭✨
        </h2>
        <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '1.5rem' }}>
          Você montou todas as sílabas direitinho! Perfeitas de primeira: <strong>{score} de {deck.length}</strong>!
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
        border: '3px solid #fed7aa',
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

        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#ea580c', fontSize: '1rem' }}>
          🧱 SÍLABAS ({round}/{deck.length || 1})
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
          { id: 'facil', label: '🌱 2 Sílabas' },
          { id: 'desafio', label: '🚀 3 Sílabas' }
        ].map((lvl) => (
          <button
            key={lvl.id}
            onClick={() => {
              soundService.playPop();
              setLevel(lvl.id);
            }}
            style={{
              background: level === lvl.id ? '#ea580c' : '#fff',
              color: level === lvl.id ? '#fff' : '#475569',
              border: level === lvl.id ? '2px solid #c2410c' : '2px solid #e2e8f0',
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
          <div style={{
            background: '#fff',
            borderRadius: '2rem',
            padding: '1.5rem 1rem',
            boxShadow: 'var(--card-shadow)',
            border: `4px solid ${roundWon ? '#10b981' : wrongFeedback ? '#f97316' : '#fed7aa'}`,
            textAlign: 'center',
            marginBottom: '1.1rem'
          }}>
            <div style={{ fontSize: '4.8rem', lineHeight: 1.05, marginBottom: '0.5rem' }}>
              {currentItem.emoji}
            </div>

            <button
              onClick={() => {
                soundService.playPop();
                soundService.speak(currentItem.word);
              }}
              className="kid-btn"
              style={{
                background: '#3b82f6',
                color: '#fff',
                padding: '0.45rem 1.15rem',
                fontSize: '0.88rem',
                marginBottom: '1.2rem'
              }}
            >
              <Volume2 size={16} />
              <span>Ouvir Palavra</span>
            </button>

            {/* Esteira / Slots de Sílabas */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.65rem',
              flexWrap: 'wrap',
              marginBottom: '0.8rem'
            }}>
              {currentItem.syllables.map((syl, idx) => {
                const placedId = placedIds[idx];
                const tile = tiles.find((t) => t.id === placedId);
                const isNext = idx === placedIds.length && !roundWon;

                return (
                  <React.Fragment key={idx}>
                    <div style={{
                      minWidth: '82px',
                      height: '66px',
                      padding: '0 0.8rem',
                      borderRadius: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.8rem',
                      fontWeight: 900,
                      fontFamily: 'var(--font-display)',
                      background: tile ? tile.color : isNext ? '#fff7ed' : '#f8fafc',
                      color: tile ? '#fff' : '#ea580c',
                      border: tile
                        ? '3px solid rgba(255,255,255,0.6)'
                        : isNext
                        ? '4px dashed #ea580c'
                        : '3px dashed #cbd5e1',
                      boxShadow: tile ? '0 5px 12px rgba(0,0,0,0.14)' : 'none',
                      transform: isNext ? 'scale(1.06)' : 'scale(1)',
                      transition: 'all 0.2s ease'
                    }}>
                      {tile ? tile.text : `${idx + 1}º`}
                    </div>
                    {idx < currentItem.syllables.length - 1 && (
                      <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#cbd5e1' }}>+</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {roundWon ? (
              <div style={{ marginTop: '0.75rem' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#059669', marginBottom: '0.5rem' }}>
                  🎉 {currentItem.syllables.join(' - ')} = {currentItem.word}!
                </div>
                <button
                  onClick={handleNext}
                  className="kid-btn"
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#fff',
                    fontSize: '1rem',
                    padding: '0.7rem 1.75rem'
                  }}
                >
                  <span>{round >= deck.length ? 'Ver Troféu 🏆' : 'Próxima Palavra ➡️'}</span>
                </button>
              </div>
            ) : (
              <p style={{ fontSize: '0.92rem', color: '#64748b', fontWeight: 700 }}>
                Toque nos blocos de sílabas na ordem certa para formar a palavra! 🧱
              </p>
            )}
          </div>

          {/* Blocos de Sílabas */}
          <div style={{
            background: '#fff',
            borderRadius: '2rem',
            padding: '1.15rem',
            boxShadow: 'var(--card-shadow)',
            border: '3px solid #e2e8f0'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}>
              {tiles.map((tile) => {
                const isUsed = placedIds.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    disabled={isUsed || roundWon}
                    onClick={() => handleTileTap(tile)}
                    style={{
                      minWidth: '88px',
                      height: '66px',
                      padding: '0 1.15rem',
                      borderRadius: '1.25rem',
                      border: 'none',
                      background: isUsed ? '#e2e8f0' : tile.color,
                      color: isUsed ? '#94a3b8' : '#fff',
                      fontSize: '1.75rem',
                      fontWeight: 900,
                      fontFamily: 'var(--font-display)',
                      boxShadow: isUsed ? 'none' : '0 6px 0 rgba(0,0,0,0.18)',
                      cursor: isUsed || roundWon ? 'default' : 'pointer',
                      opacity: isUsed ? 0.38 : 1,
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {tile.text}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
