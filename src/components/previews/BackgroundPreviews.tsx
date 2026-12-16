import React, { useCallback, useEffect, useRef } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface BackgroundPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

export const BackgroundPreview: React.FC<BackgroundPreviewProps> = ({
  templateKey,
  config,
  onToast,
}) => {
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSpotlightMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--bg-x', `${cx - rect.left}px`);
      el.style.setProperty('--bg-y', `${cy - rect.top}px`);
    });
  }, []);

  const alphaScale = { subtle: 0.55, medium: 1, strong: 1.55 }[intensity];

  const renderForeground = (label: string, glass = false) => (
    <div className={`bg-demo-foreground ${glass ? 'is-glass' : ''}`}>
      <span className="bg-demo-title">{label}</span>
      <button
        type="button"
        className="bg-demo-btn"
        onClick={() => onToast('Clique desbloqueado sobre o plano de fundo!')}
      >
        Testar clique
      </button>
    </div>
  );

  switch (templateKey) {
    case 'bg-fade-grid':
      return (
        <div
          className="bg-preview-root"
          style={{ '--bg-alpha': alphaScale } as React.CSSProperties}
        >
          <div className="bg-layer bg-fade-grid-layer" aria-hidden="true" />
          {renderForeground('Fade Grid · 1px')}
        </div>
      );

    case 'bg-breathing-dots':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '7s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-breathing-dots-layer" aria-hidden="true">
            <span className="dot-wave-mask" />
          </div>
          {renderForeground('Breathing Dot Matrix')}
        </div>
      );

    case 'bg-cursor-spotlight': {
      const spotSize = { subtle: '140px', medium: '190px', strong: '250px' }[intensity];
      return (
        <div
          ref={stageRef}
          className="bg-preview-root"
          onPointerMove={handleSpotlightMove}
          onPointerDown={handleSpotlightMove}
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spot': spotSize,
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-cursor-spotlight-layer" aria-hidden="true" />
          {renderForeground('Mova o cursor ou toque')}
        </div>
      );
    }

    case 'bg-light-beams':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '14s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-light-beams-layer" aria-hidden="true">
            <span className="beam b1" />
            <span className="beam b2" />
            <span className="beam b3" />
          </div>
          {renderForeground('Subtle Light Beams')}
        </div>
      );

    case 'bg-aurora-liquid':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '18s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-aurora-liquid-layer" aria-hidden="true">
            <span className="aurora-blob ab1" />
            <span className="aurora-blob ab2" />
            <span className="aurora-blob ab3" />
          </div>
          {renderForeground('Aurora Liquid Glass', true)}
        </div>
      );

    case 'bg-circuit-grid':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '5.5s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-circuit-grid-layer" aria-hidden="true">
            <span className="c-pulse cp-h1" />
            <span className="c-pulse cp-h2" />
            <span className="c-pulse cp-v1" />
            <span className="c-pulse cp-v2" />
          </div>
          {renderForeground('Animated Circuit Grid')}
        </div>
      );

    case 'bg-horizon-rim':
      return (
        <div
          className="bg-preview-root"
          style={{ '--bg-alpha': alphaScale } as React.CSSProperties}
        >
          <div className="bg-layer bg-horizon-rim-layer" aria-hidden="true">
            <span className="horizon-arc" />
          </div>
          {renderForeground('Planet Rim Light')}
        </div>
      );

    case 'bg-monolith-slit':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '7s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-monolith-slit-layer" aria-hidden="true">
            <span className="slit-glow" />
            <span className="slit-core" />
          </div>
          {renderForeground('Monolith Light Slit')}
        </div>
      );

    case 'bg-anodized-grain':
      return (
        <div
          className="bg-preview-root"
          style={{ '--bg-alpha': alphaScale } as React.CSSProperties}
        >
          <div className="bg-layer bg-anodized-grain-layer" aria-hidden="true">
            <span className="grain-texture" />
          </div>
          {renderForeground('Anodized Matte Grain')}
        </div>
      );

    case 'bg-concentric-rings':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '8s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-concentric-rings-layer" aria-hidden="true">
            <span className="aura-ring r1" />
            <span className="aura-ring r2" />
            <span className="aura-ring r3" />
            <span className="aura-ring r4" />
          </div>
          {renderForeground('Concentric Aura Rings')}
        </div>
      );

    case 'bg-floor-grid-3d':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '4s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-floor-grid-3d-layer" aria-hidden="true">
            <div className="floor-plane">
              <div className="floor-mesh" />
            </div>
          </div>
          {renderForeground('Infinite Floor Grid 3D')}
        </div>
      );

    case 'bg-glass-sheen':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '11s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-glass-sheen-layer" aria-hidden="true">
            <span className="sheen-band sb1" />
            <span className="sheen-band sb2" />
          </div>
          {renderForeground('Glass Sheen 45°')}
        </div>
      );

    case 'bg-topo-lines':
      return (
        <div
          className="bg-preview-root"
          style={{ '--bg-alpha': alphaScale } as React.CSSProperties}
        >
          <div className="bg-layer bg-topo-lines-layer" aria-hidden="true">
            <svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" className="topo-svg">
              <path d="M-40 210 C 80 140, 180 230, 310 155 C 430 85, 520 175, 650 110" />
              <path d="M-40 175 C 95 105, 195 195, 320 122 C 445 50, 535 140, 650 75" />
              <path d="M-40 140 C 110 70, 210 160, 330 88 C 455 18, 545 105, 650 40" />
              <path d="M-40 245 C 65 178, 165 262, 300 188 C 420 120, 515 210, 650 145" />
              <path d="M110 280 C 190 210, 260 245, 355 195 C 445 145, 520 220, 620 185" />
            </svg>
          </div>
          {renderForeground('Contour Lines')}
        </div>
      );

    case 'bg-liquid-caustics':
      return (
        <div
          className="bg-preview-root"
          style={
            {
              '--bg-alpha': alphaScale,
              '--bg-spd': speed ?? '16s',
            } as React.CSSProperties
          }
        >
          <div className="bg-layer bg-liquid-caustics-layer" aria-hidden="true">
            <span className="caustic-ribbon cr1" />
            <span className="caustic-ribbon cr2" />
          </div>
          {renderForeground('Liquid Caustics')}
        </div>
      );

    case 'bg-edge-vignette':
      return (
        <div
          className="bg-preview-root"
          style={{ '--bg-alpha': alphaScale } as React.CSSProperties}
        >
          <div className="bg-layer bg-edge-vignette-layer" aria-hidden="true" />
          {renderForeground('Edge Specular Vignette')}
        </div>
      );

    default:
      return null;
  }
};
