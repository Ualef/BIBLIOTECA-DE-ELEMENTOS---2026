import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface ScrollPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

export const ScrollPreview: React.FC<ScrollPreviewProps> = ({
  templateKey,
  config,
  onToast,
}) => {
  const intensity = config.intensity ?? 'medium';
  const radius = config.radius ?? '16px';
  const speed = config.speed;

  switch (templateKey) {
    case 'scroll-lenis-smooth':
      return <LenisSmoothPreview speed={speed} intensity={intensity} onToast={onToast} />;
    case 'scroll-velocity-glint':
      return <VelocityGlintPreview speed={speed} intensity={intensity} />;
    case 'scroll-specular-progress':
      return <SpecularProgressPreview intensity={intensity} />;
    case 'scroll-blur-reveal':
      return <BlurStaggerRevealPreview speed={speed} intensity={intensity} />;
    case 'scroll-horizontal-track':
      return <StickyHorizontalPreview radius={radius} intensity={intensity} />;
    case 'scroll-top-ring':
      return <ScrollToTopRingPreview intensity={intensity} onToast={onToast} />;
    case 'scroll-text-fill':
      return <ScrollTextFillPreview intensity={intensity} />;
    case 'scroll-parallax-layers':
      return <ParallaxLayersPreview radius={radius} intensity={intensity} />;
    case 'scroll-scale-frame':
      return <ScaleToFramePreview intensity={intensity} />;
    case 'scroll-sticky-narrative':
      return <StickyNarrativePreview radius={radius} intensity={intensity} />;
    case 'scroll-chapter-spy':
      return <ChapterSpyLiquidPreview intensity={intensity} />;
    case 'scroll-mask-wipe':
      return <MaskWipePreview radius={radius} intensity={intensity} />;
    default:
      return null;
  }
};

/* 1. Rolagem Suave com Inércia (Lenis Smooth Scroll) */
const LenisSmoothPreview: React.FC<{
  speed?: string;
  intensity: 'subtle' | 'medium' | 'strong';
  onToast: (msg: string) => void;
}> = ({ speed, intensity, onToast }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const targetYRef = useRef(0);
  const currentYRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [activeAnchor, setActiveAnchor] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  const durationSec = parseFloat(speed ?? '1.4') || 1.4;
  const damping = intensity === 'strong' ? 0.065 : intensity === 'subtle' ? 0.16 : 0.095;

  const updateScrollState = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.max(0, (el.scrollTop / max) * 100));
    setScrollPct(Math.round(pct));
    if (pct < 34) setActiveAnchor(0);
    else if (pct < 72) setActiveAnchor(1);
    else setActiveAnchor(2);
  }, []);

  const stepAnimation = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const diff = targetYRef.current - currentYRef.current;
    if (Math.abs(diff) < 0.35) {
      currentYRef.current = targetYRef.current;
      el.scrollTop = currentYRef.current;
      updateScrollState();
      rafRef.current = null;
      return;
    }
    currentYRef.current += diff * damping;
    el.scrollTop = currentYRef.current;
    updateScrollState();
    rafRef.current = requestAnimationFrame(stepAnimation);
  }, [damping, updateScrollState]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    if (max <= 0) return;

    const atTop = targetYRef.current <= 0 && e.deltaY < 0;
    const atBottom = targetYRef.current >= max && e.deltaY > 0;
    if (atTop || atBottom) return;

    e.preventDefault();
    e.stopPropagation();
    if (!rafRef.current) {
      currentYRef.current = el.scrollTop;
      targetYRef.current = el.scrollTop;
    }
    targetYRef.current = Math.max(0, Math.min(max, targetYRef.current + e.deltaY * 0.9));
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(stepAnimation);
    }
  };

  const scrollToSection = (index: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const targetEl = el.querySelector<HTMLElement>(`[data-lenis-sec="${index}"]`);
    if (!targetEl) return;
    currentYRef.current = el.scrollTop;
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    targetYRef.current = Math.min(max, Math.max(0, targetEl.offsetTop - 44));
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(stepAnimation);
    }
    onToast(`Lenis · deslizando para Seção 0${index + 1}`);
  };

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <div className="scr-anchor-row">
          {['01 · Motor', '02 · Curva', '03 · Âncora'].map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => scrollToSection(idx)}
              className={`scr-chip-btn ${activeAnchor === idx ? 'is-active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="scr-mono-pill tabular-nums">
          {durationSec.toFixed(1)}s · {scrollPct}%
        </span>
      </div>

      <div
        ref={viewportRef}
        className="scr-viewport"
        onWheel={handleWheel}
        onScroll={() => {
          if (!rafRef.current && viewportRef.current) {
            currentYRef.current = viewportRef.current.scrollTop;
            targetYRef.current = viewportRef.current.scrollTop;
            updateScrollState();
          }
        }}
      >
        <div className="scr-lenis-stack">
          <div className="scr-block-card" data-lenis-sec="0">
            <span className="scr-kicker">01 · INÉRCIA EXPONENCIAL</span>
            <strong>Role aqui dentro com o mouse ou clique nas âncoras</strong>
            <p>
              Desaceleração exponencial calibrada em {durationSec.toFixed(1)}s simulando o motor físico do Lenis a 60/120fps.
            </p>
          </div>
          <div className="scr-block-card" data-lenis-sec="1">
            <span className="scr-kicker">02 · ZERO TRAVAMENTOS</span>
            <strong>Sincronização com Navbar e Dock Mobile</strong>
            <p>
              Cliques em links internos deslizam com compensação de topo sem saltos bruscos nativos.
            </p>
          </div>
          <div className="scr-block-card" data-lenis-sec="2">
            <span className="scr-kicker">03 · DATA-LENIS-PREVENT</span>
            <strong>Controle total em caixas internas</strong>
            <p>
              Áreas com rolagem própria preservam comportamento isolado e fluido no desktop e toque.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. Reflexo na Borda Reativo à Velocidade (Velocity-Reactive Glint) */
const VelocityGlintPreview: React.FC<{
  speed?: string;
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ speed, intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const lastScrollTop = useRef(0);
  const targetBoostRef = useRef(0);
  const currentBoostRef = useRef(0);
  const baseDur = parseFloat(speed ?? '3.6') || 3.6;
  const sens = intensity === 'strong' ? 0.34 : intensity === 'subtle' ? 0.14 : 0.22;
  const [dynDuration, setDynDuration] = useState(baseDur);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      currentBoostRef.current += (targetBoostRef.current - currentBoostRef.current) * 0.12;
      targetBoostRef.current *= 0.89;
      const nextDur = Math.max(0.75, baseDur / (1 + currentBoostRef.current));
      setDynDuration((prev) => (Math.abs(prev - nextDur) > 0.03 ? nextDur : prev));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [baseDur]);

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const delta = Math.abs(el.scrollTop - lastScrollTop.current);
    lastScrollTop.current = el.scrollTop;
    targetBoostRef.current = Math.min(8, Math.max(targetBoostRef.current, delta * sens));
  };

  return (
    <div
      className="scr-frame"
      style={{ '--vel-duration': `${dynDuration.toFixed(2)}s` } as React.CSSProperties}
    >
      <div className="scr-topbar">
        <span className="scr-hint">Role rápido para acelerar o reflexo ↓</span>
        <span className="scr-mono-pill tabular-nums">
          Giro: {dynDuration.toFixed(2)}s
        </span>
      </div>

      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-vel-stack">
          {[
            { tag: 'DÍNAMO 01', title: 'Borda Especular Reativa', desc: 'Quanto maior o impulso do scroll, mais rápido o feixe percorre o contorno.' },
            { tag: 'DÍNAMO 02', title: 'Retorno Amortecido', desc: 'Ao parar de rolar, a velocidade retorna gradualmente ao ritmo base.' },
            { tag: 'DÍNAMO 03', title: 'Sincronia Global', desc: 'Conecta botões, cards Bento e navbar em uma única variável CSS.' },
          ].map((card) => (
            <div key={card.tag} className="scr-vel-card">
              <span className="scr-kicker">{card.tag}</span>
              <strong>{card.title}</strong>
              <p>{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 3. Barra de Progresso de Leitura Especular (Specular Top Progress) */
const SpecularProgressPreview: React.FC<{
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(Math.min(1, Math.max(0, el.scrollTop / max)));
  };

  const glowSize = intensity === 'strong' ? '16px' : intensity === 'subtle' ? '6px' : '11px';

  return (
    <div className="scr-frame">
      <div className="scr-spec-bar-track" aria-hidden="true">
        <span
          className="scr-spec-bar-fill"
          style={
            {
              transform: `scaleX(${progress})`,
              '--sp-glow': glowSize,
            } as React.CSSProperties
          }
        />
      </div>
      <div className="scr-topbar">
        <span className="scr-hint">Role o artigo abaixo ↓</span>
        <span className="scr-mono-pill tabular-nums">Leitura · {Math.round(progress * 100)}%</span>
      </div>

      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-article-stack">
          <div className="scr-article-block">
            <span className="scr-kicker">CAPÍTULO 01</span>
            <h4>Precisão de 2px no topo absoluto</h4>
            <p>
              O filete utiliza transform: scaleX() em GPU sem disparar reflows de layout a cada frame de rolagem.
            </p>
          </div>
          <div className="scr-article-block">
            <span className="scr-kicker">CAPÍTULO 02</span>
            <h4>Ponta luminosa adaptável ao tema</h4>
            <p>
              No tema escuro ou claro e na Minha Sessão, a barra herda automaticamente a cor especular selecionada.
            </p>
          </div>
          <div className="scr-article-block">
            <span className="scr-kicker">CAPÍTULO 03</span>
            <h4>Feedback discreto em páginas longas</h4>
            <p>
              Permite que o visitante acompanhe o progresso da leitura mesmo quando a navbar principal se retrai.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 4. Revelação Cinematográfica com Desfoque (Blur-to-Sharp Stagger Reveal) */
const BlurStaggerRevealPreview: React.FC<{
  speed?: string;
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ speed, intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [visibleSet, setVisibleSet] = useState<Set<number>>(() => new Set([0]));
  const [cycleKey, setCycleKey] = useState(0);

  const blurPx = intensity === 'strong' ? '10px' : intensity === 'subtle' ? '3px' : '6px';
  const dur = speed ?? '0.7s';

  useEffect(() => {
    const root = viewportRef.current;
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-blur-idx]'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.blurIdx);
            setVisibleSet((prev) => {
              if (prev.has(idx)) return prev;
              const next = new Set(prev);
              next.add(idx);
              return next;
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { root, threshold: 0.25 }
    );
    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [cycleKey]);

  const handleReset = () => {
    if (viewportRef.current) viewportRef.current.scrollTop = 0;
    setVisibleSet(new Set([0]));
    setCycleKey((k) => k + 1);
  };

  return (
    <div
      className="scr-frame"
      style={
        {
          '--rev-blur': blurPx,
          '--rev-dur': dur,
        } as React.CSSProperties
      }
    >
      <div className="scr-topbar">
        <span className="scr-hint">Role para revelar em foco ↓</span>
        <button type="button" className="scr-chip-btn is-active" onClick={handleReset}>
          Reiniciar
        </button>
      </div>

      <div ref={viewportRef} className="scr-viewport">
        <div className="scr-blur-stack">
          {[
            { num: '01', title: 'Entrada inicial', desc: 'Bloco visível com foco total e borda sutil.' },
            { num: '02', title: 'Desfoque progressivo', desc: 'Emerge de blur + translateY(24px) com atraso de 90ms.' },
            { num: '03', title: 'Cascata Bento', desc: 'Cards vizinhos sincronizados via IntersectionObserver.' },
            { num: '04', title: 'Contraste calibrado', desc: 'Respeita prefers-reduced-motion automaticamente.' },
          ].map((item, idx) => (
            <div
              key={`${cycleKey}-${item.num}`}
              data-blur-idx={idx}
              className={`scr-reveal-card ${visibleSet.has(idx) ? 'is-visible' : ''}`}
              style={{ '--reveal-delay': `${(idx % 2) * 90}ms` } as React.CSSProperties}
            >
              <span className="scr-kicker">CARD {item.num}</span>
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 5. Galeria Horizontal Guiada por Rolagem Vertical (Sticky Horizontal Track) */
const StickyHorizontalPreview: React.FC<{
  radius?: string;
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ radius, intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [translateX, setTranslateX] = useState(0);

  const handleScroll = useCallback(() => {
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return;
    const scrollable = Math.max(1, vp.scrollHeight - vp.clientHeight);
    const p = Math.min(1, Math.max(0, vp.scrollTop / scrollable));
    const maxShift = Math.max(0, track.scrollWidth - vp.clientWidth + 28);
    setProgress(p);
    setTranslateX(-p * maxShift);
  }, []);

  useEffect(() => {
    handleScroll();
  }, [handleScroll]);

  const cards = [
    { id: '01', title: 'Tokens Calibrados', desc: 'Superfícies foscas com contraste otimizado.' },
    { id: '02', title: 'Bordas Especulares', desc: 'Reflexo cônico de 1.5px sem pesar em GPU.' },
    { id: '03', title: 'Física de Rolagem', desc: 'Scroll vertical guiando trilha lateral.' },
    { id: '04', title: 'Conversão Tátil', desc: 'Snap automático e fluido em telas touch.' },
  ];

  const glowOp = intensity === 'strong' ? '0.95' : intensity === 'subtle' ? '0.45' : '0.75';

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <span className="scr-hint">Role verticalmente para deslizar lateralmente ↓</span>
        <span className="scr-mono-pill tabular-nums">{Math.round(progress * 100)}%</span>
      </div>

      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-h-scroll-space">
          <div className="scr-h-sticky">
            <div
              ref={trackRef}
              className="scr-h-track"
              style={{ transform: `translate3d(${translateX.toFixed(1)}px, 0, 0)` }}
            >
              {cards.map((c) => (
                <article
                  key={c.id}
                  className="scr-h-card"
                  style={{ borderRadius: radius ?? '18px' }}
                >
                  <span className="scr-kicker">{c.id}</span>
                  <strong>{c.title}</strong>
                  <p>{c.desc}</p>
                </article>
              ))}
            </div>
            <div className="scr-h-meter">
              <span style={{ width: `${Math.max(8, progress * 100)}%`, opacity: glowOp }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 6. Botão "Voltar ao Topo" com Anel de Progresso (Scroll-to-Top Ring) */
const ScrollToTopRingPreview: React.FC<{
  intensity: 'subtle' | 'medium' | 'strong';
  onToast: (msg: string) => void;
}> = ({ intensity, onToast }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [pct, setPct] = useState(0);
  const [scrollTopVal, setScrollTopVal] = useState(0);

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setScrollTopVal(el.scrollTop);
    setPct(Math.min(100, Math.max(0, (el.scrollTop / max) * 100)));
  };

  const scrollToTop = () => {
    viewportRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    onToast('Voltando suavemente ao topo!');
  };

  const ringAlpha = intensity === 'strong' ? '1' : intensity === 'subtle' ? '0.6' : '0.92';

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <span className="scr-hint">Role para revelar o anel no canto ↓</span>
        <span className="scr-mono-pill tabular-nums">{Math.round(pct)}%</span>
      </div>

      <div className="scr-viewport-wrap">
        <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
          <div className="scr-article-stack">
            <div className="scr-article-block">
              <span className="scr-kicker">INÍCIO DA PÁGINA</span>
              <h4>Anel de progresso em tempo real</h4>
              <p>Continue rolando para ver o botão surgir no canto inferior esquerdo com borda preenchida.</p>
            </div>
            <div className="scr-article-block">
              <span className="scr-kicker">MEIO DA PÁGINA</span>
              <h4>Simetria com widgets flutuantes</h4>
              <p>Posicionado em left: 20px para conviver em harmonia com o botão do WhatsApp na direita.</p>
            </div>
            <div className="scr-article-block">
              <span className="scr-kicker">BASE DA PÁGINA</span>
              <h4>Clique no botão circular abaixo</h4>
              <p>Dispara retorno suave para o topo com suporte automático ao Lenis ou scrollTo nativo.</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`scr-top-ring-btn ${scrollTopVal > 52 ? 'is-visible' : ''}`}
          onClick={scrollToTop}
          aria-label="Voltar ao topo"
          style={
            {
              '--scroll-pct': `${pct.toFixed(1)}%`,
              '--ring-a': ringAlpha,
            } as React.CSSProperties
          }
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

/* 7. Texto com Iluminação Progressiva (Scroll Text Fill Reveal) */
const ScrollTextFillPreview: React.FC<{
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0.18);

  const words = [
    'Interfaces',
    'escuras',
    'ganham',
    'profundidade',
    'real',
    'quando',
    'cada',
    'palavra',
    'acende',
    'no',
    'ritmo',
    'exato',
    'da',
    'leitura.',
  ];

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(Math.min(1, Math.max(0.08, el.scrollTop / max)));
  };

  const baseOpacity = intensity === 'strong' ? 0.14 : intensity === 'subtle' ? 0.34 : 0.22;

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <span className="scr-hint">Role para acender a frase ↓</span>
        <span className="scr-mono-pill tabular-nums">{Math.round(progress * 100)}%</span>
      </div>
      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-text-fill-space">
          <div className="scr-text-fill-sticky">
            <span className="scr-kicker">MANIFESTO DE LEITURA</span>
            <p className="scr-text-fill-copy">
              {words.map((word, idx) => {
                const start = idx / words.length;
                const end = (idx + 1.4) / words.length;
                const local = Math.min(1, Math.max(0, (progress - start) / Math.max(0.01, end - start)));
                const op = baseOpacity + local * (1 - baseOpacity);
                return (
                  <span key={`${word}-${idx}`} style={{ opacity: op.toFixed(2) }}>
                    {word}{' '}
                  </span>
                );
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 8. Parallax em Camadas Profundas (Multi-Layer Scroll Parallax) */
const ParallaxLayersPreview: React.FC<{
  radius?: string;
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ radius, intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  const amp = intensity === 'strong' ? 1.45 : intensity === 'subtle' ? 0.65 : 1;

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(el.scrollTop / max);
  };

  const shiftBack = (progress - 0.5) * -36 * amp;
  const shiftMid = (progress - 0.5) * 18 * amp;
  const shiftFront = (progress - 0.5) * 44 * amp;

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <span className="scr-hint">Role para mover planos em 3 profundidades ↓</span>
        <span className="scr-mono-pill tabular-nums">GPU · 3 camadas</span>
      </div>
      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-parallax-space">
          <div className="scr-parallax-sticky">
            <div
              className="scr-plx-grid"
              style={{ transform: `translate3d(0, ${shiftBack.toFixed(1)}px, 0)` }}
            />
            <div
              className="scr-plx-back-card"
              style={{
                borderRadius: radius ?? '16px',
                transform: `translate3d(0, ${(shiftMid * -0.7).toFixed(1)}px, 0)`,
              }}
            >
              <span>CAMADA 01 · BASE FOSCA</span>
            </div>
            <div
              className="scr-plx-focus-card"
              style={{
                borderRadius: radius ?? '16px',
                transform: `translate3d(0, ${shiftMid.toFixed(1)}px, 0)`,
              }}
            >
              <span className="scr-kicker">CAMADA 02 · VITRINE</span>
              <strong>Parallax 60fps</strong>
              <p>Deslocamento em eixo Z simulado com translate3d puro.</p>
            </div>
            <div
              className="scr-plx-float-pill"
              style={{ transform: `translate3d(0, ${shiftFront.toFixed(1)}px, 0)` }}
            >
              +28% profundidade
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 9. Zoom Cinematográfico de Vitrine (Scroll Scale-to-Frame Hero) */
const ScaleToFramePreview: React.FC<{
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(Math.min(1, Math.max(0, el.scrollTop / max)));
  };

  const minScale = intensity === 'strong' ? 0.76 : intensity === 'subtle' ? 0.9 : 0.83;
  const scale = minScale + progress * (1 - minScale);
  const frameR = Math.round(26 - progress * 14);

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <span className="scr-hint">Role para expandir a vitrine ↓</span>
        <span className="scr-mono-pill tabular-nums">Escala · {Math.round(scale * 100)}%</span>
      </div>
      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-scale-space">
          <div className="scr-scale-sticky">
            <div
              className="scr-scale-card"
              style={{
                transform: `scale(${scale.toFixed(3)})`,
                borderRadius: `${frameR}px`,
              }}
            >
              <span className="scr-kicker">ENQUADRAMENTO DINÂMICO</span>
              <strong>Vitrine em Expansão</strong>
              <p>De janela compacta até quadro completo no centro da tela.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 10. Narrativa Split com Card Fixo (Sticky Split Storytelling) */
const StickyNarrativePreview: React.FC<{
  radius?: string;
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ radius, intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      num: '01',
      title: 'Arquitetura Fosca',
      desc: 'Blocos em #141417 com hierarquia de contraste calibrada.',
      metric: '99.4% legibilidade',
    },
    {
      num: '02',
      title: 'Borda Especular 1.5px',
      desc: 'Feixe contínuo destaca o painel fixo durante a leitura.',
      metric: '60fps GPU',
    },
    {
      num: '03',
      title: 'Fechamento Guiado',
      desc: 'Cada etapa muda o showcase lateral em sincronia com o scroll.',
      metric: '+38% retenção',
    },
  ];

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const p = el.scrollTop / max;
    if (p < 0.34) setActiveStep(0);
    else if (p < 0.72) setActiveStep(1);
    else setActiveStep(2);
  };

  const jumpToStep = (idx: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    el.scrollTo({ top: idx === 0 ? 0 : idx === 1 ? max * 0.5 : max, behavior: 'smooth' });
    setActiveStep(idx);
  };

  const current = steps[activeStep];
  const peakA = intensity === 'strong' ? '1' : intensity === 'subtle' ? '0.5' : '0.85';

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <span className="scr-hint">Role as etapas à esquerda ↓</span>
        <span className="scr-mono-pill tabular-nums">Etapa 0{activeStep + 1}/03</span>
      </div>
      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-split-grid">
          <div className="scr-split-steps">
            {steps.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                onClick={() => jumpToStep(idx)}
                className={`scr-split-step ${activeStep === idx ? 'is-active' : ''}`}
              >
                <span className="scr-kicker">PASSO {s.num}</span>
                <strong>{s.title}</strong>
                <p>{s.desc}</p>
              </button>
            ))}
          </div>
          <div className="scr-split-sticky-col">
            <div
              className="scr-split-showcase"
              style={
                {
                  borderRadius: radius ?? '16px',
                  '--ss-peak': peakA,
                } as React.CSSProperties
              }
            >
              <span className="scr-kicker">SHOWCASE {current.num}</span>
              <strong>{current.title}</strong>
              <p>{current.desc}</p>
              <span className="scr-mono-pill">{current.metric}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 11. Índice Flutuante de Capítulos (Scroll Chapter Spy Liquid Pill) */
const ChapterSpyLiquidPreview: React.FC<{
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const chapters = ['Intro', 'Motor', 'Prova', 'Oferta'];

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const p = el.scrollTop / max;
    const idx = Math.min(chapters.length - 1, Math.floor(p * chapters.length * 0.99));
    setActive(idx);
  };

  const scrollToChapter = (idx: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const target = el.querySelector<HTMLElement>(`[data-chap="${idx}"]`);
    if (!target) return;
    el.scrollTo({ top: Math.max(0, target.offsetTop - 48), behavior: 'smooth' });
  };

  const blurVal = intensity === 'strong' ? '22px' : intensity === 'subtle' ? '12px' : '18px';

  return (
    <div className="scr-frame">
      <div className="scr-viewport-wrap">
        <div className="scr-spy-pill-bar" style={{ '--spy-blur': blurVal } as React.CSSProperties}>
          {chapters.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => scrollToChapter(idx)}
              className={`scr-spy-btn ${active === idx ? 'is-active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div ref={viewportRef} className="scr-viewport is-padded-top" onScroll={handleScroll}>
          <div className="scr-article-stack">
            {chapters.map((label, idx) => (
              <div key={label} data-chap={idx} className="scr-article-block">
                <span className="scr-kicker">SEÇÃO 0{idx + 1} · {label.toUpperCase()}</span>
                <h4>Capítulo {label} em destaque</h4>
                <p>
                  A cápsula Liquid Glass flutuante acima detecta automaticamente esta seção e permite navegar com um toque.
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 12. Revelação por Cortina / Máscara (Scroll Mask Wipe Reveal) */
const MaskWipePreview: React.FC<{
  radius?: string;
  intensity: 'subtle' | 'medium' | 'strong';
}> = ({ radius, intensity }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0.18);

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(Math.min(1, Math.max(0.05, el.scrollTop / max)));
  };

  const topInset = Math.max(0, Math.round((1 - progress) * 78));
  const beamAlpha = intensity === 'strong' ? '1' : intensity === 'subtle' ? '0.45' : '0.85';

  return (
    <div className="scr-frame">
      <div className="scr-topbar">
        <span className="scr-hint">Role para abrir a cortina ↓</span>
        <span className="scr-mono-pill tabular-nums">Cortina · {Math.round(progress * 100)}%</span>
      </div>
      <div ref={viewportRef} className="scr-viewport" onScroll={handleScroll}>
        <div className="scr-wipe-space">
          <div className="scr-wipe-sticky">
            <div className="scr-wipe-shell" style={{ borderRadius: radius ?? '16px' }}>
              <div className="scr-wipe-under">
                <span className="scr-kicker">CAMADA OCULTA</span>
                <strong>Continue rolando para revelar</strong>
              </div>
              <div
                className="scr-wipe-reveal"
                style={{
                  clipPath: `inset(${topInset}% 0% 0% 0% round ${radius ?? '16px'})`,
                }}
              >
                <span className="scr-kicker">INTERIOR REVELADO</span>
                <strong>Interface Desbloqueada</strong>
                <p>Cortina suave via clip-path inset sincronizada à rolagem.</p>
                <span
                  className="scr-wipe-scanline"
                  style={{ top: `${topInset}%`, opacity: beamAlpha }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
