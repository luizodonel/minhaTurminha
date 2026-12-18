import React, { useState } from 'react';
import { Flame, Star, Sparkles } from 'lucide-react';
import { retentionService } from '../services/retentionService';
import { soundService } from '../services/soundService';

export function RewardsBar({ progress, currentChild, onSelectAvatar }) {
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const stars = progress?.stars || 0;
  const streakDays = progress?.streakDays || 0;
  const rewardInfo = retentionService.getNextReward(stars);
  const unlockedAvatars = retentionService.getUnlockedAvatars(stars);

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: '1.75rem',
        padding: '1rem 1.25rem',
        marginBottom: '1.25rem',
        boxShadow: 'var(--card-shadow)',
        border: '3px solid #fde68a'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        {/* Estrelinhas & Dias Seguidos */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#fef3c7',
              border: '2px solid #f59e0b',
              color: '#b45309',
              padding: '0.35rem 0.8rem',
              borderRadius: '9999px',
              fontWeight: 800,
              fontSize: '0.9rem'
            }}
          >
            <Star size={16} fill="#f59e0b" color="#f59e0b" />
            <span>{stars} {stars === 1 ? 'Estrelinha' : 'Estrelinhas'}</span>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: streakDays > 0 ? '#ffedd5' : '#f1f5f9',
              border: streakDays > 0 ? '2px solid #fb923c' : '2px solid #e2e8f0',
              color: streakDays > 0 ? '#c2410c' : '#64748b',
              padding: '0.35rem 0.8rem',
              borderRadius: '9999px',
              fontWeight: 800,
              fontSize: '0.85rem'
            }}
          >
            <Flame size={15} color={streakDays > 0 ? '#ea580c' : '#94a3b8'} />
            <span>
              {streakDays <= 0
                ? 'Comece hoje!'
                : streakDays === 1
                  ? '1 dia brincando!'
                  : `${streakDays} dias seguidos!`}
            </span>
          </div>
        </div>

        {/* Botão para ver/trocar mascotes desbloqueados */}
        <button
          type="button"
          onClick={() => {
            soundService.playPop();
            setShowAvatarPicker((prev) => !prev);
          }}
          className="kid-btn"
          style={{
            background: '#ecfdf5',
            color: '#047857',
            border: '2px solid #6ee7b7',
            padding: '0.4rem 0.85rem',
            fontSize: '0.82rem',
            boxShadow: 'none'
          }}
        >
          <Sparkles size={15} />
          <span>Mascotes ({unlockedAvatars.length})</span>
        </button>
      </div>

      {/* Barra de progresso para o próximo mascote surpresa */}
      <div style={{ marginTop: '0.8rem' }}>
        {rewardInfo.completedAll ? (
          <div style={{ fontSize: '0.84rem', color: '#059669', fontWeight: 700 }}>
            🏆 Incrível! Todos os mascotes especiais foram desbloqueados!
          </div>
        ) : (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#475569',
                marginBottom: '0.35rem'
              }}
            >
              <span>
                Próxima recompensa:{' '}
                <strong style={{ color: '#0f172a' }}>
                  {rewardInfo.nextReward.emoji} {rewardInfo.nextReward.name}
                </strong>
              </span>
              <span style={{ color: '#d97706' }}>
                Faltam {rewardInfo.remaining} ⭐
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: '10px',
                background: '#f1f5f9',
                borderRadius: '9999px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${Math.max(8, rewardInfo.percent)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #f59e0b 0%, #10b981 100%)',
                  borderRadius: '9999px',
                  transition: 'width 0.4s ease'
                }}
              />
            </div>
          </>
        )}
      </div>

      {/* Seletor rápido de mascotes desbloqueados */}
      {showAvatarPicker && (
        <div
          style={{
            marginTop: '0.9rem',
            paddingTop: '0.85rem',
            borderTop: '2px dashed #f1f5f9'
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem' }}>
            Toque em um mascote desbloqueado para usar:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {unlockedAvatars.map((av) => {
              const isSelected = currentChild?.avatarUrl === av.emoji;
              return (
                <button
                  key={av.emoji}
                  type="button"
                  onClick={() => {
                    soundService.playSparkle();
                    if (onSelectAvatar) onSelectAvatar(av.emoji);
                    setShowAvatarPicker(false);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.4rem 0.7rem',
                    borderRadius: '9999px',
                    border: isSelected ? '2px solid #ea580c' : '2px solid #e2e8f0',
                    background: isSelected ? '#fff7ed' : '#f8fafc',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    color: '#0f172a'
                  }}
                >
                  <span style={{ fontSize: '1.25rem' }}>{av.emoji}</span>
                  <span>{av.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
