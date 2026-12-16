import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface AnimationPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const SPRING_POOL = [
  { title: 'Webhook processado', sub: '24ms · edge-sa-1', tag: 'OK' },
  { title: 'Novo pagamento Pix', sub: 'R$ 290,00 · Plano Pro', tag: 'Pago' },
  { title: 'Token renovado', sub: 'Auth v2 · TLS 1.3', tag: 'Seg' },
  { title: 'Build publicado', sub: '99.98% uptime · CDN', tag: 'Live' },
  { title: 'Lead qualificado', sub: 'Score 94 · CRM sync', tag: 'CRM' },
];

const TICKER_PRESETS = [
  { label: 'Receita', value: 'R$ 48.920' },
  { label: 'Crescimento', value: '+312%' },
  { label: 'Meta Q4', value: 'R$ 94.150' },
];

const KINETIC_PANELS = [
  {
    code: '01',
    title: 'Velocidade',
    desc: 'Animações em transform e opacity aceleradas diretamente pela GPU.',
    metric: '60 FPS',
  },
  {
    code: '02',
    title: 'Liquid Glass',
    desc: 'Transparência calibrada com desfoque suave e borda especular.',
    metric: 'Blur 18px',
  },
  {
    code: '03',
    title: 'Zero Peso',
    desc: 'Código enxuto sem bibliotecas externas pesadas no bundle.',
    metric: '< 2 KB',
  },
  {
    code: '04',
    title: 'Adaptável',
    desc: 'Funciona perfeitamente no toque do celular e nos temas Claro/Escuro.',
    metric: '2 Temas',
  },
];

const TERMINAL_STEPS = [
  { cmd: 'kit-ui init --theme=adaptive', done: 'Tokens e tema carregados (18ms)' },
  { cmd: 'verify --gpu-layers', done: 'Transform & opacity validados' },
  { cmd: 'bundle --tree-shake', done: 'Zero dependências extras' },
  { cmd: 'deploy --production', done: 'Publicado com sucesso ✓' },
];

export const AnimationPreview: React.FC<AnimationPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const isLight = theme === 'light';
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? (templateKey === 'anim-orbit' ? '18s' : '3.2s');

  // 1. Orbit
  const [orbitPaused, setOrbitPaused] = useState(false);

  // 2. Data Beam
  const [beamReversed, setBeamReversed] = useState(false);
  const [beamPulseKey, setBeamPulseKey] = useState(0);

  // 3. Spring Stack List
  const [stackSeq, setStackSeq] = useState(3);
  const [stackItems, setStackItems] = useState([
    { id: 3, ...SPRING_POOL[0], age: 'agora' },
    { id: 2, ...SPRING_POOL[1], age: '12s' },
    { id: 1, ...SPRING_POOL[2], age: '45s' },
  ]);

  // 4. Rolling Ticker
  const [tickerValue, setTickerValue] = useState('R$ 48.920');

  // 5. Grid Beams
  const gridRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [gridPing, setGridPing] = useState(0);

  // 6. Kinetic Panels
  const [activePanel, setActivePanel] = useState(0);

  // 7. Radar Rings
  const [radarActive, setRadarActive] = useState(true);

  // 8. Live Terminal
  const [termStep, setTermStep] = useState(1);
  const [termRunKey, setTermRunKey] = useState(0);

  // 9. Radial Gauge
  const [gaugeTarget, setGaugeTarget] = useState(78);
  const [gaugeDisplay, setGaugeDisplay] = useState(78);

  // 10. Morphing Glass Pill
  const [pillTilt, setPillTilt] = useState({ rx: 0, ry: 0, scale: 1 });

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Terminal step progression
  useEffect(() => {
    if (templateKey !== 'anim-live-terminal') return;
    setTermStep(1);
    const timers: number[] = [];
    for (let s = 2; s <= TERMINAL_STEPS.length; s++) {
      timers.push(
        window.setTimeout(() => {
          setTermStep(s);
        }, (s - 1) * 820)
      );
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [templateKey, termRunKey]);

  // Gauge animated numeric sync
  useEffect(() => {
    if (templateKey !== 'anim-radial-gauge') return;
    if (gaugeDisplay === gaugeTarget) return;
    const step = gaugeDisplay < gaugeTarget ? 1 : -1;
    const id = window.setTimeout(() => {
      setGaugeDisplay((prev) => prev + step);
    }, 14);
    return () => window.clearTimeout(id);
  }, [templateKey, gaugeDisplay, gaugeTarget]);

  const handleGridPointer = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = gridRef.current;
    if (!el) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', `${cx - r.left}px`);
      el.style.setProperty('--gy', `${cy - r.top}px`);
    });
  }, []);

  const handlePillPointer = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = (cx - r.left) / r.width;
      const py = (cy - r.top) / r.height;
      setPillTilt({
        rx: Number(((0.5 - py) * 14).toFixed(2)),
        ry: Number(((px - 0.5) * 14).toFixed(2)),
        scale: 1.03,
      });
    });
  }, []);

  const resetPillTilt = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setPillTilt({ rx: 0, ry: 0, scale: 1 });
  }, []);

  const peakColor = isLight
    ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.55)', strong: 'rgba(0,0,0,0.88)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.45)', medium: 'rgba(255,255,255,0.85)', strong: 'rgba(255,255,255,1)' }[intensity];

  const glassBlur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];
  const glassAlpha = { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity];

  switch (templateKey) {
    // 1. Órbita de Integrações (Orbiting Ecosystem)
    case 'anim-orbit':
      return (
        <div className="w-full flex flex-col items-center gap-2.5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setOrbitPaused((p) => !p)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setOrbitPaused((p) => !p);
              }
            }}
            aria-label="Alternar velocidade da órbita"
            className={`orbit-stage cursor-pointer ${orbitPaused ? 'is-slow' : ''}`}
            style={
              {
                '--orbit-spd': speed,
                '--orbit-peak': peakColor,
              } as React.CSSProperties
            }
          >
            {/* Outer ring (CCW) */}
            <div className="orbit-ring orbit-outer">
              {[
                { label: 'API', deg: 0 },
                { label: 'Pix', deg: 120 },
                { label: 'CRM', deg: 240 },
              ].map((sat) => (
                <div
                  key={sat.label}
                  className="orbit-anchor"
                  style={{ transform: `rotate(${sat.deg}deg)` }}
                >
                  <div className="orbit-sat-ccw">
                    <span className="orbit-pill" style={{ transform: `rotate(-${sat.deg}deg)` }}>
                      {sat.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Inner ring (CW) */}
            <div className="orbit-ring orbit-inner">
              {[
                { label: '✦', deg: 45 },
                { label: '◈', deg: 225 },
              ].map((sat) => (
                <div
                  key={sat.label}
                  className="orbit-anchor"
                  style={{ transform: `rotate(${sat.deg}deg)` }}
                >
                  <div className="orbit-sat-cw">
                    <span className="orbit-pill-sm" style={{ transform: `rotate(-${sat.deg}deg)` }}>
                      {sat.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Center Core */}
            <div className="orbit-core">
              <span>Hub</span>
            </div>
          </div>

          <span className="text-[11px] text-[var(--text-muted)]">
            {orbitPaused ? 'Órbita desacelerada (toque para acelerar)' : 'Passe o cursor ou toque para desacelerar'}
          </span>
        </div>
      );

    // 2. Feixes de Conexão entre Nós (Animated Data Beam)
    case 'anim-data-beam':
      return (
        <div className="w-full flex flex-col gap-2.5">
          <div className="relative w-full h-[142px] rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] px-3 py-2 flex items-center justify-between overflow-hidden">
            <svg
              key={beamPulseKey}
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 360 140"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Static subtle tracks */}
              <path
                d="M 66 36 C 125 36, 125 70, 180 70"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.2"
              />
              <path
                d="M 66 104 C 125 104, 125 70, 180 70"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.2"
              />
              <path
                d="M 180 70 C 235 70, 235 36, 294 36"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.2"
              />
              <path
                d="M 180 70 C 235 70, 235 104, 294 104"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.2"
              />

              {/* Animated specular beams */}
              <path
                d="M 66 36 C 125 36, 125 70, 180 70"
                fill="none"
                stroke="var(--text-primary)"
                strokeWidth="2"
                strokeLinecap="round"
                className={`data-beam-path ${beamReversed ? 'is-rev' : ''}`}
              />
              <path
                d="M 66 104 C 125 104, 125 70, 180 70"
                fill="none"
                stroke="var(--text-primary)"
                strokeWidth="2"
                strokeLinecap="round"
                className={`data-beam-path delay-2 ${beamReversed ? 'is-rev' : ''}`}
              />
              <path
                d="M 180 70 C 235 70, 235 36, 294 36"
                fill="none"
                stroke="var(--text-primary)"
                strokeWidth="2"
                strokeLinecap="round"
                className={`data-beam-path delay-1 ${beamReversed ? 'is-rev' : ''}`}
              />
              <path
                d="M 180 70 C 235 70, 235 104, 294 104"
                fill="none"
                stroke="var(--text-primary)"
                strokeWidth="2"
                strokeLinecap="round"
                className={`data-beam-path delay-3 ${beamReversed ? 'is-rev' : ''}`}
              />
            </svg>

            {/* Left Nodes */}
            <div className="relative z-10 flex flex-col justify-between h-[106px]">
              <span className="beam-node">API</span>
              <span className="beam-node">Auth</span>
            </div>

            {/* Center Node */}
            <button
              type="button"
              onClick={() => {
                setBeamPulseKey((k) => k + 1);
                onToast('Pulso de sincronização disparado!');
              }}
              className="relative z-10 w-12 h-12 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-strong)] shadow-md flex items-center justify-center text-xs font-bold text-[var(--text-primary)] cursor-pointer active:scale-95 transition-transform"
            >
              Core
            </button>

            {/* Right Nodes */}
            <div className="relative z-10 flex flex-col justify-between h-[106px]">
              <span className="beam-node">CRM</span>
              <span className="beam-node">Logs</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] text-[var(--text-muted)]">
              Fluxo: {beamReversed ? 'Retorno (CRM → API)' : 'Direto (API → CRM)'}
            </span>
            <button
              type="button"
              onClick={() => setBeamReversed((r) => !r)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ⇄ Inverter fluxo
            </button>
          </div>
        </div>
      );

    // 3. Feed de Atividades em Cascata (Spring Stack List)
    case 'anim-spring-list': {
      const addEvent = () => {
        const nextSeq = stackSeq + 1;
        const tpl = SPRING_POOL[nextSeq % SPRING_POOL.length];
        setStackSeq(nextSeq);
        setStackItems((prev) => [{ id: nextSeq, ...tpl, age: 'agora' }, ...prev.slice(0, 3)]);
      };

      return (
        <div className="w-full flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              Eventos em cascata
            </span>
            <button
              type="button"
              onClick={addEvent}
              className="px-2.5 py-1 rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] text-[11px] font-semibold cursor-pointer active:scale-95 transition-transform"
            >
              + Novo evento
            </button>
          </div>

          <div className="spring-stack-mask flex flex-col gap-1.5 h-[138px] overflow-hidden">
            {stackItems.map((ev, idx) => (
              <div
                key={ev.id}
                className={`spring-stack-item flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] ${
                  idx === 0 ? 'is-entering' : ''
                }`}
                style={{ opacity: idx === 3 ? 0.35 : 1 - idx * 0.16 }}
              >
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-[var(--text-primary)] truncate">
                    {ev.title}
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)] truncate">{ev.sub}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] shrink-0">
                  {ev.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 4. Contador Numérico Cinético (Rolling Number Ticker)
    case 'anim-rolling-ticker': {
      const chars = tickerValue.split('');
      const randomize = () => {
        const rand = Math.floor(12000 + Math.random() * 86000);
        setTickerValue(`R$ ${rand.toLocaleString('pt-BR')}`);
      };

      return (
        <div className="w-full p-4 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] flex flex-col items-center gap-3.5">
          <div
            className="flex items-center justify-center text-[28px] sm:text-[32px] font-bold tracking-tight text-[var(--text-primary)] tabular-nums select-none"
            aria-live="polite"
          >
            {chars.map((ch, idx) =>
              /\d/.test(ch) ? (
                <span key={idx} className="odometer-col">
                  <span
                    className="odometer-strip"
                    style={{ transform: `translate3d(0, -${Number(ch) * 10}%, 0)` }}
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </span>
                </span>
              ) : (
                <span key={idx} className="px-[1px]">
                  {ch}
                </span>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {TICKER_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setTickerValue(p.value)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  tickerValue === p.value
                    ? 'bg-[var(--surface-hover)] border-[var(--border-strong)] text-[var(--text-primary)]'
                    : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={randomize}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer active:scale-95 transition-transform"
            >
              ↻ Aleatório
            </button>
          </div>
        </div>
      );
    }

    // 5. Grade Geométrica com Pulsos de Luz (Animated Grid Beams)
    case 'anim-grid-beams':
      return (
        <div
          ref={gridRef}
          onPointerMove={handleGridPointer}
          onPointerDown={(e) => {
            handleGridPointer(e);
            setGridPing((p) => p + 1);
          }}
          className="grid-beams-stage cursor-crosshair"
        >
          <span className="grid-beam-h h1" />
          <span className="grid-beam-h h2" />
          <span className="grid-beam-v v1" />
          <span className="grid-beam-v v2" />
          <div className="relative z-10 text-center flex flex-col items-center gap-1 pointer-events-none">
            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[var(--surface-1)]/90 border border-[var(--border-strong)] text-[var(--text-primary)] tabular-nums">
              Malha GPU ativa · {gridPing > 0 ? `${gridPing} pulsos` : 'mova ou toque'}
            </span>
          </div>
        </div>
      );

    // 6. Painéis Expansíveis em Acordeão Fluido (Kinetic Hover Panels)
    case 'anim-kinetic-panels':
      return (
        <div className="w-full flex gap-1.5 h-[156px]">
          {KINETIC_PANELS.map((panel, idx) => {
            const expanded = activePanel === idx;
            return (
              <button
                key={panel.code}
                type="button"
                onClick={() => setActivePanel(idx)}
                onMouseEnter={() => setActivePanel(idx)}
                className={`kinetic-panel text-left cursor-pointer ${expanded ? 'is-open' : ''}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10.5px] font-bold text-[var(--text-muted)] tabular-nums">
                    {panel.code}
                  </span>
                  {expanded && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] whitespace-nowrap">
                      {panel.metric}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex flex-col gap-1 overflow-hidden">
                  <strong className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {panel.title}
                  </strong>
                  <p
                    className={`text-[11px] leading-snug text-[var(--text-secondary)] m-0 transition-opacity duration-200 ${
                      expanded ? 'opacity-100 line-clamp-3' : 'opacity-0 h-0 overflow-hidden'
                    }`}
                  >
                    {panel.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      );

    // 7. Radar de Alcance Concêntrico (Specular Pulse Rings)
    case 'anim-radar-rings':
      return (
        <div className="w-full flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setRadarActive((r) => !r)}
            className={`radar-stage cursor-pointer ${radarActive ? '' : 'is-paused'}`}
            style={
              {
                '--radar-spd': speed,
                '--radar-alpha': { subtle: '0.28', medium: '0.52', strong: '0.82' }[intensity],
              } as React.CSSProperties
            }
          >
            <span className="radar-ring r1" />
            <span className="radar-ring r2" />
            <span className="radar-ring r3" />
            <span className="radar-ring r4" />
            <span className="radar-core">
              <span className="live-beacon" />
            </span>
          </button>
          <span className="text-[11px] text-[var(--text-muted)]">
            {radarActive ? 'Varredura ativa · Clique para pausar' : 'Radar pausado · Clique para retomar'}
          </span>
        </div>
      );

    // 8. Mini Terminal de Execução Animado (Live Command Stream)
    case 'anim-live-terminal':
      return (
        <div className="w-full rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-strong)] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-3 py-2 bg-[var(--surface-2)] border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
              <span className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
              <span className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
              <span className="text-[10.5px] font-mono text-[var(--text-muted)] ml-1">
                pipeline.sh
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTermRunKey((k) => k + 1)}
              className="px-2 py-0.5 rounded-md text-[10.5px] font-medium border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ↻ Repetir
            </button>
          </div>

          <div className="p-3 font-mono text-[11px] flex flex-col gap-1.5 min-h-[124px]">
            {TERMINAL_STEPS.map((st, idx) => {
              const stepNum = idx + 1;
              const isDone = termStep > stepNum || (termStep === TERMINAL_STEPS.length && stepNum === TERMINAL_STEPS.length);
              const isCurrent = termStep === stepNum && !isDone;
              const isVisible = termStep >= stepNum;
              if (!isVisible) return null;

              return (
                <div key={st.cmd} className="term-line-enter flex items-center justify-between gap-2">
                  <span className="truncate text-[var(--text-primary)]">
                    <span className="text-[var(--text-muted)]">$ </span>
                    {isDone ? st.done : st.cmd}
                  </span>
                  <span
                    className={`shrink-0 text-[10.5px] ${
                      isDone ? 'text-[#22c55e] font-bold' : 'text-[#f59e0b]'
                    }`}
                  >
                    {isDone ? '✓' : isCurrent ? '•••' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );

    // 9. Medidor Circular com Ponta Luminosa (Specular Radial Gauge)
    case 'anim-radial-gauge': {
      const radiusSvg = 46;
      const circumference = 2 * Math.PI * radiusSvg;
      const offset = circumference * (1 - gaugeDisplay / 100);
      const tipAngle = (gaugeDisplay / 100) * 360 - 90;

      return (
        <div className="w-full flex flex-col items-center gap-3">
          <div className="relative w-[118px] h-[118px] rounded-full bg-[var(--surface-2)]/70 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center">
            <svg className="w-[108px] h-[108px] -rotate-90" viewBox="0 0 108 108">
              <circle
                cx="54"
                cy="54"
                r={radiusSvg}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="5"
              />
              <circle
                cx="54"
                cy="54"
                r={radiusSvg}
                fill="none"
                stroke="var(--text-primary)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>

            {/* Glowing tip rotating around center */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ transform: `rotate(${tipAngle + 90}deg)` }}
            >
              <span className="gauge-glow-tip" />
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                {gaugeDisplay}%
              </strong>
              <span className="text-[10px] text-[var(--text-muted)]">Score</span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5">
            {[38, 78, 96].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setGaugeTarget(val)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer tabular-nums ${
                  gaugeTarget === val
                    ? 'bg-[var(--surface-hover)] border-[var(--border-strong)] text-[var(--text-primary)]'
                    : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {val}%
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 10. Cápsula Liquid Glass com Aura Orgânica (Morphing Glass Pill)
    case 'anim-morphing-glass':
      return (
        <div
          className="relative w-full h-[142px] flex items-center justify-center overflow-hidden rounded-xl"
          onPointerMove={handlePillPointer}
          onPointerDown={handlePillPointer}
          onPointerLeave={resetPillTilt}
        >
          {/* Animated organic aura behind glass */}
          <div className="morphing-aura" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onToast('Cápsula Liquid Glass ativada!')}
            className="morphing-glass-pill cursor-pointer"
            style={
              {
                '--mg-blur': glassBlur,
                '--mg-alpha': glassAlpha,
                transform: `perspective(600px) rotateX(${pillTilt.rx}deg) rotateY(${pillTilt.ry}deg) scale(${pillTilt.scale})`,
              } as React.CSSProperties
            }
          >
            <span className="w-2 h-2 rounded-full bg-[var(--text-primary)]" />
            <span className="text-[13px] font-semibold text-[var(--text-primary)]">
              Aura Liquid Glass
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">→</span>
          </button>
        </div>
      );

    default:
      return null;
  }
};
