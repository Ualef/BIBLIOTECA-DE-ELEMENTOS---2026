import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import portraitFounderImg from '../../assets/images/portrait_founder_woman_1795780105311.jpg';
import portraitDirectorImg from '../../assets/images/portrait_director_man_1795780105426.jpg';
import portraitLeadImg from '../../assets/images/portrait_product_lead_1795780105924.jpg';
import resultAnalyticsImg from '../../assets/images/result_analytics_dark_1795780106918.jpg';
import resultShowcaseImg from '../../assets/images/result_before_after_ui_1795780107828.jpg';

interface TestimonialMediaPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

function playFeedbackTone(unmuted: boolean) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(unmuted ? 520 : 320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(unmuted ? 680 : 220, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    osc.onended = () => {
      void ctx.close();
    };
  } catch {
    // Web Audio not available or blocked
  }
}

interface ResilientMediaProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
  style?: React.CSSProperties;
}

const ResilientMedia: React.FC<ResilientMediaProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  style,
}) => {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={`tm-media-fallback ${className}`}
        style={style}
        role="img"
        aria-label={alt}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="9" cy="10" r="2" />
          <path d="m21 15-4.5-4.5L9 18" />
        </svg>
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
      style={style}
    />
  );
};

const REELS_ITEMS = [
  {
    id: 'reel-1',
    name: 'Mateus Costa',
    role: 'Product Lead · Vértice',
    quote: 'Em 10 dias dobramos a retenção no onboarding.',
    durationSec: 18,
    img: portraitLeadImg,
  },
  {
    id: 'reel-2',
    name: 'Camila Duarte',
    role: 'CEO · PayFlux',
    quote: 'Checkout mais claro elevou nossa aprovação em 41%.',
    durationSec: 22,
    img: portraitFounderImg,
  },
  {
    id: 'reel-3',
    name: 'Rafael Moraes',
    role: 'Creative Dir. · Koda',
    quote: 'Estética minimalista que transmite confiança imediata.',
    durationSec: 15,
    img: portraitDirectorImg,
  },
];

const SPLIT_QUEUE = [
  {
    id: 'sq-1',
    name: 'Camila Duarte',
    role: 'CEO · PayFlux',
    metric: '+148% conv.',
    duration: '0:24',
    durationSec: 24,
    img: portraitFounderImg,
    caption: '“Reduzimos o atrito na assinatura anual e batemos recorde logo no primeiro mês.”',
  },
  {
    id: 'sq-2',
    name: 'Mateus Costa',
    role: 'Product Lead · Vértice',
    metric: '3,4x ROI',
    duration: '0:18',
    durationSec: 18,
    img: portraitLeadImg,
    caption: '“Cada bloco funciona fluido no toque do celular sem pesar no carregamento.”',
  },
  {
    id: 'sq-3',
    name: 'Rafael Moraes',
    role: 'Creative Dir. · Koda',
    metric: '-42% bounce',
    duration: '0:21',
    durationSec: 21,
    img: portraitDirectorImg,
    caption: '“Substituímos páginas carregadas por provas visuais foscas de alto contraste.”',
  },
];

const BUBBLE_VIDEOS = [
  {
    id: 'bv-1',
    name: 'Camila D.',
    fullRole: 'Camila Duarte · CEO na PayFlux',
    durationSec: 16,
    img: portraitFounderImg,
    quote: '“O vídeo curto no checkout eliminou a principal dúvida dos novos assinantes.”',
  },
  {
    id: 'bv-2',
    name: 'Mateus C.',
    fullRole: 'Mateus Costa · Product Lead na Vértice',
    durationSec: 19,
    img: portraitLeadImg,
    quote: '“Implementamos em uma tarde e o tempo médio na página subiu 64%.”',
  },
  {
    id: 'bv-3',
    name: 'Rafael M.',
    fullRole: 'Rafael Moraes · Diretor Criativo na Koda',
    durationSec: 14,
    img: portraitDirectorImg,
    quote: '“Visual editorial limpo, sem distrações e com física tátil impecável.”',
  },
];

const SCREENSHOT_ITEMS = [
  {
    id: 'sc-1',
    sender: 'Camila Duarte',
    handle: '@camiladuarte · PayFlux',
    privateNote: 'camila@payflux.com.br',
    time: 'Ontem · 14:32',
    message: 'Fechamos o mês com +48% de conversão no checkout novo. O painel de métricas está no print abaixo.',
    resultImg: resultAnalyticsImg,
  },
  {
    id: 'sc-2',
    sender: 'Rafael Moraes',
    handle: '@rafael.koda · Studio Koda',
    privateNote: 'contrato #KD-4092 · R$ 18.400/mês',
    time: 'Há 2 dias · 09:18',
    message: 'Subimos a nova página no ar hoje cedo e já recebemos 19 pedidos de demonstração qualificados.',
    resultImg: resultShowcaseImg,
  },
];

const EVOLUTION_STEPS = [
  {
    day: 'Dia 01',
    title: 'Diagnóstico & Estrutura',
    metric: '1,8% conv.',
    delta: 'Base inicial',
    quote: 'Página antiga com excesso de texto e pouca prova visual gerava abandono no primeiro scroll.',
    img: portraitFounderImg,
  },
  {
    day: 'Dia 30',
    title: 'Provas Visuais Ativas',
    metric: '3,6% conv.',
    delta: '+100% evolução',
    quote: 'Inserimos retratos reais e vídeos curtos ao lado da oferta principal, dobrando os cliques.',
    img: resultShowcaseImg,
  },
  {
    day: 'Dia 90',
    title: 'Escala Consolidada',
    metric: '5,2% conv.',
    delta: '+188% acumulado',
    quote: 'Receita recorrente cresceu de forma previsível com o novo sistema de depoimentos auditados.',
    img: resultAnalyticsImg,
  },
];

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const TestimonialMediaPreview: React.FC<TestimonialMediaPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const speed = config.speed ?? '4s';
  const radius = config.radius ?? '18px';
  const isLight = theme === 'light';

  // 1. Reels Proof state
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [reelMuted, setReelMuted] = useState(true);
  const [reelSec, setReelSec] = useState(5);

  // 2. Split Video Showcase state
  const [splitIdx, setSplitIdx] = useState(0);
  const [splitPlaying, setSplitPlaying] = useState(true);
  const [splitMuted, setSplitMuted] = useState(true);
  const [splitSec, setSplitSec] = useState(6);

  // 3. Dual Proof state
  const [dualPlaying, setDualPlaying] = useState(false);
  const [dualMuted, setDualMuted] = useState(true);
  const [dualSec, setDualSec] = useState(4);
  const [dualZoomOpen, setDualZoomOpen] = useState(false);

  // 4. Video Bubbles state
  const [openBubbleIdx, setOpenBubbleIdx] = useState<number | null>(0);
  const [bubblePlaying, setBubblePlaying] = useState(true);
  const [bubbleMuted, setBubbleMuted] = useState(true);
  const [bubbleSec, setBubbleSec] = useState(4);

  // 5. Bento Photo Wall state
  const [bentoFocusIdx, setBentoFocusIdx] = useState(0);

  // 6. B&W Portrait state (mobile tap lock)
  const [bwColorActive, setBwColorActive] = useState(false);

  // 7. Before / After Slider state
  const [baPos, setBaPos] = useState(52);
  const baWrapRef = useRef<HTMLDivElement | null>(null);
  const baDraggingRef = useRef(false);

  // 8. Screenshot Proof state
  const [screenIdx, setScreenIdx] = useState(0);
  const [privacyBlur, setPrivacyBlur] = useState(true);

  // 9. Cinema PiP Modal state
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [cinemaPlaying, setCinemaPlaying] = useState(true);
  const [cinemaMuted, setCinemaMuted] = useState(true);
  const [cinemaSec, setCinemaSec] = useState(5);

  // 10. Evolution Timeline state
  const [evoIdx, setEvoIdx] = useState(2);

  // Video playback timer for Reels
  useEffect(() => {
    if (templateKey !== 'testi-reels-proof' || !reelPlaying) return;
    const total = REELS_ITEMS[activeReelIdx].durationSec;
    const timer = window.setInterval(() => {
      setReelSec((prev) => (prev + 1 >= total ? 0 : prev + 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, [templateKey, reelPlaying, activeReelIdx]);

  // Video playback timer for Split Showcase
  useEffect(() => {
    if (templateKey !== 'testi-split-video' || !splitPlaying) return;
    const total = SPLIT_QUEUE[splitIdx].durationSec;
    const timer = window.setInterval(() => {
      setSplitSec((prev) => (prev + 1 >= total ? 0 : prev + 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, [templateKey, splitPlaying, splitIdx]);

  // Video playback timer for Dual Proof
  useEffect(() => {
    if (templateKey !== 'testi-dual-proof' || !dualPlaying) return;
    const timer = window.setInterval(() => {
      setDualSec((prev) => (prev + 1 >= 18 ? 0 : prev + 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, [templateKey, dualPlaying]);

  // Video playback timer for Video Bubbles
  useEffect(() => {
    if (templateKey !== 'testi-video-bubbles' || openBubbleIdx === null || !bubblePlaying) return;
    const total = BUBBLE_VIDEOS[openBubbleIdx].durationSec;
    const timer = window.setInterval(() => {
      setBubbleSec((prev) => (prev + 1 >= total ? 0 : prev + 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, [templateKey, openBubbleIdx, bubblePlaying]);

  // Video playback timer for Cinema PiP Modal
  useEffect(() => {
    if (templateKey !== 'testi-cinema-pip' || !cinemaPlaying) return;
    const timer = window.setInterval(() => {
      setCinemaSec((prev) => (prev + 1 >= 26 ? 0 : prev + 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, [templateKey, cinemaPlaying]);

  // Escape handler for modals
  useEffect(() => {
    if (!dualZoomOpen && !cinemaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDualZoomOpen(false);
        setCinemaOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dualZoomOpen, cinemaOpen]);

  const updateBeforeAfterFromClientX = useCallback((clientX: number) => {
    const el = baWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setBaPos(Math.max(6, Math.min(94, Math.round(pct))));
  }, []);

  switch (templateKey) {
    // 1. Carrossel de Vídeos Verticais 9:16 (Reels Proof)
    case 'testi-reels-proof': {
      return (
        <div
          className="tm-reels-rail"
          style={{ ['--tm-speed' as string]: speed }}
        >
          {REELS_ITEMS.map((reel, idx) => {
            const isActive = idx === activeReelIdx;
            const pct = isActive ? Math.round((reelSec / reel.durationSec) * 100) : 0;
            return (
              <div
                key={reel.id}
                onClick={() => {
                  if (isActive) {
                    setReelPlaying((p) => !p);
                  } else {
                    setActiveReelIdx(idx);
                    setReelSec(0);
                    setReelPlaying(true);
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isActive) setReelPlaying((p) => !p);
                    else {
                      setActiveReelIdx(idx);
                      setReelSec(0);
                      setReelPlaying(true);
                    }
                  }
                }}
                aria-label={`Vídeo vertical de ${reel.name}`}
                className={`tm-reel-card ${isActive ? 'is-active' : ''}`}
              >
                <ResilientMedia
                  src={reel.img}
                  alt={reel.name}
                  fallbackLabel={reel.name}
                  className={`tm-reel-img ${isActive && reelPlaying ? 'is-playing' : ''}`}
                />
                <div className="tm-reel-scrim" />

                <div className="tm-reel-top">
                  <button
                    type="button"
                    aria-label={isActive && reelPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isActive) setReelPlaying((p) => !p);
                      else {
                        setActiveReelIdx(idx);
                        setReelSec(0);
                        setReelPlaying(true);
                      }
                    }}
                    className="tm-glass-icon-btn"
                  >
                    {isActive && reelPlaying ? (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </svg>
                    ) : (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="7 4 20 12 7 20 7 4" />
                      </svg>
                    )}
                  </button>

                  {isActive && (
                    <button
                      type="button"
                      aria-label={reelMuted ? 'Ativar áudio' : 'Silenciar áudio'}
                      onClick={(e) => {
                        e.stopPropagation();
                        const nextUnmuted = reelMuted;
                        setReelMuted(!reelMuted);
                        playFeedbackTone(nextUnmuted);
                        onToast(nextUnmuted ? `Áudio ativado · ${reel.name}` : 'Áudio silenciado');
                      }}
                      className="tm-glass-icon-btn"
                    >
                      {reelMuted ? (
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                          <line x1="23" y1="9" x2="17" y2="15" />
                          <line x1="17" y1="9" x2="23" y2="15" />
                        </svg>
                      ) : (
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        </svg>
                      )}
                    </button>
                  )}
                </div>

                <div className="tm-reel-foot">
                  <strong className="tm-reel-name">{reel.name}</strong>
                  <span className="tm-reel-role">{reel.role}</span>
                  <div className="tm-reel-progress-track">
                    <div
                      className="tm-reel-progress-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    // 2. Player Principal + Fila Lateral (Split Video Showcase)
    case 'testi-split-video': {
      const current = SPLIT_QUEUE[splitIdx];
      const pct = Math.round((splitSec / current.durationSec) * 100);
      return (
        <div
          className="tm-split-wrap"
          style={{ ['--tm-speed' as string]: speed }}
        >
          <div className="tm-split-player">
            <ResilientMedia
              src={current.img}
              alt={current.name}
              fallbackLabel={current.name}
              className={`tm-split-img ${splitPlaying ? 'is-playing' : ''}`}
            />
            <div className="tm-split-scrim" />

            <div className="tm-split-controls">
              <button
                type="button"
                aria-label={splitPlaying ? 'Pausar vídeo principal' : 'Reproduzir vídeo principal'}
                onClick={() => setSplitPlaying((p) => !p)}
                className="tm-glass-icon-btn"
              >
                {splitPlaying ? (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="7 4 20 12 7 20 7 4" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                aria-label={splitMuted ? 'Ativar áudio' : 'Silenciar áudio'}
                onClick={() => {
                  const next = splitMuted;
                  setSplitMuted(!splitMuted);
                  playFeedbackTone(next);
                }}
                className="tm-glass-icon-btn"
              >
                {splitMuted ? 'Mudo' : 'Som'}
              </button>
            </div>

            <div className="tm-split-caption">
              <p className="tm-split-quote">{current.caption}</p>
              <div className="tm-split-meta tabular-nums">
                <span>{current.name}</span>
                <span>{formatSec(splitSec)} / {current.duration}</span>
              </div>
              <div className="tm-reel-progress-track">
                <div className="tm-reel-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>

          <div className="tm-split-queue" role="tablist" aria-label="Fila de vídeos">
            {SPLIT_QUEUE.map((q, idx) => {
              const active = idx === splitIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSplitIdx(idx);
                    setSplitSec(0);
                    setSplitPlaying(true);
                  }}
                  className={`tm-queue-item ${active ? 'is-active' : ''}`}
                >
                  <ResilientMedia
                    src={q.img}
                    alt={q.name}
                    fallbackLabel={q.name}
                    className="tm-queue-avatar"
                  />
                  <div className="tm-queue-info">
                    <strong>{q.name}</strong>
                    <span>{q.role}</span>
                  </div>
                  <div className="tm-queue-right tabular-nums">
                    <strong>{q.metric}</strong>
                    <span>{q.duration}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 3. Card Híbrido Vídeo + Print de Resultado (Dual Proof)
    case 'testi-dual-proof': {
      const pct = Math.round((dualSec / 18) * 100);
      return (
        <>
          <div
            className="tm-dual-card"
            style={{ ['--tm-speed' as string]: speed }}
          >
            <div className="tm-dual-video">
              <ResilientMedia
                src={portraitFounderImg}
                alt="Camila Duarte em depoimento"
                fallbackLabel="Vídeo cliente"
                className={`tm-dual-img ${dualPlaying ? 'is-playing' : ''}`}
              />
              <div className="tm-split-scrim" />
              <div className="tm-dual-vbar">
                <button
                  type="button"
                  onClick={() => setDualPlaying((p) => !p)}
                  aria-label={dualPlaying ? 'Pausar depoimento' : 'Reproduzir depoimento'}
                  className="tm-glass-icon-btn"
                >
                  {dualPlaying ? 'Pausar' : '▶ Vídeo'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = dualMuted;
                    setDualMuted(!dualMuted);
                    playFeedbackTone(next);
                  }}
                  aria-label={dualMuted ? 'Ativar áudio' : 'Silenciar'}
                  className="tm-glass-icon-btn"
                >
                  {dualMuted ? 'Mudo' : 'Som'}
                </button>
              </div>
              <div className="tm-dual-author">
                <strong>Camila Duarte</strong>
                <span>PayFlux · {formatSec(dualSec)} / 0:18</span>
                <div className="tm-reel-progress-track">
                  <div className="tm-reel-progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDualZoomOpen(true)}
              className="tm-dual-proof-btn"
              aria-label="Ampliar print de resultado"
            >
              <ResilientMedia
                src={resultAnalyticsImg}
                alt="Print de conversão +148%"
                fallbackLabel="Resultado +148%"
                className="tm-dual-result-img"
              />
              <div className="tm-dual-proof-overlay">
                <span className="tm-glass-pill">Ampliar print</span>
              </div>
              <div className="tm-dual-proof-caption tabular-nums">
                <strong>+148% aprovação</strong>
                <span>Painel auditado em 30 dias</span>
              </div>
            </button>
          </div>

          {dualZoomOpen &&
            createPortal(
              <div
                className="tm-modal-backdrop"
                onClick={() => setDualZoomOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label="Resultado ampliado do cliente"
              >
                <div
                  className={`tm-modal-glass ${isLight ? 'is-light' : ''}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="tm-modal-head">
                    <div>
                      <strong>Camila Duarte · PayFlux</strong>
                      <span>Painel real de conversão em produção (30 dias)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDualZoomOpen(false)}
                      className="tm-modal-close"
                      aria-label="Fechar ampliação"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="tm-modal-media">
                    <ResilientMedia
                      src={resultAnalyticsImg}
                      alt="Resultado ampliado"
                      fallbackLabel="Painel PayFlux"
                      className="w-full h-full object-cover rounded-xl"
                    />
                  </div>
                </div>
              </div>,
              document.body
            )}
        </>
      );
    }

    // 4. Bolhas de Vídeo Expansíveis (Interactive Video Bubbles)
    case 'testi-video-bubbles': {
      const selected = openBubbleIdx !== null ? BUBBLE_VIDEOS[openBubbleIdx] : null;
      const pct = selected ? Math.round((bubbleSec / selected.durationSec) * 100) : 0;
      return (
        <div
          className="tm-bubbles-stage"
          style={{ ['--tm-speed' as string]: speed }}
        >
          <div className="tm-bubbles-row">
            {BUBBLE_VIDEOS.map((bv, idx) => {
              const active = openBubbleIdx === idx;
              return (
                <button
                  key={bv.id}
                  type="button"
                  aria-expanded={active}
                  onClick={() => {
                    if (active) {
                      setOpenBubbleIdx(null);
                    } else {
                      setOpenBubbleIdx(idx);
                      setBubbleSec(0);
                      setBubblePlaying(true);
                    }
                  }}
                  className={`tm-bubble-btn ${active ? 'is-active' : ''}`}
                >
                  <span className="tm-bubble-ring">
                    <ResilientMedia
                      src={bv.img}
                      alt={bv.name}
                      fallbackLabel={bv.name}
                      className="tm-bubble-avatar"
                    />
                  </span>
                  <span className="tm-bubble-label">{bv.name}</span>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="tm-bubble-expanded">
              <div className="tm-bubble-player">
                <ResilientMedia
                  src={selected.img}
                  alt={selected.fullRole}
                  fallbackLabel={selected.name}
                  className={`tm-bubble-video-img ${bubblePlaying ? 'is-playing' : ''}`}
                />
                <div className="tm-split-scrim" />
                <div className="tm-bubble-pcontrols">
                  <button
                    type="button"
                    onClick={() => setBubblePlaying((p) => !p)}
                    className="tm-glass-icon-btn"
                    aria-label={bubblePlaying ? 'Pausar' : 'Reproduzir'}
                  >
                    {bubblePlaying ? '❚❚' : '▶'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = bubbleMuted;
                      setBubbleMuted(!bubbleMuted);
                      playFeedbackTone(next);
                    }}
                    className="tm-glass-icon-btn"
                    aria-label={bubbleMuted ? 'Ativar áudio' : 'Silenciar'}
                  >
                    {bubbleMuted ? 'Mudo' : 'Som'}
                  </button>
                </div>
                <div className="tm-reel-progress-track tm-bubble-bar">
                  <div className="tm-reel-progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="tm-bubble-copy">
                <p>{selected.quote}</p>
                <div className="tm-bubble-meta">
                  <span>{selected.fullRole}</span>
                  <button
                    type="button"
                    onClick={() => setOpenBubbleIdx(null)}
                    className="tm-text-close"
                  >
                    Recolher
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // 5. Grade Bento de Fotos Reais & Relatos (Bento Photo Wall)
    case 'testi-bento-photo': {
      const stories = [
        {
          name: 'Camila Duarte',
          role: 'CEO · PayFlux',
          img: portraitFounderImg,
          quote: 'A clareza visual das provas elevou nossa confiança na primeira dobra.',
        },
        {
          name: 'Rafael Moraes',
          role: 'Dir. Criativo · Koda',
          img: portraitDirectorImg,
          quote: 'Retratos reais com contraste cirúrgico sem pesar no layout.',
        },
        {
          name: 'Mateus Costa',
          role: 'Product Lead · Vértice',
          img: portraitLeadImg,
          quote: 'Mobile e desktop respondem com a mesma precisão editorial.',
        },
      ];
      const activeStory = stories[bentoFocusIdx];

      return (
        <div className="tm-bento-wall">
          <button
            type="button"
            onClick={() => setBentoFocusIdx((i) => (i + 1) % stories.length)}
            className="tm-bento-photo-main"
            aria-label="Alternar relato em destaque"
          >
            <ResilientMedia
              src={activeStory.img}
              alt={activeStory.name}
              fallbackLabel={activeStory.name}
              className="tm-bento-img"
            />
            <div className="tm-split-scrim" />
            <div className="tm-bento-photo-copy">
              <span className="tm-verified-inline">✓ Verificado</span>
              <p>“{activeStory.quote}”</p>
              <strong>{activeStory.name} · {activeStory.role}</strong>
            </div>
          </button>

          <div className="tm-bento-side">
            <div className="tm-bento-score-box tabular-nums">
              <strong>4.9 / 5</strong>
              <span>Média em 312 avaliações reais</span>
            </div>

            <div className="tm-bento-thumbs">
              {stories.map((st, idx) => (
                <button
                  key={st.name}
                  type="button"
                  onClick={() => setBentoFocusIdx(idx)}
                  aria-label={`Ver relato de ${st.name}`}
                  className={`tm-bento-thumb ${bentoFocusIdx === idx ? 'is-active' : ''}`}
                >
                  <ResilientMedia
                    src={st.img}
                    alt={st.name}
                    fallbackLabel={st.name}
                    className="tm-bento-thumb-img"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 6. Card Editorial com Retrato P&B Dinâmico
    case 'testi-bw-portrait': {
      return (
        <div
          onClick={() => setBwColorActive((c) => !c)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setBwColorActive((c) => !c);
            }
          }}
          style={{ borderRadius: radius, ['--tm-speed' as string]: speed }}
          className={`tm-bw-card ${bwColorActive ? 'is-color' : ''}`}
        >
          <div className="tm-bw-frame">
            <ResilientMedia
              src={portraitDirectorImg}
              alt="Rafael Moraes"
              fallbackLabel="Rafael Moraes"
              className="tm-bw-img"
            />
          </div>
          <div className="tm-bw-body">
            <span className="tm-bw-kicker">Passe o cursor ou toque no retrato</span>
            <blockquote>
              “Silêncio visual e alto contraste fizeram nossa página parecer um editorial impresso de alta precisão.”
            </blockquote>
            <div className="tm-bw-author">
              <strong>Rafael Moraes</strong>
              <span>Diretor Criativo · Studio Koda</span>
            </div>
          </div>
        </div>
      );
    }

    // 7. Comparador Visual Antes & Depois com Depoimento
    case 'testi-before-after': {
      return (
        <div className="tm-ba-card">
          <div
            ref={baWrapRef}
            className="tm-ba-viewport"
            onPointerDown={(e) => {
              baDraggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateBeforeAfterFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!baDraggingRef.current) return;
              updateBeforeAfterFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              baDraggingRef.current = false;
            }}
            onPointerCancel={() => {
              baDraggingRef.current = false;
            }}
          >
            {/* Depois (Fundo nítido) */}
            <ResilientMedia
              src={resultShowcaseImg}
              alt="Interface depois do redesign"
              fallbackLabel="Depois"
              className="tm-ba-img"
            />
            <span className="tm-ba-label is-right">Depois</span>

            {/* Antes (Camada recortada) */}
            <div
              className="tm-ba-before-layer"
              style={{ clipPath: `inset(0 ${100 - baPos}% 0 0)` }}
            >
              <ResilientMedia
                src={resultShowcaseImg}
                alt="Interface antes do redesign"
                fallbackLabel="Antes"
                className="tm-ba-img is-before-filter"
              />
              <span className="tm-ba-label is-left">Antes</span>
            </div>

            {/* Divisor arrastável */}
            <div
              className="tm-ba-divider"
              style={{ left: `${baPos}%` }}
              aria-hidden="true"
            >
              <span className="tm-ba-handle">⇆</span>
            </div>
          </div>

          <input
            type="range"
            min={6}
            max={94}
            value={baPos}
            onChange={(e) => setBaPos(Number(e.target.value))}
            aria-label="Comparar antes e depois"
            className="tm-ba-range"
          />

          <div className="tm-ba-footer">
            <ResilientMedia
              src={portraitFounderImg}
              alt="Camila Duarte"
              fallbackLabel="Camila Duarte"
              className="tm-ba-avatar"
            />
            <div className="tm-ba-quote">
              <p>“Saímos de 2,1% para 5,2% de conversão na primeira semana.”</p>
              <span>Camila Duarte · CEO PayFlux</span>
            </div>
          </div>
        </div>
      );
    }

    // 8. Galeria de Prints Verificados (Screenshot Proof)
    case 'testi-screenshot-proof': {
      const current = SCREENSHOT_ITEMS[screenIdx];
      return (
        <div className="tm-screen-card">
          <div className="tm-screen-top">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-primary)]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span>Feedback Verificado</span>
            </div>

            <button
              type="button"
              onClick={() => setPrivacyBlur((b) => !b)}
              className="tm-screen-toggle"
            >
              {privacyBlur ? 'Mostrar dados' : 'Proteger dados'}
            </button>
          </div>

          <div className="tm-screen-body">
            <div className="tm-screen-sender">
              <div className="tm-screen-id">
                <strong>{current.sender}</strong>
                <span className={privacyBlur ? 'tm-blur-sensitive' : ''}>
                  {current.privateNote}
                </span>
              </div>
              <span className="tm-screen-time tabular-nums">{current.time}</span>
            </div>

            <p className="tm-screen-msg">“{current.message}”</p>

            <div className="tm-screen-attach">
              <ResilientMedia
                src={current.resultImg}
                alt={`Print de ${current.sender}`}
                fallbackLabel="Print Verificado"
                className="tm-screen-img"
              />
            </div>
          </div>

          <div className="tm-screen-tabs">
            {SCREENSHOT_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreenIdx(idx)}
                className={`tm-screen-tab ${screenIdx === idx ? 'is-active' : ''}`}
              >
                {item.sender}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 9. Mini-Player Picture-in-Picture (Cinema Modal)
    case 'testi-cinema-pip': {
      const pct = Math.round((cinemaSec / 26) * 100);
      return (
        <>
          <div
            className="tm-pip-card"
            style={{ ['--tm-speed' as string]: speed }}
          >
            <div className="tm-pip-thumb">
              <ResilientMedia
                src={portraitLeadImg}
                alt="Mateus Costa"
                fallbackLabel="Vídeo PiP"
                className="tm-pip-img"
              />
              <span className="tm-pip-dur tabular-nums">0:26</span>
            </div>

            <div className="tm-pip-info">
              <span className="tm-bw-kicker">Caso em vídeo</span>
              <strong>Como a Vértice escalou 3,4x</strong>
              <p>Mateus Costa mostra os bastidores da página em produção.</p>
              <button
                type="button"
                onClick={() => {
                  setCinemaOpen(true);
                  setCinemaPlaying(true);
                }}
                className="tm-pip-open-btn"
              >
                <span>▶ Modo Cinema</span>
              </button>
            </div>
          </div>

          {cinemaOpen &&
            createPortal(
              <div
                className="tm-modal-backdrop"
                onClick={() => setCinemaOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label="Player modo cinema"
              >
                <div
                  className={`tm-modal-glass tm-cinema-modal ${isLight ? 'is-light' : ''}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="tm-modal-head">
                    <div>
                      <strong>Mateus Costa · Vértice</strong>
                      <span>Depoimento em vídeo · Modo Cinema</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCinemaOpen(false)}
                      className="tm-modal-close"
                      aria-label="Fechar modo cinema"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="tm-cinema-stage">
                    <ResilientMedia
                      src={portraitLeadImg}
                      alt="Mateus Costa falando"
                      fallbackLabel="Vídeo Mateus Costa"
                      className={`tm-cinema-img ${cinemaPlaying ? 'is-playing' : ''}`}
                    />
                    <div className="tm-split-scrim" />

                    <div className="tm-cinema-overlay">
                      <p className="tm-cinema-caption">
                        “Substituímos seções genéricas por provas visuais foscas e o retorno veio na primeira semana.”
                      </p>
                      <div className="tm-cinema-bar">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCinemaPlaying((p) => !p)}
                            className="tm-glass-icon-btn"
                          >
                            {cinemaPlaying ? 'Pausar' : '▶ Tocar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = cinemaMuted;
                              setCinemaMuted(!cinemaMuted);
                              playFeedbackTone(next);
                            }}
                            className="tm-glass-icon-btn"
                          >
                            {cinemaMuted ? 'Mudo' : 'Som'}
                          </button>
                          <span className="text-[11px] text-white/80 tabular-nums">
                            {formatSec(cinemaSec)} / 0:26
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCinemaOpen(false);
                            onToast('Abrindo estudo de caso completo da Vértice.');
                          }}
                          className="tm-cinema-cta"
                        >
                          Ver caso completo →
                        </button>
                      </div>
                      <div className="tm-reel-progress-track">
                        <div className="tm-reel-progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>,
              document.body
            )}
        </>
      );
    }

    // 10. Timeline Visual de Evolução do Cliente
    case 'testi-evolution-timeline': {
      const step = EVOLUTION_STEPS[evoIdx];
      return (
        <div className="tm-evo-card">
          <div className="tm-evo-steps" role="tablist" aria-label="Marcos de evolução">
            <div className="tm-evo-beam" aria-hidden="true">
              <div
                className="tm-evo-beam-fill"
                style={{ width: `${(evoIdx / (EVOLUTION_STEPS.length - 1)) * 100}%` }}
              />
            </div>

            {EVOLUTION_STEPS.map((s, idx) => {
              const active = idx === evoIdx;
              const passed = idx <= evoIdx;
              return (
                <button
                  key={s.day}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setEvoIdx(idx)}
                  className={`tm-evo-step ${active ? 'is-active' : ''} ${passed ? 'is-passed' : ''}`}
                >
                  <span className="tm-evo-dot" />
                  <span className="tabular-nums">{s.day}</span>
                </button>
              );
            })}
          </div>

          <div className="tm-evo-panel">
            <div className="tm-evo-media">
              <ResilientMedia
                src={step.img}
                alt={step.title}
                fallbackLabel={step.day}
                className="tm-evo-img"
              />
            </div>
            <div className="tm-evo-copy">
              <div className="tm-evo-kpis tabular-nums">
                <strong>{step.metric}</strong>
                <span>{step.delta}</span>
              </div>
              <strong className="tm-evo-title">{step.title}</strong>
              <p className="tm-evo-quote">“{step.quote}”</p>
            </div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
