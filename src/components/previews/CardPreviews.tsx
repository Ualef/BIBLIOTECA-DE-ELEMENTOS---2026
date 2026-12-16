import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface CardPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
}

export const CardPreview: React.FC<CardPreviewProps> = ({ templateKey, config, theme }) => {
  const intensity = config.intensity ?? 'medium';
  const radius = config.radius;
  const isLight = theme === 'light';

  const rafRef = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [compareSplit, setCompareSplit] = useState(52);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const peakColor = isLight
    ? { subtle: 'rgba(0, 0, 0, 0.30)', medium: 'rgba(0, 0, 0, 0.55)', strong: 'rgba(0, 0, 0, 0.88)' }[intensity]
    : { subtle: 'rgba(255, 255, 255, 0.45)', medium: 'rgba(255, 255, 255, 0.85)', strong: 'rgba(255, 255, 255, 1)' }[intensity];

  const handleSpotlightMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${cx - rect.left}px`);
      el.style.setProperty('--my', `${cy - rect.top}px`);
    });
  }, []);

  const handleTiltMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const px = (cx - rect.left) / rect.width;
      const py = (cy - rect.top) / rect.height;
      setTilt({
        rx: Number(((0.5 - py) * 14).toFixed(2)),
        ry: Number(((px - 0.5) * 14).toFixed(2)),
        gx: Math.round(px * 100),
        gy: Math.round(py * 100),
      });
    });
  }, []);

  const resetTilt = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  }, []);

  switch (templateKey) {
    case 'bento-card':
      return (
        <div
          className="bento-reflexo"
          style={
            {
              '--card-r': radius ?? '18px',
              '--card-peak': peakColor,
            } as React.CSSProperties
          }
        >
          <div className="bento-icon">✦</div>
          <h4>Card Bento Reflexo</h4>
          <p>Superfície fosca com feixe de luz contínuo percorrendo todo o perímetro da borda.</p>
        </div>
      );

    case 'bento-liquid':
      return (
        <div
          className="bento-liquid"
          style={
            {
              '--clg-r': radius ?? '22px',
              '--clg-rim': { subtle: '0.40', medium: '0.65', strong: '0.92' }[intensity],
              '--clg-body': { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity],
            } as React.CSSProperties
          }
        >
          <div className="bento-icon">◈</div>
          <h4>Card Liquid Glass</h4>
          <p>Vidro translúcido com borda especular e refração interna inspirada no iOS/macOS.</p>
        </div>
      );

    case 'spotlight-card':
      return (
        <div className="card-spotlight" onPointerMove={handleSpotlightMove}>
          <div className="bento-icon">☼</div>
          <h4>Card Spotlight</h4>
          <p>Mova o cursor sobre este bloco para revelar uma auréola suave de iluminação.</p>
        </div>
      );

    case 'tilt-card':
      return (
        <div className="tilt-wrapper">
          <div
            className="card-tilt"
            onPointerMove={handleTiltMove}
            onPointerLeave={resetTilt}
            style={
              {
                '--rx': `${tilt.rx}deg`,
                '--ry': `${tilt.ry}deg`,
                '--gx': `${tilt.gx}%`,
                '--gy': `${tilt.gy}%`,
              } as React.CSSProperties
            }
          >
            <div className="bento-icon">❖</div>
            <h4>Card Perspectiva 3D</h4>
            <p>Inclina suavemente conforme a posição do cursor com reflexo especular deslizante.</p>
          </div>
        </div>
      );

    case 'metric-card':
      return (
        <div className="card-metric">
          <div className="metric-top">
            <span className="text-xs text-[var(--text-secondary)]">Receita Mensal</span>
            <span className="metric-delta tabular-nums">+18,4%</span>
          </div>
          <div className="metric-value tabular-nums">R$ 48.920</div>
          <div className="metric-bars" aria-hidden="true">
            {[38, 52, 45, 68, 60, 84, 100].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      );

    case 'reveal-card':
      return (
        <div className="card-reveal">
          <h4>Card Acetinado</h4>
          <p>Superfície translúcida com rodapé de ação que ganha contraste ao passar o mouse.</p>
          <div className="reveal-footer">
            <span>Explorar detalhes</span>
            <span>→</span>
          </div>
        </div>
      );

    case 'profile-card':
      return (
        <div className="card-profile">
          <div className="profile-header">
            <div className="profile-avatar">LM</div>
            <div>
              <h4 className="text-sm font-semibold">Lucas Mendes</h4>
              <span className="text-xs text-[var(--text-secondary)]">Design Engineer • SP</span>
            </div>
          </div>
          <div className="profile-stats tabular-nums">
            <div>
              <strong>48</strong>
              <span>Projetos</span>
            </div>
            <div>
              <strong>12k</strong>
              <span>Seguidores</span>
            </div>
            <div>
              <strong>4.9</strong>
              <span>Nota</span>
            </div>
          </div>
        </div>
      );

    case 'changelog-card':
      return (
        <div className="card-timeline">
          <div className="timeline-item">
            <strong>v2.4 • Liquid Glass</strong>
            <span>Novos componentes translúcidos</span>
          </div>
          <div className="timeline-item">
            <strong>v2.3 • Reflexo Especular</strong>
            <span>Bordas animadas com @property</span>
          </div>
          <div className="timeline-item">
            <strong>v2.2 • Tema Claro</strong>
            <span>Tokens calibrados para cerâmica</span>
          </div>
        </div>
      );

    case 'compare-slider-card':
      return (
        <div
          className="card-compare"
          style={{ '--split': `${compareSplit}%` } as React.CSSProperties}
        >
          <div className="compare-layer compare-after">
            <span className="text-[11px] font-medium text-[var(--text-muted)] text-right">Depois</span>
            <strong className="text-[13px] text-right">Acabamento Fosco</strong>
          </div>
          <div className="compare-layer compare-before">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Antes</span>
            <strong className="text-[13px]">Contraste Base</strong>
          </div>
          <div className="compare-divider">
            <span className="compare-knob">↔</span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            value={compareSplit}
            onChange={(e) => setCompareSplit(Number(e.target.value))}
            className="compare-range"
            aria-label="Comparar antes e depois"
          />
        </div>
      );

    default:
      return null;
  }
};
