import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { ALPHABET_DATA } from '../data/literacyData';
import { soundService } from '../services/soundService';

const TOTAL_ROUNDS = 7;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function AlphabetTrainGame({ currentChild, onBack }) {
  const [difficulty, setDifficulty] = useState('facil'); // 'facil' (1 vagão) | 'desafio' (2 vagões)
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [wagons, setWagons] = useState([]); // 5 letras sequenciais
  const [missingPositions, setMissingPositions] = useState([]); // índices no array wagons
  const [filledMap, setFilledMap] = useState({}); // { posIndex: letter }
  const [options, setOptions] = useState([]);
  const [roundWon, setRoundWon] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [wrongLetter, setWrongLetter] = useState(null);

  useEffect(() => {
    return () => soundService.stopSpeaking();
  }, []);

  useEffect(() => {
    startNewGame(difficulty);
  }, [difficulty]);

  const startNewGame = (diff) => {
    setRound(1);
    setScore(0);
    setIsFinished(false);
    buildRound(diff);
  };

  const buildRound = (diff) => {
    const startIdx = Math.floor(Math.random() * (ALPHABET_DATA.length - 5));
    const seq = ALPHABET_DATA.slice(startIdx, startIdx + 5);

    let missing = [];
    if (diff === 'facil') {
      const pos = Math.floor(Math.random() * 3) + 1; // índice 1, 2 ou 3
      missing = [pos];
    } else {
      missing = [1, 3]; // 2 vagões faltando
    }

    const neededLetters = missing.map((p) => seq[p].letter);
    const seqLetters = new Set(seq.map((s) => s.letter));
    const distractors = shuffle(ALPHABET_DATA.filter((a) => !seqLetters.has(a.letter)))
      .slice(0, diff === 'facil' ? 3 : 3)
      .map((a) => a.letter);

    const opts = shuffle([...neededLetters, ...distractors]);

    setWagons(seq);
    setMissingPositions(missing);
    setFilledMap({});
    setOptions(opts);
    setRoundWon(false);
    setHadError(false);
    setWrongLetter(null);

    setTimeout(() => {
      const spoken = seq
        .map((item, idx) => (missing.includes(idx) ? 'qual letra?' : item.letter))
        .join(', ');
      soundService.speak(`Complete o trem do alfabeto! ${spoken}`, 0.88);
    }, 220);
  };

  const nextTargetPos = missingPositions.find((p) => !filledMap[p]);

  const handlePickLetter = (letter) => {
    if (roundWon || nextTargetPos === undefined) return;

    const expected = wagons[nextTargetPos]?.letter;
    if (letter === expected) {
      soundService.playSuccess();
      const nextFilled = { ...filledMap, [nextTargetPos]: letter };
      setFilledMap(nextFilled);
      setWrongLetter(null);

      const allDone = missingPositions.every((p) => nextFilled[p]);
      if (allDone) {
        setRoundWon(true);
        if (!hadError) setScore((s) => s + 1);
        soundService.playFanfare();
        const fullSeq = wagons.map((w) => w.letter).join(', ');
        soundService.speak(`Piuí! Muito bem! ${fullSeq}!`, 0.92);
        confetti({
          particleCount: 65,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6']
        });
      } else {
        soundService.speak(`Letra ${letter}! Agora qual é o próximo vagão?`, 0.95);
      }
    } else {
      soundService.playBoop();
      soundService.speak(`Essa é a letra ${letter}. Tente outra!`, 0.95);
      setHadError(true);
      setWrongLetter(letter);
      setTimeout(() => setWrongLetter(null), 450);
    }
  };

  const handleNextRound = () => {
    soundService.playPop();
    if (round >= TOTAL_ROUNDS) {
      setIsFinished(true);
      soundService.playFanfare();
      soundService.speak(`Parabéns ${currentChild?.nome || 'maquinista'}! O trem do alfabeto chegou!`);
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
    } else {
      setRound((r) => r + 1);
      buildRound(difficulty);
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
        border: '4px solid #bae6fd'
      }}>
        <div style={{
          width: '90px',
          height: '90px',
          background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem'
        }}>
          <Trophy size={46} color="#fff" />
        </div>
        <h2 style={{ fontSize: '2rem', color: '#0284c7', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
          Piuí! Maquinista do ABC! 🚂
        </h2>
        <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '1.5rem' }}>
          Você colocou todos os vagões na ordem certa! Perfeitos de primeira: <strong>{score} de {TOTAL_ROUNDS}</strong>!
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => startNewGame(difficulty)}
            className="kid-btn"
            style={{ background: '#10b981', color: '#fff', padding: '0.75rem 1.75rem', fontSize: '1rem' }}
          >
            <RotateCcw size={18} />
            <span>Nova Viagem</span>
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
        border: '3px solid #bae6fd'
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

        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#0284c7', fontSize: '1rem' }}>
          🚂 TREM DO ABC ({round}/{TOTAL_ROUNDS})
        </span>

        <button
          onClick={() => {
            soundService.playPop();
            const spoken = wagons
              .map((item, idx) => (missingPositions.includes(idx) && !filledMap[idx] ? 'qual letra?' : item.letter))
              .join(', ');
            soundService.speak(spoken, 0.85);
          }}
          className="kid-btn"
          style={{ background: '#3b82f6', color: '#fff', padding: '0.45rem 0.85rem', fontSize: '0.88rem' }}
        >
          <Volume2 size={16} />
          <span>Ouvir</span>
        </button>
      </div>

      {/* Dificuldade */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        {[
          { id: 'facil', label: '🌱 1 Vagão Faltando' },
          { id: 'desafio', label: '🚀 2 Vagões Faltando' }
        ].map((d) => (
          <button
            key={d.id}
            onClick={() => {
              soundService.playPop();
              setDifficulty(d.id);
            }}
            style={{
              background: difficulty === d.id ? '#0284c7' : '#fff',
              color: difficulty === d.id ? '#fff' : '#475569',
              border: difficulty === d.id ? '2px solid #0369a1' : '2px solid #e2e8f0',
              borderRadius: '9999px',
              padding: '0.4rem 1rem',
              fontWeight: 800,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Card do Trem */}
      <div style={{
        background: 'linear-gradient(180deg, #e0f2fe 0%, #f0f9ff 65%, #dcfce7 65%, #bbf7d0 100%)',
        borderRadius: '2rem',
        padding: '1.75rem 1rem 1.5rem',
        boxShadow: 'var(--card-shadow)',
        border: `4px solid ${roundWon ? '#10b981' : '#7dd3fc'}`,
        textAlign: 'center',
        marginBottom: '1.15rem'
      }}>
        <p style={{ fontSize: '1rem', fontWeight: 800, color: '#0369a1', marginBottom: '1.1rem' }}>
          Qual letra vem na ordem certa do alfabeto? 🚂💨
        </p>

        {/* Locomotiva + Vagões */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.45rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem'
        }}>
          <div style={{ fontSize: '2.8rem', lineHeight: 1, marginRight: '0.2rem' }}>🚂</div>

          {wagons.map((item, idx) => {
            const isMissing = missingPositions.includes(idx);
            const isFilled = !isMissing || Boolean(filledMap[idx]);
            const isActive = idx === nextTargetPos && !roundWon;

            return (
              <div key={item.letter} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '62px',
                  height: '66px',
                  borderRadius: '1rem',
                  background: isFilled ? item.color : isActive ? '#fef3c7' : '#fff',
                  color: isFilled ? '#fff' : '#ea580c',
                  border: isActive
                    ? '4px solid #f59e0b'
                    : isFilled
                    ? '3px solid #fff'
                    : '3px dashed #94a3b8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.1rem',
                  fontWeight: 900,
                  fontFamily: 'var(--font-display)',
                  boxShadow: '0 6px 12px rgba(0,0,0,0.14)',
                  transform: isActive ? 'scale(1.1)' : 'scale(1)',
                  transition: 'all 0.2s ease'
                }}>
                  {isFilled ? item.letter : '?'}
                </div>
                {/* Rodinhas do vagão */}
                <div style={{ display: 'flex', gap: '16px', marginTop: '-5px' }}>
                  <span style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#334155', border: '2px solid #cbd5e1', display: 'inline-block' }} />
                  <span style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#334155', border: '2px solid #cbd5e1', display: 'inline-block' }} />
                </div>
              </div>
            );
          })}
        </div>

        {roundWon && (
          <div style={{ marginTop: '0.85rem' }}>
            <p style={{ fontSize: '1.15rem', fontWeight: 900, color: '#059669', marginBottom: '0.5rem' }}>
              🎉 Piuí! Sequência perfeita: {wagons.map((w) => w.letter).join(' → ')}!
            </p>
            <button
              onClick={handleNextRound}
              className="kid-btn"
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#fff',
                fontSize: '1rem',
                padding: '0.7rem 1.75rem'
              }}
            >
              <span>{round >= TOTAL_ROUNDS ? 'Ver Troféu 🏆' : 'Próximo Trem ➡️'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Opções de Letras */}
      <div style={{
        background: '#fff',
        borderRadius: '2rem',
        padding: '1.15rem',
        boxShadow: 'var(--card-shadow)',
        border: '3px solid #e2e8f0'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(78px, 1fr))',
          gap: '0.75rem',
          maxWidth: '480px',
          margin: '0 auto'
        }}>
          {options.map((letter) => {
            const info = ALPHABET_DATA.find((a) => a.letter === letter);
            const alreadyUsed = Object.values(filledMap).includes(letter);

            return (
              <button
                key={letter}
                disabled={alreadyUsed || roundWon}
                onClick={() => handlePickLetter(letter)}
                style={{
                  height: '74px',
                  borderRadius: '1.25rem',
                  border: 'none',
                  background: alreadyUsed ? '#e2e8f0' : info?.color || '#3b82f6',
                  color: alreadyUsed ? '#94a3b8' : '#fff',
                  fontSize: '2.3rem',
                  fontWeight: 900,
                  fontFamily: 'var(--font-display)',
                  boxShadow: alreadyUsed ? 'none' : '0 6px 0 rgba(0,0,0,0.18)',
                  cursor: alreadyUsed || roundWon ? 'default' : 'pointer',
                  opacity: alreadyUsed ? 0.35 : 1,
                  transform: wrongLetter === letter ? 'scale(0.92)' : 'scale(1)',
                  transition: 'all 0.15s ease'
                }}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
