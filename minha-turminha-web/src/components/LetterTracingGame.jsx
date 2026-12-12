import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Volume2, ChevronLeft, ChevronRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { ALPHABET_DATA } from '../data/literacyData';
import { soundService } from '../services/soundService';

const BRUSH_COLORS = [
  { id: 'rainbow', label: '🌈', value: 'rainbow' },
  { id: 'orange', label: '🧡', value: '#ea580c' },
  { id: 'green', label: '💚', value: '#10b981' },
  { id: 'blue', label: '💙', value: '#3b82f6' },
  { id: 'purple', label: '💜', value: '#8b5cf6' },
  { id: 'pink', label: '🩷', value: '#ec4899' }
];

const CANVAS_SIZE = 320;

export function LetterTracingGame({ onBack }) {
  const [filter, setFilter] = useState('vogais'); // 'vogais' | 'completo'
  const [currentIdx, setCurrentIdx] = useState(0);
  const [brushColor, setBrushColor] = useState('rainbow');
  const [progress, setProgress] = useState(0);
  const [completedLetters, setCompletedLetters] = useState(new Set());
  const [justCompleted, setJustCompleted] = useState(false);

  const canvasRef = useRef(null);
  const maskPointsRef = useRef([]); // pontos amostrados da letra para medir o traçado
  const hitPointsRef = useRef(new Set());
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef(null);
  const hueRef = useRef(0);

  const lettersList = filter === 'vogais'
    ? ALPHABET_DATA.filter((l) => l.isVowel)
    : ALPHABET_DATA;

  const currentItem = lettersList[currentIdx % lettersList.length] || ALPHABET_DATA[0];

  useEffect(() => {
    return () => soundService.stopSpeaking();
  }, []);

  useEffect(() => {
    setCurrentIdx(0);
  }, [filter]);

  useEffect(() => {
    resetCanvas(currentItem);
    soundService.speak(`Desenhe a letra ${currentItem.letter}, de ${currentItem.word}!`, 0.9);
  }, [currentItem.letter]);

  const resetCanvas = (item) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Gera pontos-guia da letra usando um canvas auxiliar
    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_SIZE;
    offscreen.height = CANVAS_SIZE;
    const octx = offscreen.getContext('2d');
    octx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    octx.fillStyle = '#000';
    octx.font = '900 225px Fredoka, Nunito, Arial, sans-serif';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText(item.letter, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 10);

    const imgData = octx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    const points = [];
    const step = 14; // espaçamento generoso para dedinhos infantis
    for (let y = 16; y < CANVAS_SIZE - 16; y += step) {
      for (let x = 16; x < CANVAS_SIZE - 16; x += step) {
        const alpha = imgData[(y * CANVAS_SIZE + x) * 4 + 3];
        if (alpha > 120) {
          points.push({ x, y });
        }
      }
    }

    maskPointsRef.current = points;
    hitPointsRef.current = new Set();
    setProgress(0);
    setJustCompleted(false);
    drawGuideLayer(ctx, item);
  };

  const drawGuideLayer = (ctx, item) => {
    // Linhas de caderno lúdico suaves
    ctx.save();
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    [70, CANVAS_SIZE / 2, CANVAS_SIZE - 70].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(CANVAS_SIZE - 20, y);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Sombra suave da letra
    ctx.font = '900 225px Fredoka, Nunito, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `${item.color}1e`;
    ctx.fillText(item.letter, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 10);

    // Contorno pontilhado guia
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = `${item.color}88`;
    ctx.strokeText(item.letter, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 10);
    ctx.restore();
  };

  const getPointerCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((clientY - rect.top) / rect.height) * CANVAS_SIZE
    };
  };

  const markCoverageAt = (x, y) => {
    const pts = maskPointsRef.current;
    if (!pts.length) return;
    const hitSet = hitPointsRef.current;
    const radiusSq = 28 * 28; // raio amigável para crianças

    let added = false;
    for (let i = 0; i < pts.length; i++) {
      if (hitSet.has(i)) continue;
      const dx = pts[i].x - x;
      const dy = pts[i].y - y;
      if (dx * dx + dy * dy <= radiusSq) {
        hitSet.add(i);
        added = true;
      }
    }

    if (added) {
      const pct = Math.min(100, Math.round((hitSet.size / pts.length) * 100));
      setProgress(pct);
      if (pct >= 72 && !justCompleted) {
        setJustCompleted(true);
        setCompletedLetters((prev) => new Set(prev).add(currentItem.letter));
        soundService.playFanfare();
        soundService.speak(`Uau! Você desenhou a letra ${currentItem.letter} de ${currentItem.word}!`, 0.94);
        confetti({
          particleCount: 75,
          spread: 80,
          origin: { y: 0.55 },
          colors: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']
        });
      }
    }
  };

  const drawStroke = (from, to) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 26;

    if (brushColor === 'rainbow') {
      hueRef.current = (hueRef.current + 6) % 360;
      ctx.strokeStyle = `hsl(${hueRef.current}, 90%, 55%)`;
    } else {
      ctx.strokeStyle = brushColor;
    }

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();

    markCoverageAt(to.x, to.y);
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    isDrawingRef.current = true;
    const pos = getPointerCoords(e);
    lastPosRef.current = pos;
    drawStroke(pos, { x: pos.x + 0.5, y: pos.y + 0.5 });
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const pos = getPointerCoords(e);
    if (lastPosRef.current) {
      drawStroke(lastPosRef.current, pos);
    }
    lastPosRef.current = pos;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPosRef.current = null;
  };

  const handlePrevLetter = () => {
    soundService.playPop();
    setCurrentIdx((prev) => (prev - 1 + lettersList.length) % lettersList.length);
  };

  const handleNextLetter = () => {
    soundService.playPop();
    setCurrentIdx((prev) => (prev + 1) % lettersList.length);
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '1rem' }}>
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
        border: '3px solid #ddd6fe',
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

        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#7c3aed', fontSize: '1rem' }}>
          ✏️ TRAÇADO MÁGICO ({completedLetters.size} feitas)
        </span>

        <button
          onClick={() => {
            soundService.playPop();
            resetCanvas(currentItem);
          }}
          className="kid-btn"
          style={{ background: '#fef3c7', color: '#b45309', padding: '0.45rem 0.85rem', fontSize: '0.88rem' }}
        >
          <RotateCcw size={16} />
          <span>Limpar</span>
        </button>
      </div>

      {/* Filtro Vogais / A-Z */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
        {[
          { id: 'vogais', label: '⭐ Vogais (A-E-I-O-U)' },
          { id: 'completo', label: '🔤 Alfabeto A–Z' }
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => {
              soundService.playPop();
              setFilter(f.id);
            }}
            style={{
              background: filter === f.id ? '#7c3aed' : '#fff',
              color: filter === f.id ? '#fff' : '#475569',
              border: filter === f.id ? '2px solid #6d28d9' : '2px solid #e2e8f0',
              borderRadius: '9999px',
              padding: '0.4rem 1rem',
              fontWeight: 800,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Área Principal do Traçado */}
      <div style={{
        background: '#fff',
        borderRadius: '2rem',
        padding: '1.25rem 1rem',
        boxShadow: 'var(--card-shadow)',
        border: `4px solid ${justCompleted ? '#10b981' : '#ddd6fe'}`,
        textAlign: 'center'
      }}>
        {/* Cabeçalho da Letra Atual */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: '380px',
          margin: '0 auto 0.85rem'
        }}>
          <button
            onClick={handlePrevLetter}
            className="kid-btn"
            style={{ background: '#f1f5f9', color: '#334155', width: '44px', height: '44px', padding: 0 }}
            title="Letra anterior"
          >
            <ChevronLeft size={22} />
          </button>

          <div
            onClick={() => {
              soundService.playPop();
              soundService.speak(`Letra ${currentItem.letter}, de ${currentItem.word}!`);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              cursor: 'pointer',
              background: '#f8fafc',
              padding: '0.45rem 1rem',
              borderRadius: '9999px',
              border: `2px solid ${currentItem.color}`
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>{currentItem.emoji}</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.2rem', color: '#0f172a' }}>
              <span style={{ color: currentItem.color }}>{currentItem.letter}</span> de {currentItem.word}
            </span>
            <Volume2 size={18} color={currentItem.color} />
          </div>

          <button
            onClick={handleNextLetter}
            className="kid-btn"
            style={{ background: '#f1f5f9', color: '#334155', width: '44px', height: '44px', padding: 0 }}
            title="Próxima letra"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Barra de Progresso do Traçado */}
        <div style={{ maxWidth: '320px', margin: '0 auto 0.85rem' }}>
          <div style={{
            height: '12px',
            borderRadius: '9999px',
            background: '#f1f5f9',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${Math.min(100, Math.round((progress / 72) * 100))}%`,
              height: '100%',
              background: justCompleted
                ? '#10b981'
                : 'linear-gradient(90deg, #f59e0b, #ec4899, #8b5cf6)',
              transition: 'width 0.15s ease'
            }} />
          </div>
        </div>

        {/* Quadro Interativo Canvas */}
        <div style={{
          width: '100%',
          maxWidth: '320px',
          aspectRatio: '1',
          margin: '0 auto 1rem',
          borderRadius: '1.75rem',
          border: `4px dashed ${justCompleted ? '#10b981' : currentItem.color}`,
          background: '#fffdf7',
          position: 'relative',
          overflow: 'hidden',
          touchAction: 'none',
          boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.05)'
        }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
          />
        </div>

        {/* Mensagem de Conclusão ou Instrução */}
        {justCompleted ? (
          <div style={{ marginBottom: '0.9rem' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: '#059669',
              fontWeight: 900,
              fontSize: '1.1rem',
              marginBottom: '0.5rem'
            }}>
              <CheckCircle2 size={22} />
              <span>Parabéns! Letra {currentItem.letter} desenhada! ✨</span>
            </div>
            <div>
              <button
                onClick={handleNextLetter}
                className="kid-btn"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#fff',
                  padding: '0.65rem 1.75rem',
                  fontSize: '1rem'
                }}
              >
                <Sparkles size={18} />
                <span>Próxima Letra ➡️</span>
              </button>
            </div>
          </div>
        ) : (
          <p style={{ fontSize: '0.92rem', color: '#64748b', fontWeight: 700, marginBottom: '0.85rem' }}>
            Passe o dedinho sobre o pontilhado para pintar a letra <strong>{currentItem.letter}</strong>! 👆
          </p>
        )}

        {/* Paleta de Pincéis Mágicos */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {BRUSH_COLORS.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                soundService.playPop();
                setBrushColor(b.value);
              }}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: brushColor === b.value ? '4px solid #0f172a' : '2px solid #e2e8f0',
                background: b.value === 'rainbow'
                  ? 'conic-gradient(#ef4444, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ec4899, #ef4444)'
                  : b.value,
                cursor: 'pointer',
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: brushColor === b.value ? 'scale(1.12)' : 'scale(1)',
                transition: 'transform 0.15s ease'
              }}
              title="Escolher cor do pincel"
            >
              {b.value === 'rainbow' ? '🌈' : ''}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
