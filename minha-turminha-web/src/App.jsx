import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { GameSelector } from './components/GameSelector';
import { MemoryGame } from './components/MemoryGame';
import { WhoIsWhoGame } from './components/WhoIsWhoGame';
import { PuzzleGame } from './components/PuzzleGame';
import { ScratchGame } from './components/ScratchGame';
import { ShadowGame } from './components/ShadowGame';
import { BubblePopGame } from './components/BubblePopGame';
import { WhackMoleGame } from './components/WhackMoleGame';
import { SequenceGame } from './components/SequenceGame';
import { StickerAlbumGame } from './components/StickerAlbumGame';
import { SpellingGame } from './components/SpellingGame';
import { PairMatchingGame } from './components/PairMatchingGame';
import { FaceDressUpGame } from './components/FaceDressUpGame';
import { MazeGame } from './components/MazeGame';
import { OddOneOutGame } from './components/OddOneOutGame';
import { SudokuKidsGame } from './components/SudokuKidsGame';
import { BalanceScaleGame } from './components/BalanceScaleGame';
import { MatrixAssociationGame } from './components/MatrixAssociationGame';
import { CauseAndEffectGame } from './components/CauseAndEffectGame';
import { GuessLetterGame } from './components/GuessLetterGame';
import { VowelHuntGame } from './components/VowelHuntGame';
import { SyllableBuilderGame } from './components/SyllableBuilderGame';
import { LetterTracingGame } from './components/LetterTracingGame';
import { AlphabetTrainGame } from './components/AlphabetTrainGame';
import { RhymingWordsGame } from './components/RhymingWordsGame';
import { ParentModal } from './components/ParentModal';
import { ProUpgradeModal } from './components/ProUpgradeModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { api, FREE_GAME_IDS } from './services/api';
import { soundService } from './services/soundService';
import { adMobService } from './services/adMobService';
import {
  retentionService,
  getDailyFreeGameId,
  BASE_AVATARS
} from './services/retentionService';
import { analyticsService } from './services/analyticsService';
import { nativeBridge } from './services/nativeBridge';

export default function App() {
  // Arranque instantâneo Local-First (0ms de espera, sem tela travada no primeiro acesso!)
  const [currentChild, setCurrentChild] = useState(() => {
    const { child } = api.ensureInstantLocalChild();
    return child;
  });
  const [isPro, setIsPro] = useState(() => api.getCachedProStatus());
  const [hasRealPhotos, setHasRealPhotos] = useState(() => {
    const { child } = api.ensureInstantLocalChild();
    return api.hasRealPhotosCached(child?.id);
  });
  const [progress, setProgress] = useState(() => {
    const { child } = api.ensureInstantLocalChild();
    return retentionService.getProgress(child?.id);
  });

  const [activeGame, setActiveGame] = useState(null);
  const [isParentsOpen, setIsParentsOpen] = useState(false);
  const [parentsInitialTab, setParentsInitialTab] = useState('fotos');
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [selectedLockedGame, setSelectedLockedGame] = useState(null);
  const [difficulty, setDifficulty] = useState(() => retentionService.getSavedDifficulty());
  const [isMuted, setIsMuted] = useState(false);
  const [photosVersion, setPhotosVersion] = useState(0);

  // Modal opcional de personalização rápida (só abre se o usuário tocar em "Colocar nome / Editar")
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customAvatar, setCustomAvatar] = useState('🦁');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Toast festivo quando a criança desbloqueia um novo mascote com estrelinhas
  const [unlockedToast, setUnlockedToast] = useState(null);
  const [reviewDismissed, setReviewDismissed] = useState(false);

  const activeGameRef = useRef(activeGame);
  const currentChildRef = useRef(currentChild);
  useEffect(() => {
    activeGameRef.current = activeGame;
  }, [activeGame]);
  useEffect(() => {
    currentChildRef.current = currentChild;
  }, [currentChild]);

  // Sincronização em segundo plano + telemetria de abertura
  useEffect(() => {
    const isFirstOpen = analyticsService.isFirstOpen();
    analyticsService.markOpened();

    analyticsService.track('app_opened', {
      isFirstOpen,
      isPro: api.getCachedProStatus(),
      hasRealPhotos: api.hasRealPhotosCached(currentChildRef.current?.id),
      streakDays: retentionService.getProgress(currentChildRef.current?.id).streakDays || 0
    });

    syncFromServer();
  }, []);

  // Recarrega progresso e status de fotos quando a criança ativa muda
  useEffect(() => {
    if (!currentChild?.id) return;
    setProgress(retentionService.getProgress(currentChild.id));
    setHasRealPhotos(api.hasRealPhotosCached(currentChild.id));
  }, [currentChild?.id, photosVersion]);

  const syncFromServer = async () => {
    try {
      const [criancas, proStatus] = await Promise.all([
        api.getCriancas(),
        api.getLicencaStatus()
      ]);

      setIsPro(Boolean(proStatus));

      if (criancas && criancas.length > 0) {
        const chosen = criancas.find((c) => !c.isDefaultProfile) || criancas[0];
        setCurrentChild(chosen);
        const fotos = await api.getFotos(chosen.id);
        setHasRealPhotos(fotos.some((f) => !f.isDemo));
        setProgress(retentionService.getProgress(chosen.id));
      }
    } catch (_) {}
  };

  // Escuta vitórias em TODOS os 24 jogos para dar estrelinhas, streak e salvar no funil!
  useEffect(() => {
    const onGameVictory = () => {
      const gameId = activeGameRef.current;
      const child = currentChildRef.current;
      if (!gameId) return;

      const { progress: nextProgress, newlyUnlockedReward } = retentionService.recordGameVictory(
        child?.id,
        gameId,
        1
      );
      setProgress(nextProgress);

      analyticsService.track('game_completed', {
        gameId,
        starsTotal: nextProgress.stars,
        gamesCompleted: nextProgress.gamesCompleted,
        streakDays: nextProgress.streakDays
      });

      // Salva partida no backend para jogos que ainda não chamam salvarPartida diretamente
      if (gameId !== 'memoria' && child?.id && !child.isDefaultProfile) {
        api.salvarPartida({
          criancaId: child.id,
          tipoJogo: gameId.toUpperCase().replace(/-/g, '_'),
          pontuacao: 100,
          tempoSegundos: 30,
          tentativas: 1
        });
      }

      // Se desbloqueou um novo mascote, mostra comemoração com confete!
      if (newlyUnlockedReward) {
        setUnlockedToast(newlyUnlockedReward);
        soundService.playSparkle();
        try {
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 } });
        } catch (_) {}
      }
    };

    window.addEventListener('turminha:gameVictory', onGameVictory);
    return () => window.removeEventListener('turminha:gameVictory', onGameVictory);
  }, []);

  const handleSelectGame = (gameId) => {
    const dailyId = getDailyFreeGameId();
    const isDailyFree = !isPro && !FREE_GAME_IDS.includes(gameId) && gameId === dailyId;
    analyticsService.track('game_started', {
      gameId,
      isDailyFree,
      isPro
    });
    setActiveGame(gameId);
  };

  const handleOpenProModal = (lockedGame = null) => {
    setSelectedLockedGame(lockedGame);
    setIsProModalOpen(true);
    analyticsService.track('pro_modal_opened', {
      gameId: lockedGame?.id || 'banner'
    });
  };

  const handleProActivated = (lockedGame) => {
    setIsPro(true);
    adMobService.setProStatus(true);
    adMobService.setBannerVisible(false);
    if (lockedGame?.id) {
      setActiveGame(lockedGame.id);
    }
  };

  const handleDifficultyChange = (newDiff) => {
    setDifficulty(newDiff);
    retentionService.setSavedDifficulty(newDiff);
  };

  // Sincroniza status PRO com o AdMob nativo (remove todos os anúncios imediatamente)
  useEffect(() => {
    adMobService.setProStatus(isPro);
  }, [isPro]);

  // Exibe banner APENAS no menu de jogos (nunca durante a partida ou modais — Política de Famílias)
  useEffect(() => {
    const showBanner =
      activeGame === null &&
      !isPro &&
      !isProModalOpen &&
      !isParentsOpen &&
      !isCustomizeOpen &&
      Boolean(currentChild);
    adMobService.setBannerVisible(showBanner);
  }, [activeGame, isPro, isProModalOpen, isParentsOpen, isCustomizeOpen, currentChild]);

  const handleExitGame = () => {
    const wasPlaying = activeGame !== null;
    setActiveGame(null);
    if (wasPlaying && !isPro) {
      adMobService.onGameExited();
    }
  };

  const handleOpenParents = (tab = 'fotos') => {
    setParentsInitialTab(tab);
    setIsParentsOpen(true);
  };

  const handleOpenCustomize = () => {
    setCustomName(currentChild?.isDefaultProfile ? '' : currentChild?.nome || '');
    setCustomAvatar(currentChild?.avatarUrl || '🦁');
    setIsCustomizeOpen(true);
  };

  const handleSaveCustomProfile = async (e) => {
    e.preventDefault();
    if (!customName.trim() || isSavingProfile) return;
    setIsSavingProfile(true);
    soundService.playSuccess();
    try {
      if (currentChild?.isDefaultProfile) {
        const created = await api.createCrianca({
          nome: customName.trim(),
          idade: 4,
          avatarUrl: customAvatar
        });
        setCurrentChild(created);
      } else {
        const updated = api.updateLocalChild(currentChild.id, {
          nome: customName.trim(),
          avatarUrl: customAvatar,
          isDefaultProfile: false
        });
        if (updated) setCurrentChild(updated);
      }
      analyticsService.track('profile_customized', { avatar: customAvatar });
      setIsCustomizeOpen(false);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSelectAvatar = (emoji) => {
    if (!currentChild?.id) return;
    const updated = api.updateLocalChild(currentChild.id, { avatarUrl: emoji });
    if (updated) {
      setCurrentChild(updated);
    } else {
      setCurrentChild((prev) => (prev ? { ...prev, avatarUrl: emoji } : prev));
    }
  };

  const handlePhotoUploaded = (isFirstRealPhoto) => {
    setHasRealPhotos(true);
    analyticsService.track(isFirstRealPhoto ? 'first_photo_uploaded' : 'photo_uploaded');

    // Momento de ouro (o pai já passou pela trava parental!): solicita In-App Review na Play Store
    if (isFirstRealPhoto && retentionService.canPromptReview()) {
      retentionService.markReviewPrompted();
      analyticsService.track('review_prompt_shown', { source: 'first_photo' });
      setTimeout(() => {
        nativeBridge.requestInAppReview();
      }, 900);
    }
  };

  const handleRequestReviewFromHome = () => {
    setReviewDismissed(true);
    // Abre a Área dos Pais na aba config (com trava parental conforme Política de Famílias)
    handleOpenParents('config');
  };

  const handleSoundToggle = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundService.setMuted(nextMuted);
  };

  const showHomeReviewCard =
    !reviewDismissed &&
    (progress?.gamesCompleted || 0) >= 3 &&
    retentionService.canPromptReview();

  const availableCustomizeAvatars = retentionService.getUnlockedAvatars(progress?.stars || 0);

  return (
    <ErrorBoundary onReset={() => setActiveGame(null)}>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        {/* Bolhas decorativas animadas no fundo */}
        <div className="bg-bubbles">
          <div className="bubble" style={{ width: '140px', height: '140px', background: '#10b981', top: '15%', left: '8%' }} />
          <div className="bubble" style={{ width: '220px', height: '220px', background: '#fb923c', top: '55%', right: '5%', animationDelay: '3s' }} />
          <div className="bubble" style={{ width: '160px', height: '160px', background: '#fcd34d', bottom: '10%', left: '20%', animationDelay: '5s' }} />
          <div className="bubble" style={{ width: '110px', height: '110px', background: '#a78bfa', top: '25%', right: '25%', animationDelay: '2s' }} />
        </div>

        {/* Barra de Navegação */}
        <Navbar
          currentChild={currentChild}
          onOpenParents={() => handleOpenParents('fotos')}
          onSoundToggle={handleSoundToggle}
          onGoHome={handleExitGame}
          isMuted={isMuted}
          isPro={isPro}
          onOpenProModal={handleOpenProModal}
          hasRealPhotos={hasRealPhotos}
          stars={progress?.stars || 0}
        />

        {/* Conteúdo Principal / Jogos */}
        <main style={{ flex: 1, position: 'relative', zIndex: 10, paddingBottom: '3rem' }}>
          {activeGame === null && (
            <GameSelector
              onSelectGame={handleSelectGame}
              currentChild={currentChild}
              isPro={isPro}
              onOpenProModal={handleOpenProModal}
              hasRealPhotos={hasRealPhotos}
              onOpenPhotosSetup={() => handleOpenParents('fotos')}
              onOpenCustomizeProfile={handleOpenCustomize}
              progress={progress}
              onSelectAvatar={handleSelectAvatar}
              showReviewCard={showHomeReviewCard}
              onRequestReview={handleRequestReviewFromHome}
            />
          )}

          {/* 1. Jogo da Memória (com dificuldade adaptativa!) */}
          {activeGame === 'memoria' && (
            <MemoryGame
              key={`${currentChild?.id}-${difficulty}-${photosVersion}`}
              currentChild={currentChild}
              difficulty={difficulty}
              onDifficultyChange={handleDifficultyChange}
              onBack={handleExitGame}
            />
          )}

          {/* 2. Quem é Quem? */}
          {activeGame === 'quem-e-quem' && (
            <WhoIsWhoGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 3. Quebra-Cabeça */}
          {activeGame === 'quebra-cabeca' && (
            <PuzzleGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 4. Raspe e Descubra */}
          {activeGame === 'raspe-descubra' && (
            <ScratchGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 5. Jogo das Sombras */}
          {activeGame === 'sombras' && (
            <ShadowGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 6. Bolinhas de Sabão */}
          {activeGame === 'bolhas' && (
            <BubblePopGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 7. Janelinhas Mágicas */}
          {activeGame === 'janelinhas' && (
            <WhackMoleGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 8. Sequência & Tamanhos */}
          {activeGame === 'sequencia' && (
            <SequenceGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 9. Álbum de Figurinhas */}
          {activeGame === 'figurinhas' && (
            <StickerAlbumGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 10. Soletrando com Fotos */}
          {activeGame === 'soletrando' && (
            <SpellingGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 11. Associação de Pares */}
          {activeGame === 'pares-objetos' && (
            <PairMatchingGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 12. Complete o Rosto */}
          {activeGame === 'fantasia-rosto' && (
            <FaceDressUpGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 13. Labirinto dos Encontros */}
          {activeGame === 'labirinto' && (
            <MazeGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 14. Qual Não Pertence? */}
          {activeGame === 'qual-nao-pertence' && (
            <OddOneOutGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 15. Sudoku Ilustrado */}
          {activeGame === 'sudoku' && (
            <SudokuKidsGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 16. Balança Lógica */}
          {activeGame === 'balanca' && (
            <BalanceScaleGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 17. Matriz de Dupla Entrada */}
          {activeGame === 'matriz-dupla' && (
            <MatrixAssociationGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 18. Causa e Efeito */}
          {activeGame === 'causa-efeito' && (
            <CauseAndEffectGame
              key={`${currentChild?.id}-${photosVersion}`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 19. Adivinhe a Letra! (Agora GRÁTIS!) */}
          {activeGame === 'adivinhe-letra' && (
            <GuessLetterGame
              key={`${currentChild?.id}-adivinhe-letra`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 20. Caça às Vogais */}
          {activeGame === 'caca-vogais' && (
            <VowelHuntGame
              key={`${currentChild?.id}-caca-vogais`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 21. Fábrica de Sílabas */}
          {activeGame === 'fabrica-silabas' && (
            <SyllableBuilderGame
              key={`${currentChild?.id}-fabrica-silabas`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 22. Traçado Mágico A-Z */}
          {activeGame === 'tracado-letras' && (
            <LetterTracingGame
              key={`${currentChild?.id}-tracado-letras`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 23. Trem do Alfabeto */}
          {activeGame === 'trem-alfabeto' && (
            <AlphabetTrainGame
              key={`${currentChild?.id}-trem-alfabeto`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}

          {/* 24. Rimas Divertidas */}
          {activeGame === 'rimas-divertidas' && (
            <RhymingWordsGame
              key={`${currentChild?.id}-rimas-divertidas`}
              currentChild={currentChild}
              onBack={handleExitGame}
            />
          )}
        </main>

        {/* Modal Opcional de Personalização de Nome e Mascote */}
        {isCustomizeOpen && (
          <div className="modal-overlay" style={{ zIndex: 130 }}>
            <div className="modal-content" style={{ maxWidth: '420px', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.4rem' }}>{customAvatar}</div>
              <h2 style={{ fontSize: '1.5rem', color: '#0f172a', marginBottom: '0.35rem', fontFamily: 'var(--font-display)' }}>
                Personalizar Perfil
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.1rem' }}>
                Deixe os jogos com o nome e o mascote favorito da criança:
              </p>

              <form onSubmit={handleSaveCustomProfile} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                <div style={{ textAlign: 'left' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.3rem' }}>
                    Nome da criança:
                  </label>
                  <input
                    type="text"
                    autoFocus
                    required
                    placeholder="Ex: Sofia, Miguel, Lucas..."
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.7rem 0.95rem',
                      borderRadius: '1rem',
                      border: '2px solid #cbd5e1',
                      fontSize: '1rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ textAlign: 'left' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.35rem' }}>
                    Escolha um mascote:
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', justifyContent: 'center' }}>
                    {(availableCustomizeAvatars.length > 0 ? availableCustomizeAvatars : BASE_AVATARS).map((av) => (
                      <button
                        key={av.emoji}
                        type="button"
                        onClick={() => {
                          soundService.playPop();
                          setCustomAvatar(av.emoji);
                        }}
                        style={{
                          fontSize: '1.65rem',
                          padding: '0.45rem 0.7rem',
                          borderRadius: '1rem',
                          border: customAvatar === av.emoji ? '3px solid #ea580c' : '2px solid #e2e8f0',
                          background: customAvatar === av.emoji ? '#fff7ed' : '#f8fafc',
                          cursor: 'pointer'
                        }}
                      >
                        {av.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsCustomizeOpen(false)}
                    className="kid-btn"
                    style={{
                      background: '#f1f5f9',
                      color: '#475569',
                      padding: '0.75rem 1rem',
                      fontSize: '0.95rem',
                      flex: 1,
                      boxShadow: 'none'
                    }}
                  >
                    Agora não
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="kid-btn"
                    style={{
                      background: '#10b981',
                      color: '#fff',
                      padding: '0.75rem 1rem',
                      fontSize: '0.95rem',
                      flex: 1.5
                    }}
                  >
                    {isSavingProfile ? 'Salvando...' : 'Salvar 🎉'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Toast de Novo Mascote Desbloqueado por Estrelinhas! */}
        {unlockedToast && (
          <div
            style={{
              position: 'fixed',
              bottom: '1.25rem',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 200,
              background: '#fff',
              border: '3px solid #f59e0b',
              borderRadius: '1.5rem',
              padding: '0.9rem 1.2rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              maxWidth: '92vw'
            }}
          >
            <span style={{ fontSize: '2.4rem' }}>{unlockedToast.emoji}</span>
            <div>
              <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.98rem' }}>
                Novo Mascote Desbloqueado! 🎉
              </div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>
                Você ganhou: <strong>{unlockedToast.name}</strong>!
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundService.playSparkle();
                handleSelectAvatar(unlockedToast.emoji);
                setUnlockedToast(null);
              }}
              className="kid-btn"
              style={{
                background: '#10b981',
                color: '#fff',
                padding: '0.45rem 0.85rem',
                fontSize: '0.82rem',
                boxShadow: 'none'
              }}
            >
              Usar agora!
            </button>
            <button
              type="button"
              onClick={() => setUnlockedToast(null)}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                fontWeight: 800,
                cursor: 'pointer',
                fontSize: '1rem'
              }}
              aria-label="Fechar"
            >
              ✕
            </button>
          </div>
        )}

        {/* Modal de Gestão dos Pais */}
        <ParentModal
          isOpen={isParentsOpen}
          onClose={() => setIsParentsOpen(false)}
          currentChild={currentChild}
          onSelectChild={(child) => setCurrentChild(child)}
          difficulty={difficulty}
          onDifficultyChange={handleDifficultyChange}
          onPhotosUpdated={async () => {
            setPhotosVersion((prev) => prev + 1);
            const proStatus = await api.getLicencaStatus();
            setIsPro(Boolean(proStatus));
            if (currentChild?.id) {
              const fotos = await api.getFotos(currentChild.id);
              setHasRealPhotos(fotos.some((f) => !f.isDemo));
            }
          }}
          onPhotoUploaded={handlePhotoUploaded}
          isPro={isPro}
          onOpenProModal={handleOpenProModal}
          initialTab={parentsInitialTab}
        />

        {/* Modal de Desbloqueio da Versão PRO Vitalícia (R$ 9,90) */}
        <ProUpgradeModal
          isOpen={isProModalOpen}
          onClose={() => setIsProModalOpen(false)}
          selectedLockedGame={selectedLockedGame}
          onProActivated={handleProActivated}
        />
      </div>
    </ErrorBoundary>
  );
}
