import React, { useState } from 'react';
import { Play, Lock, Crown, Camera, Gift, Pencil, Star } from 'lucide-react';
import { soundService } from '../services/soundService';
import { FREE_GAME_IDS, PRO_PRICE_LABEL } from '../services/api';
import {
  getDailyFreeGameId,
  getTimeUntilNextDailyGame,
  isGameUnlocked
} from '../services/retentionService';
import { RewardsBar } from './RewardsBar';

export const GAMES_CATALOG = [
  // Alfabetização & Letras
  {
    id: 'adivinhe-letra',
    category: 'alfabetizacao',
    title: 'Adivinhe a Letra!',
    subtitle: 'Veja a letra ou ouça o som e descubra qual é a letra certa!',
    badge: 'Alfabeto 🔤',
    icon: '🔤',
    bgGradient: 'linear-gradient(135deg, #fecaca 0%, #ef4444 100%)',
    btnColor: '#dc2626'
  },
  {
    id: 'caca-vogais',
    category: 'alfabetizacao',
    title: 'Caça às Vogais',
    subtitle: 'Complete as palavrinhas com as vogais A, E, I, O e U!',
    badge: 'Vogais 🌈',
    icon: '🌈',
    bgGradient: 'linear-gradient(135deg, #a7f3d0 0%, #10b981 100%)',
    btnColor: '#059669'
  },
  {
    id: 'fabrica-silabas',
    category: 'alfabetizacao',
    title: 'Fábrica de Sílabas',
    subtitle: 'Junte os bloquinhos de sílabas falantes para formar palavras!',
    badge: 'Sílabas 🧱',
    icon: '🧱',
    bgGradient: 'linear-gradient(135deg, #fed7aa 0%, #ea580c 100%)',
    btnColor: '#ea580c'
  },
  {
    id: 'tracado-letras',
    category: 'alfabetizacao',
    title: 'Traçado Mágico (A–Z)',
    subtitle: 'Passe o dedinho sobre as letras pontilhadas com pincel arco-íris!',
    badge: 'Escrita ✏️',
    icon: '✏️',
    bgGradient: 'linear-gradient(135deg, #ddd6fe 0%, #7c3aed 100%)',
    btnColor: '#6d28d9'
  },
  {
    id: 'trem-alfabeto',
    category: 'alfabetizacao',
    title: 'Trem do Alfabeto',
    subtitle: 'Complete os vagões que faltam na ordem certa de A até Z!',
    badge: 'Ordem ABC 🚂',
    icon: '🚂',
    bgGradient: 'linear-gradient(135deg, #bae6fd 0%, #0284c7 100%)',
    btnColor: '#0284c7'
  },
  {
    id: 'rimas-divertidas',
    category: 'alfabetizacao',
    title: 'Rimas Divertidas',
    subtitle: 'Ouça as palavras e ache qual desenho termina com o mesmo som!',
    badge: 'Rimas 🎵',
    icon: '🎵',
    bgGradient: 'linear-gradient(135deg, #fbcfe8 0%, #db2777 100%)',
    btnColor: '#db2777'
  },

  // Raciocínio Lógico & Dedução
  {
    id: 'labirinto',
    category: 'logica',
    title: 'Labirinto dos Encontros',
    subtitle: 'Planeje o trajeto e programe os passos até a chegada!',
    badge: 'Lógica 🧭',
    icon: '🧭',
    bgGradient: 'linear-gradient(135deg, #d1fae5 0%, #10b981 100%)',
    btnColor: '#059669'
  },
  {
    id: 'qual-nao-pertence',
    category: 'logica',
    title: 'Qual Não Pertence?',
    subtitle: 'Descubra a regra secreta e ache o elemento diferente!',
    badge: 'Dedução 🔍',
    icon: '🔍',
    bgGradient: 'linear-gradient(135deg, #fef08a 0%, #f59e0b 100%)',
    btnColor: '#d97706'
  },
  {
    id: 'sudoku',
    category: 'logica',
    title: 'Sudoku Ilustrado',
    subtitle: 'Preencha o tabuleiro sem repetir as fotos da família!',
    badge: 'Desafio 🧩',
    icon: '🧩',
    bgGradient: 'linear-gradient(135deg, #fed7aa 0%, #ea580c 100%)',
    btnColor: '#ea580c'
  },
  {
    id: 'balanca',
    category: 'logica',
    title: 'Balança Lógica',
    subtitle: 'Equilibre os pratos da gangorra somando pesos e estrelas!',
    badge: 'Equilíbrio ⚖️',
    icon: '⚖️',
    bgGradient: 'linear-gradient(135deg, #fef08a 0%, #facc15 100%)',
    btnColor: '#ca8a04'
  },
  {
    id: 'matriz-dupla',
    category: 'logica',
    title: 'Matriz de Dupla Entrada',
    subtitle: 'Combine linhas de pessoas com colunas de acessórios!',
    badge: 'Tabela 📊',
    icon: '📊',
    bgGradient: 'linear-gradient(135deg, #ddd6fe 0%, #8b5cf6 100%)',
    btnColor: '#6d28d9'
  },
  {
    id: 'causa-efeito',
    category: 'logica',
    title: 'Causa e Efeito',
    subtitle: 'Organize o que aconteceu antes, durante e depois!',
    badge: 'Tempo ⏳',
    icon: '⏳',
    bgGradient: 'linear-gradient(135deg, #a7f3d0 0%, #059669 100%)',
    btnColor: '#047857'
  },

  // Descoberta & Percepção Visual
  {
    id: 'memoria',
    category: 'percepcao',
    title: 'Jogo da Memória',
    subtitle: 'Encontre os pares das fotos da sua turminha!',
    badge: 'Clássico ⭐',
    icon: '🃏',
    bgGradient: 'linear-gradient(135deg, #fef08a 0%, #f59e0b 100%)',
    btnColor: '#d97706'
  },
  {
    id: 'quem-e-quem',
    category: 'percepcao',
    title: 'Quem é Quem?',
    subtitle: 'Ache onde está o papai, a mamãe e os pets!',
    badge: 'Divertido 🌟',
    icon: '🔍',
    bgGradient: 'linear-gradient(135deg, #fed7aa 0%, #fb923c 100%)',
    btnColor: '#ea580c'
  },
  {
    id: 'quebra-cabeca',
    category: 'percepcao',
    title: 'Quebra-Cabeça',
    subtitle: 'Arraste as peças para montar a foto da família!',
    badge: 'Desafio 🧩',
    icon: '🧩',
    bgGradient: 'linear-gradient(135deg, #d1fae5 0%, #10b981 100%)',
    btnColor: '#059669'
  },
  {
    id: 'raspe-descubra',
    category: 'percepcao',
    title: 'Raspe e Descubra',
    subtitle: 'Passe o dedinho para raspar e revelar a foto!',
    badge: 'Surpresa ✨',
    icon: '🪄',
    bgGradient: 'linear-gradient(135deg, #fef08a 0%, #facc15 100%)',
    btnColor: '#ca8a04'
  },
  {
    id: 'sombras',
    category: 'percepcao',
    title: 'Jogo das Sombras',
    subtitle: 'Adivinhe quem é o dono da silhueta mágica!',
    badge: 'Mistério 👤',
    icon: '🌑',
    bgGradient: 'linear-gradient(135deg, #ddd6fe 0%, #8b5cf6 100%)',
    btnColor: '#6d28d9'
  },

  // Agilidade, Toque e Sons
  {
    id: 'bolhas',
    category: 'agilidade',
    title: 'Bolinhas de Sabão',
    subtitle: 'Estoure as bolhas flutuantes com fotos dentro!',
    badge: 'Pop Pop 🫧',
    icon: '🫧',
    bgGradient: 'linear-gradient(135deg, #a7f3d0 0%, #34d399 100%)',
    btnColor: '#059669'
  },
  {
    id: 'janelinhas',
    category: 'agilidade',
    title: 'Janelinhas Mágicas',
    subtitle: 'Olhe rápido quem apareceu no castelinho!',
    badge: 'Ágil 🏰',
    icon: '🏰',
    bgGradient: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)',
    btnColor: '#d97706'
  },

  // Linguagem & Criatividade
  {
    id: 'soletrando',
    category: 'alfabetizacao',
    title: 'Soletrando com Fotos',
    subtitle: 'Descubra as letras grandiosas e forme o nome da foto!',
    badge: 'Alfabeto 🔤',
    icon: '📝',
    bgGradient: 'linear-gradient(135deg, #fef08a 0%, #f59e0b 100%)',
    btnColor: '#d97706'
  },
  {
    id: 'pares-objetos',
    category: 'criatividade',
    title: 'Associação de Pares',
    subtitle: 'Ligue a foto de cada familiar ao seu objeto favorito!',
    badge: 'Associação 🎯',
    icon: '🎯',
    bgGradient: 'linear-gradient(135deg, #fed7aa 0%, #ea580c 100%)',
    btnColor: '#ea580c'
  },
  {
    id: 'fantasia-rosto',
    category: 'criatividade',
    title: 'Complete o Rosto',
    subtitle: 'Coloque chapéus, óculos e adereços no rostinho!',
    badge: 'Fantasia 🎭',
    icon: '🎭',
    bgGradient: 'linear-gradient(135deg, #d1fae5 0%, #10b981 100%)',
    btnColor: '#059669'
  },
  {
    id: 'sequencia',
    category: 'criatividade',
    title: 'Sequência & Tamanhos',
    subtitle: 'Organize do menor para o maior e complete padrões!',
    badge: 'Raciocínio 📏',
    icon: '🧠',
    bgGradient: 'linear-gradient(135deg, #e9d5ff 0%, #c084fc 100%)',
    btnColor: '#9333ea'
  },
  {
    id: 'figurinhas',
    category: 'criatividade',
    title: 'Álbum de Figurinhas',
    subtitle: 'Cole figurinhas temáticas de astronauta, herói e mais!',
    badge: 'Coleção ⭐',
    icon: '⭐',
    bgGradient: 'linear-gradient(135deg, #fef08a 0%, #84cc16 100%)',
    btnColor: '#65a30d'
  }
];

export function GameSelector({
  onSelectGame,
  currentChild,
  isPro = false,
  onOpenProModal,
  hasRealPhotos = false,
  onOpenPhotosSetup,
  onOpenCustomizeProfile,
  progress,
  onSelectAvatar,
  showReviewCard = false,
  onRequestReview
}) {
  const [selectedCategory, setSelectedCategory] = useState('todos');

  const dailyFreeGameId = getDailyFreeGameId();
  const dailyFreeGame = GAMES_CATALOG.find((g) => g.id === dailyFreeGameId);
  const nextDailyCountdown = getTimeUntilNextDailyGame();
  const totalFreeToday = FREE_GAME_IDS.length + (isPro ? 0 : 1);

  const categories = [
    { id: 'todos', label: '🌟 Todos os Jogos' },
    { id: 'gratis', label: isPro ? '👑 Todos Liberados' : `🎁 Grátis Hoje (${totalFreeToday})` },
    { id: 'alfabetizacao', label: '📚 Alfabetização (7)' },
    { id: 'logica', label: '🧩 Raciocínio & Lógica' },
    { id: 'percepcao', label: '🔍 Descoberta' },
    { id: 'agilidade', label: '🫧 Agilidade & Sons' },
    { id: 'criatividade', label: '🎨 Criatividade' }
  ];

  const filteredGames = (() => {
    let list = GAMES_CATALOG;
    if (selectedCategory === 'gratis') {
      list = GAMES_CATALOG.filter((g) => isGameUnlocked(g.id, isPro));
    } else if (selectedCategory !== 'todos') {
      list = GAMES_CATALOG.filter((g) => g.category === selectedCategory);
    }

    if (!isPro) {
      return [...list].sort((a, b) => {
        const aRank = a.id === dailyFreeGameId ? 0 : FREE_GAME_IDS.includes(a.id) ? 1 : 2;
        const bRank = b.id === dailyFreeGameId ? 0 : FREE_GAME_IDS.includes(b.id) ? 1 : 2;
        return aRank - bRank;
      });
    }
    return list;
  })();

  return (
    <div style={{ maxWidth: '980px', margin: '0 auto', padding: '1.1rem 1rem 2rem' }}>
      {/* Banner de Boas-Vindas compacto */}
      <div
        style={{
          textAlign: 'center',
          background: '#fff',
          borderRadius: '2rem',
          padding: '1.35rem 1.25rem',
          marginBottom: '1.1rem',
          boxShadow: 'var(--card-shadow)',
          border: '4px solid #fde68a',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '2.6rem', lineHeight: 1 }}>
            {currentChild?.avatarUrl || '🦁'}
          </span>
          <div style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: 'clamp(1.4rem, 4.5vw, 1.95rem)', color: '#0f172a', fontFamily: 'var(--font-display)', lineHeight: 1.15 }}>
                Olá, <span style={{ color: '#ea580c' }}>{currentChild?.nome || 'Amiguinho'}</span>!
              </h2>
              {onOpenCustomizeProfile && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playPop();
                    onOpenCustomizeProfile();
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    background: '#fff7ed',
                    border: '1.5px solid #fed7aa',
                    color: '#c2410c',
                    borderRadius: '9999px',
                    padding: '0.2rem 0.6rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <Pencil size={12} />
                  <span>{currentChild?.isDefaultProfile ? 'Colocar nome' : 'Editar'}</span>
                </button>
              )}
            </div>
            <p style={{ fontSize: '0.95rem', color: '#64748b', marginTop: '0.2rem' }}>
              Escolha um jogo abaixo e comece a brincar agora mesmo!
            </p>
          </div>
        </div>
      </div>

      {/* CTA de Alto Valor: Adicionar Fotos Reais da Família (aparece enquanto só houver fotos demo) */}
      {!hasRealPhotos && onOpenPhotosSetup && (
        <div
          onClick={() => {
            soundService.playPop();
            onOpenPhotosSetup();
          }}
          style={{
            background: 'linear-gradient(135deg, #fdf4ff 0%, #ede9fe 100%)',
            border: '3px solid #a855f7',
            borderRadius: '1.75rem',
            padding: '1rem 1.25rem',
            marginBottom: '1.1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem',
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(168, 85, 247, 0.16)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '1 1 240px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #9333ea 0%, #ec4899 100%)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Camera size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.02rem', fontFamily: 'var(--font-display)' }}>
                Coloque fotos da sua família nos jogos! 📸
              </div>
              <div style={{ fontSize: '0.84rem', color: '#581c87', fontWeight: 600 }}>
                As crianças adoram ver a Mamãe, o Papai e os Pets no Jogo da Memória e Quebra-Cabeça!
              </div>
            </div>
          </div>

          <button
            type="button"
            className="kid-btn"
            style={{
              background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
              color: '#fff',
              padding: '0.6rem 1.15rem',
              fontSize: '0.88rem',
              flexShrink: 0
            }}
          >
            <Camera size={16} />
            <span>Adicionar 1ª Foto</span>
          </button>
        </div>
      )}

      {/* Barra de Progresso: Estrelinhas, Dias Seguidos e Mascotes Desbloqueáveis */}
      <RewardsBar
        progress={progress}
        currentChild={currentChild}
        onSelectAvatar={onSelectAvatar}
      />

      {/* Card Especial: Jogo PRO Surpresa Grátis de Hoje (Motor de Retenção D1/D7!) */}
      {!isPro && dailyFreeGame && (
        <div
          onClick={() => {
            soundService.playSparkle();
            onSelectGame(dailyFreeGame.id);
          }}
          style={{
            background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
            border: '3px solid #10b981',
            borderRadius: '1.75rem',
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem',
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(16, 185, 129, 0.16)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '1 1 240px' }}>
            <div
              className="daily-badge-pulse"
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: '#fff',
                border: '3px solid #10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.85rem',
                flexShrink: 0
              }}
            >
              {dailyFreeGame.icon}
            </div>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: '#059669', color: '#fff', padding: '0.15rem 0.6rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                <Gift size={12} />
                <span>JOGO SURPRESA LIBERADO SÓ HOJE!</span>
              </div>
              <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.08rem', fontFamily: 'var(--font-display)' }}>
                {dailyFreeGame.title}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#047857', fontWeight: 600 }}>
                {dailyFreeGame.subtitle} • Novo jogo grátis amanhã em {nextDailyCountdown.hours}h{nextDailyCountdown.minutes > 0 ? ` ${nextDailyCountdown.minutes}min` : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="kid-btn"
            style={{
              background: '#059669',
              color: '#fff',
              padding: '0.65rem 1.2rem',
              fontSize: '0.92rem',
              flexShrink: 0
            }}
          >
            <Play size={16} fill="#fff" />
            <span>Jogar Grátis!</span>
          </button>
        </div>
      )}

      {/* Convite gentil para avaliação na Play Store (após vitórias positivas) */}
      {showReviewCard && onRequestReview && (
        <div
          style={{
            background: 'linear-gradient(135deg, #fffbeb 0%, #fef9c3 100%)',
            border: '2px solid #f59e0b',
            borderRadius: '1.5rem',
            padding: '0.9rem 1.2rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: '1 1 220px' }}>
            <span style={{ fontSize: '1.75rem' }}>💛</span>
            <div>
              <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>
                A família está curtindo o Minha Turminha?
              </div>
              <div style={{ fontSize: '0.8rem', color: '#92400e', fontWeight: 600 }}>
                Uma avaliação rápida na Play Store ajuda outras famílias a encontrarem o app!
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playSparkle();
              onRequestReview();
            }}
            className="kid-btn"
            style={{
              background: '#f59e0b',
              color: '#fff',
              padding: '0.55rem 1rem',
              fontSize: '0.85rem',
              boxShadow: 'none'
            }}
          >
            <Star size={15} fill="#fff" />
            <span>Avaliar ⭐</span>
          </button>
        </div>
      )}

      {/* Abas de Categorias */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '1.35rem',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              soundService.playPop();
              setSelectedCategory(cat.id);
            }}
            className="kid-btn"
            style={{
              background: selectedCategory === cat.id ? '#ea580c' : '#fff',
              color: selectedCategory === cat.id ? '#fff' : '#475569',
              padding: '0.52rem 0.95rem',
              fontSize: '0.86rem',
              border: selectedCategory === cat.id ? '2px solid #c2410c' : '2px solid #e2e8f0',
              boxShadow: selectedCategory === cat.id ? '0 6px 16px rgba(234, 88, 12, 0.35)' : 'var(--card-shadow)',
              flexShrink: 0
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grade de Jogos */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '1.35rem'
        }}
      >
        {filteredGames.map((game) => {
          const isAlwaysFree = FREE_GAME_IDS.includes(game.id);
          const isDailyFree = !isPro && !isAlwaysFree && game.id === dailyFreeGameId;
          const isUnlocked = isGameUnlocked(game.id, isPro);
          const isLocked = !isUnlocked;

          return (
            <div
              key={game.id}
              onClick={() => {
                soundService.playPop();
                if (isLocked) {
                  if (onOpenProModal) onOpenProModal(game);
                } else {
                  onSelectGame(game.id);
                }
              }}
              style={{
                background: '#fff',
                borderRadius: '2rem',
                overflow: 'hidden',
                boxShadow: 'var(--card-shadow)',
                border: isDailyFree
                  ? '3px solid #10b981'
                  : isLocked
                    ? '3px solid #fde68a'
                    : '4px solid #fff',
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                display: 'flex',
                flexDirection: 'column',
                opacity: isLocked ? 0.95 : 1
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-6px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
            >
              {/* Topo Colorido do Card */}
              <div
                style={{
                  background: game.bgGradient,
                  padding: '1.75rem 1.25rem 1.25rem',
                  textAlign: 'center',
                  position: 'relative'
                }}
              >
                {!isPro && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      background: isDailyFree
                        ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)'
                        : isLocked
                          ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                          : '#10b981',
                      color: '#fff',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '9999px',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                    }}
                  >
                    {isDailyFree ? '✨ GRÁTIS HOJE' : isLocked ? '👑 PRO' : '🎁 GRÁTIS'}
                  </span>
                )}

                <span
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    color: '#1e293b'
                  }}
                >
                  {game.badge}
                </span>

                <div
                  style={{
                    width: '74px',
                    height: '74px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.95)',
                    margin: '0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.5rem',
                    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.08)',
                    position: 'relative'
                  }}
                >
                  {game.icon}
                  {isLocked && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '-4px',
                        right: '-4px',
                        background: '#f59e0b',
                        color: '#fff',
                        borderRadius: '50%',
                        width: '26px',
                        height: '26px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid #fff'
                      }}
                    >
                      <Lock size={13} />
                    </span>
                  )}
                </div>
              </div>

              {/* Conteúdo do Card */}
              <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', color: '#0f172a', marginBottom: '0.35rem', fontFamily: 'var(--font-display)' }}>
                    {game.title}
                  </h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.4, marginBottom: '1.15rem' }}>
                    {game.subtitle}
                  </p>
                </div>

                {isLocked ? (
                  <button
                    className="kid-btn"
                    style={{
                      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                      color: '#fff',
                      width: '100%',
                      padding: '0.72rem',
                      fontSize: '0.93rem',
                      boxShadow: '0 6px 14px rgba(217, 119, 6, 0.3)',
                      justifyContent: 'center'
                    }}
                  >
                    <Lock size={16} />
                    <span>Desbloquear PRO ({PRO_PRICE_LABEL})</span>
                  </button>
                ) : (
                  <button
                    className="kid-btn"
                    style={{
                      background: game.btnColor,
                      color: '#fff',
                      width: '100%',
                      padding: '0.72rem',
                      fontSize: '1.02rem',
                      boxShadow: `0 6px 14px ${game.btnColor}40`,
                      justifyContent: 'center'
                    }}
                  >
                    <Play size={18} fill="#fff" />
                    <span>{isDailyFree ? 'Jogar Grátis Hoje!' : 'Jogar Agora'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Oferta Vitalícia PRO posicionada no rodapé após os jogos (experiência menos invasiva) */}
      {!isPro && (
        <div
          onClick={() => {
            soundService.playPop();
            if (onOpenProModal) onOpenProModal(null);
          }}
          style={{
            background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            border: '3px solid #f59e0b',
            borderRadius: '1.75rem',
            padding: '1.1rem 1.35rem',
            marginTop: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem',
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(245, 158, 11, 0.16)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '1 1 250px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: '#f59e0b',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                flexShrink: 0
              }}
            >
              👑
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
                Quer todos os {GAMES_CATALOG.length} jogos liberados sem anúncios?
              </div>
              <div style={{ fontSize: '0.84rem', color: '#b45309', fontWeight: 600 }}>
                6 jogos grátis + 1 jogo surpresa todo dia • Ou libere tudo para sempre por <strong>{PRO_PRICE_LABEL}</strong> (pagamento único)
              </div>
            </div>
          </div>

          <button
            type="button"
            className="kid-btn"
            style={{
              background: '#ea580c',
              color: '#fff',
              padding: '0.6rem 1.15rem',
              fontSize: '0.9rem',
              flexShrink: 0
            }}
          >
            <Crown size={16} />
            <span>Liberar Tudo ({PRO_PRICE_LABEL})</span>
          </button>
        </div>
      )}
    </div>
  );
}
