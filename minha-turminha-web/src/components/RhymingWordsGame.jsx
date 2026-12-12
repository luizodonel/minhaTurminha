import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { RHYME_CHALLENGES } from '../data/literacyData';
import { soundService } from '../services/soundService';

const TOTAL_ROUNDS = 7;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function RhymingWordsGame({ currentChild, onBack }) {
  const [deck, setDeck] = useState([]);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [options, setOptions] = useState([]);
  const [wrongWords, setWrongWords] = useState(new Set());
  const [roundWon, setRoundWon] = useState(false);

  useEffect(() => {
    startNewGame();
    return () => soundService.stopSpeaking();
  }, []);

  const currentChallenge = deck[round - 1] || null;

  const startNewGame = () => {
    const selected = shuffle(RHYME_CHALLENGES).slice(0, Math.min(TOTAL_ROUNDS, RHYME_CHALLENGES.length));
    setDeck(selected);
    setRound(1);
    setScore(0);
    setIsFinished(false);
    setupRound(selected[0]);
  };

  const setupRound = (challenge) => {
    if (!challenge) return;
    const opts = shuffle([
      { ...challenge.match, isCorrect: true },
      ...challenge.distractors.map((d) => ({ ...d, isCorrect: false }))
    ]);
    setOptions(opts);
    setWrongWords(new Set());
    setRoundWon(false);
    setTimeout(() => {
      soundService.speak(`O que rima com ${challenge.target.word}?`, 0.9);
    }, 220);
  };

  const handleSelectOption = (opt) => {
    if (roundWon || !currentChallenge) return;

    if (opt.isCorrect) {
      setRoundWon(true);
      if (wrongWords.size === 0) setScore((s) => s + 1);
      soundService.playSuccess();
      soundService.speak(
        `Muito bem! ${currentChallenge.target.word} rima com ${opt.word}!`,
        0.92
      );
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#ec4899', '#8b5cf6', '#f59e0b', '#10b981']
      });
    } else {
      soundService.playBoop();
      soundService.speak(`${opt.word} não rima com ${currentChallenge.target.word}. Tente outra!`, 0.95);
      setWrongWords((prev) => new Set(prev).add(opt.word));
    }
  };

  const handleNext = () => {
    soundService.playPop();
    if (round >= deck.length) {
      setIsFinished(true);
      soundService.playFanfare();
      soundService.speak(`Parabéns ${currentChild?.nome || 'poeta'}! Você é craque nas rimas!`);
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
    } else {
      const nextR = round + 1;
      setRound(nextR);
      setupRound(deck[nextR - 1]);
    }
  };

  const renderHighlightedWord = (word, ending, highlight) => {
    if (!highlight || !ending || !word.endsWith(ending)) return word;
    const prefix = word.slice(0, word.length - ending.length);
    return (
      <>
        {prefix}
        <span style={{ color: '#ec4899', textDecoration: 'underline' }}>{ending}</span>
      </>
    );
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
        border: '4px solid #fbcfe8'
      }}>
        <div style={{
          width: '90px',
          height: '90px',
          background: 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem'
        }}>
          <Trophy size={46} color="#fff" />
        </div>
        <h2 style={{ fontSize: '2rem', color: '#db2777', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
          Poeta das Rimas! 🎵✨
        </h2>
        <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '1.5rem' }}>
          Seu ouvido está super afiado para os sons das palavras! Acertos de primeira: <strong>{score} de {deck.length}</strong>!
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={startNewGame}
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
        marginBottom: '1rem',
        boxShadow: 'var(--card-shadow)',
        border: '3px solid #fbcfe8'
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

        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#db2777', fontSize: '1rem' }}>
          🎵 RIMAS ({round}/{deck.length || 1})
        </span>

        <button
          onClick={() => {
            if (!currentChallenge) return;
            soundService.playPop();
            soundService.speak(`O que rima com ${currentChallenge.target.word}?`);
          }}
          className="kid-btn"
          style={{ background: '#ec4899', color: '#fff', padding: '0.45rem 0.85rem', fontSize: '0.88rem' }}
        >
          <Volume2 size={16} />
          <span>Ouvir</span>
        </button>
      </div>

      {currentChallenge && (
        <>
          {/* Palavra Alvo */}
          <div style={{
            background: '#fff',
            borderRadius: '2rem',
            padding: '1.5rem 1rem',
            boxShadow: 'var(--card-shadow)',
            border: `4px solid ${roundWon ? '#10b981' : '#fbcfe8'}`,
            textAlign: 'center',
            marginBottom: '1.15rem'
          }}>
            <p style={{ fontSize: '1rem', fontWeight: 800, color: '#64748b', marginBottom: '0.75rem' }}>
              Qual palavra termina com o mesmo som? 🎶
            </p>

            <div
              onClick={() => {
                soundService.playPop();
                soundService.speak(currentChallenge.target.word);
              }}
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
                border: '4px solid #f472b6',
                borderRadius: '1.75rem',
                padding: '1rem 2.25rem',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '4.5rem', lineHeight: 1.05 }}>{currentChallenge.target.emoji}</span>
              <span style={{ fontSize: '1.9rem', fontWeight: 900, color: '#0f172a', fontFamily: 'var(--font-display)' }}>
                {renderHighlightedWord(
                  currentChallenge.target.word,
                  currentChallenge.target.ending,
                  roundWon
                )}
              </span>
            </div>

            {roundWon && (
              <div style={{ marginTop: '1rem' }}>
                <p style={{ fontSize: '1.15rem', fontWeight: 900, color: '#059669', marginBottom: '0.55rem' }}>
                  🎉 {currentChallenge.target.word} rima com {currentChallenge.match.word}!
                </p>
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
                  <span>{round >= deck.length ? 'Ver Troféu 🏆' : 'Próxima Rima ➡️'}</span>
                </button>
              </div>
            )}
          </div>

          {/* 3 Cartões de Opção */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '0.85rem'
          }}>
            {options.map((opt) => {
              const isWrong = wrongWords.has(opt.word);
              const isWinner = roundWon && opt.isCorrect;

              return (
                <button
                  key={opt.word}
                  disabled={isWrong || roundWon}
                  onClick={() => handleSelectOption(opt)}
                  style={{
                    background: isWinner ? '#ecfdf5' : isWrong ? '#f1f5f9' : '#fff',
                    border: isWinner
                      ? '4px solid #10b981'
                      : isWrong
                      ? '3px solid #e2e8f0'
                      : '4px solid #f9a8d4',
                    borderRadius: '1.75rem',
                    padding: '1.25rem 0.75rem',
                    cursor: isWrong || roundWon ? 'default' : 'pointer',
                    opacity: isWrong ? 0.4 : 1,
                    boxShadow: isWrong ? 'none' : '0 8px 0 rgba(219, 39, 119, 0.14)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.35rem',
                    transition: 'all 0.18s ease'
                  }}
                >
                  <span style={{ fontSize: '3.4rem', lineHeight: 1.05 }}>{opt.emoji}</span>
                  <span style={{
                    fontSize: '1.25rem',
                    fontWeight: 900,
                    color: isWrong ? '#94a3b8' : '#0f172a',
                    fontFamily: 'var(--font-display)'
                  }}>
                    {renderHighlightedWord(opt.word, opt.ending, isWinner)}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
