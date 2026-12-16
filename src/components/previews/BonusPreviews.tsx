import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import { copyToClipboard } from '../../utils/codeGenerator';

interface BonusPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

/* 1. Card de Bônus Empilhado com Reflexo */
const BonusStackCard: React.FC<{ config: ComponentConfig; onToast: (msg: string) => void }> = ({
  config,
  onToast,
}) => {
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4s';
  const peakAlpha = { subtle: '0.45', medium: '0.85', strong: '1' }[intensity];
  const radius = config.radius ?? '18px';

  return (
    <div
      className="bonus-stack-card"
      style={
        {
          '--bonus-radius': radius,
          '--bonus-spd': speed,
          '--bonus-peak': peakAlpha,
        } as React.CSSProperties
      }
    >
      <div className="bonus-stack-top">
        <span className="bonus-stack-meta">Bônus #01 · Grátis hoje</span>
        <span className="bonus-stack-value">
          <s>De R$ 147</s>
          <strong>R$ 0,00 incluso</strong>
        </span>
      </div>

      <div className="bonus-stack-body">
        <div className="bonus-thumb" aria-hidden="true">
          <div className="bonus-thumb-layer back" />
          <div className="bonus-thumb-layer front">
            <span className="bt-line w-8" />
            <span className="bt-line w-12" />
            <span className="bt-grid">
              <i />
              <i />
            </span>
          </div>
        </div>

        <div className="bonus-stack-copy">
          <h4>Kit de Componentes Figma + Tokens</h4>
          <p>
            Arquivo estruturado com variáveis de tema escuro e claro pronto para prototipação rápida.
          </p>
        </div>
      </div>

      <button
        type="button"
        className="bonus-stack-action"
        onClick={() => onToast('Bônus #01 incluído no seu pacote!')}
      >
        <span>Incluído automaticamente</span>
        <span aria-hidden="true">✓</span>
      </button>
    </div>
  );
};

/* 2. Caixa de Brinde Interativa (Liquid Glass Gift Box) */
const LiquidGlassGiftBox: React.FC<{ config: ComponentConfig; onToast: (msg: string) => void }> = ({
  config,
  onToast,
}) => {
  const [opened, setOpened] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const intensity = config.intensity ?? 'medium';
  const blur = { subtle: '12px', medium: '18px', strong: '24px' }[intensity];

  return (
    <div
      className={`bonus-glass-box ${opened ? 'is-opened' : ''}`}
      style={{ '--bonus-blur': blur } as React.CSSProperties}
    >
      <button
        type="button"
        className="bonus-gift-trigger"
        aria-expanded={opened}
        onClick={() => setOpened((prev) => !prev)}
      >
        <span className="gift-icon-wrap" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <g className="gift-lid">
              <rect x="3" y="8" width="18" height="4" rx="1" />
              <path d="M12 8V4.5a2 2 0 1 0-2 2h2Zm0 0V4.5a2 2 0 1 1 2 2h-2Z" />
            </g>
            <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
            <path d="M12 12v9" />
          </svg>
        </span>
        <span className="gift-trigger-copy">
          <strong>{opened ? 'Brinde desbloqueado' : 'Abrir caixa de brinde'}</strong>
          <small>{opened ? 'Toque para recolher a tampa' : 'Toque para revelar sua recompensa'}</small>
        </span>
        <span className="gift-chevron" aria-hidden="true">
          {opened ? '−' : '+'}
        </span>
      </button>

      <div className="bonus-gift-drawer">
        <div className="bonus-gift-drawer-inner">
          <div className="bonus-gift-reward">
            <div>
              <span className="gift-reward-kicker">Exclusivo · Valor R$ 197</span>
              <h5>Pack 40+ Blocos de Conversão</h5>
            </div>
            <button
              type="button"
              className={`gift-claim-btn ${claimed ? 'is-claimed' : ''}`}
              onClick={() => {
                setClaimed(true);
                onToast('Brinde resgatado e liberado na sua conta!');
              }}
            >
              {claimed ? 'Resgatado ✓' : 'Resgatar agora'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. Desbloqueio Progressivo por Nível (Milestone Tier Bar) */
const TIER_BONUSES = [
  { id: 'b1', title: 'Checklist de UI', meta: 'PDF · Grátis', minTier: 0 },
  { id: 'b2', title: 'Templates Notion', meta: 'Workspace', minTier: 1 },
  { id: 'b3', title: 'Acesso VIP + Audit', meta: 'Comunidade', minTier: 1 },
];

const MilestoneTierBar: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const [tier, setTier] = useState<0 | 1>(1);

  return (
    <div className="bonus-milestone-card">
      <div className="milestone-switch" role="tablist" aria-label="Nível de plano para brindes">
        <button
          type="button"
          role="tab"
          aria-selected={tier === 0}
          className={`milestone-tab ${tier === 0 ? 'active' : ''}`}
          onClick={() => setTier(0)}
        >
          Plano Mensal · 1 Brinde
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tier === 1}
          className={`milestone-tab ${tier === 1 ? 'active' : ''}`}
          onClick={() => setTier(1)}
        >
          Plano Anual · 3 Brindes + VIP
        </button>
      </div>

      <div className="milestone-track" aria-hidden="true">
        <div className="milestone-fill" style={{ transform: `scaleX(${tier === 0 ? 0.34 : 1})` }} />
        <span className="milestone-node is-lit" style={{ left: '33%' }} />
        <span className={`milestone-node ${tier === 1 ? 'is-lit' : ''}`} style={{ left: '67%' }} />
        <span className={`milestone-node ${tier === 1 ? 'is-lit' : ''}`} style={{ left: '98%' }} />
      </div>

      <div className="milestone-grid">
        {TIER_BONUSES.map((item) => {
          const unlocked = tier >= item.minTier;
          return (
            <button
              key={item.id}
              type="button"
              className={`milestone-mini ${unlocked ? 'is-unlocked' : 'is-locked'}`}
              onClick={() =>
                onToast(
                  unlocked
                    ? `${item.title} desbloqueado no plano atual!`
                    : `Mude para o Plano Anual para liberar ${item.title}.`
                )
              }
            >
              <span className="milestone-state" aria-hidden="true">
                {unlocked ? '✓' : '•'}
              </span>
              <strong>{item.title}</strong>
              <small>{unlocked ? item.meta : 'Bloqueado no Mensal'}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* 4. Vitrine de Lead Magnet com Captura Rápida */
const LeadMagnetFreebieCard: React.FC<{ config: ComponentConfig; onToast: (msg: string) => void }> = ({
  config,
  onToast,
}) => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const speed = config.speed ?? '3.4s';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Digite um e-mail válido para receber o material.');
      return;
    }
    setError('');
    setSent(true);
    onToast(`Material enviado para ${trimmed}!`);
  };

  return (
    <div
      className="bonus-lead-card"
      style={{ '--bonus-spd': speed } as React.CSSProperties}
    >
      <div className="lead-top-row">
        <span className="lead-kicker">Acesso Gratuito · Guia + Template</span>
        <span className="lead-format">Notion + PDF</span>
      </div>

      <h4>Guia de Micro-Interações de Alta Conversão</h4>

      <ul className="lead-bullets">
        <li>Checklist de 18 pontos para checkout sem atrito</li>
        <li>Regras prontas de contraste fosco Escuro &amp; Claro</li>
        <li>Modelos editáveis com exemplos reais comentados</li>
      </ul>

      {sent ? (
        <div className="lead-confirmed" role="status">
          <span>✓ Enviado para {email.trim()}</span>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setEmail('');
            }}
          >
            Enviar outro
          </button>
        </div>
      ) : (
        <form className="lead-pill-form" onSubmit={handleSubmit} noValidate>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="seu@email.com"
            aria-label="Seu melhor e-mail"
          />
          <button type="submit">Receber grátis</button>
        </form>
      )}
      {error && <p className="lead-error">{error}</p>}
    </div>
  );
};

/* 5. Raspadinha Acetinada Digital (HiDPI 2x Canvas + Touch + Auto-Reveal) */
const FrostedScratchCard: React.FC<{ theme: ThemeMode; onToast: (msg: string) => void }> = ({
  theme,
  onToast,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCountRef = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const paintFrost = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    // 1. Gradiente metálico acetinado
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (theme === 'light') {
      grad.addColorStop(0, '#e2e2e8');
      grad.addColorStop(0.28, '#ededf2');
      grad.addColorStop(0.5, '#f6f6fa');
      grad.addColorStop(0.72, '#e6e6ec');
      grad.addColorStop(1, '#dcdce4');
    } else {
      grad.addColorStop(0, '#1f1f25');
      grad.addColorStop(0.28, '#2d2d36');
      grad.addColorStop(0.5, '#3b3b46');
      grad.addColorStop(0.72, '#2a2a32');
      grad.addColorStop(1, '#1c1c21');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Micro-textura escovada diagonal
    ctx.strokeStyle = theme === 'light' ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.45, h);
      ctx.stroke();
    }

    // 3. Moldura interna sutil
    ctx.strokeStyle = theme === 'light' ? 'rgba(24, 24, 27, 0.14)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // 4. Tipografia instrucional nítida
    ctx.fillStyle = theme === 'light' ? '#18181b' : '#f4f4f5';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Raspe aqui para revelar seu bônus', w / 2, h / 2 - 14);

    ctx.fillStyle = theme === 'light' ? '#52525b' : '#a1a1aa';
    ctx.font = '500 17px Inter, system-ui, sans-serif';
    ctx.fillText('Deslize com o mouse ou o dedo', w / 2, h / 2 + 20);

    strokeCountRef.current = 0;
    lastPointRef.current = null;
    setProgress(0);
    setRevealed(false);
    setCopiedCoupon(false);
  }, [theme]);

  useEffect(() => {
    paintFrost();
  }, [paintFrost]);

  const evaluateProgress = useCallback(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    let sampled = 0;
    for (let i = 3; i < pixels.length; i += 32) {
      sampled++;
      if (pixels[i] < 128) transparent++;
    }

    const percent = Math.min(100, Math.round((transparent / Math.max(1, sampled)) * 100));
    setProgress(percent);

    if (percent >= 50) {
      setProgress(100);
      setRevealed(true);
      onToast('Surpresa revelada: +30 dias grátis · Cupom VIP30!');
    }
  }, [revealed, onToast]);

  const scratchAt = useCallback(
    (clientX: number, clientY: number) => {
      if (revealed) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const point = {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height,
      };

      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 54;
      ctx.beginPath();

      if (lastPointRef.current) {
        ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
      } else {
        ctx.arc(point.x, point.y, 27, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPointRef.current = point;

      strokeCountRef.current += 1;
      if (strokeCountRef.current % 6 === 0) {
        evaluateProgress();
      }
    },
    [revealed, evaluateProgress]
  );

  return (
    <div className="bonus-scratch-wrap is-acetinada">
      <div className="scratch-header-row">
        <div className="scratch-title-meta">
          <span>Raspadinha Acetinada</span>
          <span className={`scratch-progress-pill tabular-nums ${revealed ? 'done' : ''}`}>
            {revealed ? '100% · Revelado!' : `${progress}% raspado`}
          </span>
        </div>
        <button type="button" className="scratch-aux-btn" onClick={paintFrost}>
          Resetar camada
        </button>
      </div>

      <div className={`bonus-scratch-stage ${revealed ? 'is-revealed' : ''}`}>
        <div className="bonus-scratch-prize">
          <span className="scratch-prize-tag">Prêmio desbloqueado</span>
          <strong>+30 dias grátis · Pack VIP</strong>
          <button
            type="button"
            className="scratch-coupon-btn"
            onClick={() => {
              navigator.clipboard?.writeText('VIP30').catch(() => {});
              setCopiedCoupon(true);
              onToast('Cupom VIP30 copiado!');
              window.setTimeout(() => setCopiedCoupon(false), 1800);
            }}
          >
            <span>{copiedCoupon ? 'Cupom VIP30 copiado!' : 'Cupom: VIP30'}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={720}
          height={304}
          className={`bonus-scratch-canvas is-grab ${revealed ? 'is-revealed' : ''}`}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            lastPointRef.current = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            if (!isDrawingRef.current) return;
            isDrawingRef.current = false;
            lastPointRef.current = null;
            evaluateProgress();
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
            lastPointRef.current = null;
          }}
        />
      </div>
    </div>
  );
};

/* 6. Grade Bento de Pacote de Bônus */
const BonusBentoGrid: React.FC<{ config: ComponentConfig; onToast: (msg: string) => void }> = ({
  config,
  onToast,
}) => {
  const intensity = config.intensity ?? 'medium';
  const peakAlpha = { subtle: '0.45', medium: '0.85', strong: '1' }[intensity];

  return (
    <div
      className="bonus-bento-wrap"
      style={{ '--bonus-peak': peakAlpha } as React.CSSProperties}
    >
      <div className="bonus-bento-grid">
        <button
          type="button"
          className="bonus-bento-hero"
          onClick={() => onToast('Bônus principal: Biblioteca Master de Prompts & UI')}
        >
          <span className="bento-meta">Bônus Principal · R$ 297</span>
          <strong>Biblioteca Master + Kits Editáveis</strong>
          <p>Acesso vitalício aos modelos prontos para landing pages, checkouts e SaaS.</p>
        </button>

        <button
          type="button"
          className="bonus-bento-sub"
          onClick={() => onToast('Micro-brinde: Auditoria Express inclusa')}
        >
          <span className="bento-meta">Bônus 02 · R$ 120</span>
          <strong>Checklist de Velocidade</strong>
          <p>Guia de otimização em 60fps.</p>
        </button>

        <button
          type="button"
          className="bonus-bento-sub"
          onClick={() => onToast('Micro-brinde: Comunidade privada inclusa')}
        >
          <span className="bento-meta">Bônus 03 · R$ 80</span>
          <strong>Grupo de Atualizações</strong>
          <p>Novos blocos toda semana.</p>
        </button>
      </div>

      <div className="bonus-bento-footer">
        <span>Economia combinada no pacote</span>
        <strong>R$ 497 inclusos grátis</strong>
      </div>
    </div>
  );
};

/* 7. Seletor de Carta Misteriosa (Mystery Perk Picker) */
const MYSTERY_CARDS = [
  { id: 'c1', label: 'Carta 01', reward: '+15 Templates', detail: 'Pacote extra desbloqueado' },
  { id: 'c2', label: 'Carta 02', reward: 'Consultoria 30m', detail: 'Sessão de revisão UX' },
  { id: 'c3', label: 'Carta 03', reward: 'Acesso Vitalício', detail: 'Updates futuros sem custo' },
];

const MysteryPerkPicker: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);

  return (
    <div className="bonus-mystery-wrap">
      <div className="bonus-mystery-row">
        {MYSTERY_CARDS.map((card, idx) => {
          const flipped = pickedIdx === idx;
          const dimmed = pickedIdx !== null && pickedIdx !== idx;
          return (
            <button
              key={card.id}
              type="button"
              aria-pressed={flipped}
              className={`mystery-card ${flipped ? 'is-flipped' : ''} ${dimmed ? 'is-dimmed' : ''}`}
              onClick={() => {
                setPickedIdx(idx);
                onToast(`Você revelou: ${card.reward}!`);
              }}
            >
              <span className="mystery-card-inner">
                <span className="mystery-face front">
                  <span className="mystery-symbol" aria-hidden="true">✦</span>
                  <small>{card.label}</small>
                </span>
                <span className="mystery-face back">
                  <strong>{card.reward}</strong>
                  <small>{card.detail}</small>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mystery-footer">
        <span>
          {pickedIdx === null
            ? 'Escolha 1 carta para revelar seu brinde'
            : `Brinde selecionado: ${MYSTERY_CARDS[pickedIdx].reward}`}
        </span>
        {pickedIdx !== null && (
          <button
            type="button"
            className="mystery-reset"
            onClick={() => setPickedIdx(null)}
          >
            Escolher novamente
          </button>
        )}
      </div>
    </div>
  );
};

/* 8. Barra de Meta para Brinde no Pedido (Cart Gift Threshold) */
const CartGiftThreshold: React.FC<{ config: ComponentConfig; onToast: (msg: string) => void }> = ({
  config,
  onToast,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const intensity = config.intensity ?? 'medium';
  const blur = { subtle: '12px', medium: '18px', strong: '24px' }[intensity];

  return (
    <div
      className={`bonus-cart-bar ${unlocked ? 'is-unlocked' : ''}`}
      style={{ '--bonus-blur': blur } as React.CSSProperties}
    >
      <div className="cart-bar-top">
        <div className="cart-bar-status">
          <span className="cart-check-dot" aria-hidden="true">
            {unlocked ? '✓' : '•'}
          </span>
          <span>
            {unlocked
              ? 'Brinde liberado automaticamente!'
              : 'Faltam R$ 20 para liberar um brinde extra'}
          </span>
        </div>
        <span className="cart-pct tabular-nums">{unlocked ? '100%' : '78%'}</span>
      </div>

      <div className="cart-track" role="progressbar" aria-valuenow={unlocked ? 100 : 78} aria-valuemin={0} aria-valuemax={100}>
        <div className="cart-fill" style={{ transform: `scaleX(${unlocked ? 1 : 0.78})` }} />
      </div>

      <div className="cart-bar-bottom">
        <small>Brinde da meta: Pack de Ícones Lineares</small>
        <button
          type="button"
          className="cart-sim-btn"
          onClick={() => {
            const next = !unlocked;
            setUnlocked(next);
            onToast(next ? 'Brinde liberado no carrinho!' : 'Simulação reiniciada.');
          }}
        >
          {unlocked ? 'Voltar etapa' : 'Simular +R$ 20'}
        </button>
      </div>
    </div>
  );
};

/* 9. Passe VIP de Resgate (Specular Gift Pass) */
const SpecularGiftPass: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const passRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleTilt = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = passRef.current;
    if (!el) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const rx = ((cy - r.top) / r.height - 0.5) * -12;
      const ry = ((cx - r.left) / r.width - 0.5) * 14;
      el.style.setProperty('--pass-rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--pass-ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--pass-mx', `${(((cx - r.left) / r.width) * 100).toFixed(1)}%`);
      el.style.setProperty('--pass-my', `${(((cy - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  }, []);

  const resetTilt = useCallback(() => {
    const el = passRef.current;
    if (!el) return;
    el.style.setProperty('--pass-rx', '0deg');
    el.style.setProperty('--pass-ry', '0deg');
  }, []);

  const copyCode = async () => {
    const ok = await copyToClipboard('VIP-GIFT-25');
    setCopied(true);
    onToast(ok ? 'Código VIP-GIFT-25 copiado!' : 'Copie o código VIP-GIFT-25 manualmente.');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      ref={passRef}
      className="bonus-vip-pass"
      onPointerMove={handleTilt}
      onPointerDown={handleTilt}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className="vip-pass-head">
        <span className="vip-brand">Passe VIP · Edição Exclusiva</span>
        <span className="vip-validity">Válido hoje</span>
      </div>

      <div className="vip-pass-body">
        <strong>Acesso Antecipado + Bônus Duplo</strong>
        <p>Apresente ou aplique este código no resumo do pedido para resgatar seu bônus.</p>
      </div>

      <div className="vip-pass-foot">
        <code className="vip-code">VIP-GIFT-25</code>
        <button type="button" className="vip-copy-btn" onClick={copyCode}>
          {copied ? 'Copiado ✓' : 'Copiar código'}
        </button>
      </div>
    </div>
  );
};

/* 10. Trilho Horizontal de Brindes Inclusos (Kinetic Bonus Rail) */
const RAIL_ITEMS = [
  { num: '01', format: 'PDF', title: 'Guia de Conversão', value: 'R$ 97' },
  { num: '02', format: 'Notion', title: 'Sistema de Lançamento', value: 'R$ 147' },
  { num: '03', format: 'Vídeo', title: 'Workshop Prático 45m', value: 'R$ 197' },
  { num: '04', format: 'Acesso', title: 'Clube de Templates', value: 'R$ 240' },
];

const KineticBonusRail: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const selectIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(RAIL_ITEMS.length - 1, idx));
    setActiveIdx(clamped);
    const rail = railRef.current;
    const child = rail?.children[clamped] as HTMLElement | undefined;
    if (child && rail) {
      rail.scrollTo({ left: child.offsetLeft - 4, behavior: 'smooth' });
    }
  };

  return (
    <div className="bonus-rail-wrap">
      <div className="bonus-rail-head">
        <span>04 brindes inclusos</span>
        <div className="rail-arrows">
          <button
            type="button"
            aria-label="Brinde anterior"
            onClick={() => selectIndex(activeIdx - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Próximo brinde"
            onClick={() => selectIndex(activeIdx + 1)}
          >
            ›
          </button>
        </div>
      </div>

      <div ref={railRef} className="bonus-rail-track">
        {RAIL_ITEMS.map((item, idx) => {
          const active = activeIdx === idx;
          return (
            <button
              key={item.num}
              type="button"
              className={`bonus-rail-card ${active ? 'is-active' : ''}`}
              onClick={() => {
                setActiveIdx(idx);
                onToast(`Brinde ${item.num}: ${item.title} (${item.format})`);
              }}
            >
              <div className="rail-card-top">
                <span className="rail-num">{item.num}</span>
                <span className="rail-format">{item.format}</span>
              </div>
              <strong>{item.title}</strong>
              <small>Valor: {item.value} → Grátis</small>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* 11. Variações da Raspadinha Digital (Canvas + Touch) */
interface ScratchCanvasSurfaceProps {
  width: number;
  height: number;
  variant: 'gold' | 'liquid' | 'silver';
  promptText: string;
  revealed: boolean;
  brushRadius?: number;
  revealThreshold?: number;
  onProgress?: (pct: number) => void;
  onReveal: () => void;
  resetSignal: number;
  theme: ThemeMode;
}

const ScratchCanvasSurface: React.FC<ScratchCanvasSurfaceProps> = ({
  width,
  height,
  variant,
  promptText,
  revealed,
  brushRadius = 22,
  revealThreshold = 0.38,
  onProgress,
  onReveal,
  resetSignal,
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef(0);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (variant === 'gold') {
      grad.addColorStop(0, '#c79b3b');
      grad.addColorStop(0.35, '#f4d97c');
      grad.addColorStop(0.68, '#b58425');
      grad.addColorStop(1, '#e7c565');
    } else if (variant === 'liquid') {
      if (theme === 'light') {
        grad.addColorStop(0, 'rgba(226, 232, 240, 0.96)');
        grad.addColorStop(0.5, 'rgba(248, 250, 252, 0.96)');
        grad.addColorStop(1, 'rgba(203, 213, 225, 0.96)');
      } else {
        grad.addColorStop(0, '#232732');
        grad.addColorStop(0.5, '#343b4a');
        grad.addColorStop(1, '#1e222b');
      }
    } else {
      if (theme === 'light') {
        grad.addColorStop(0, '#d4d4d8');
        grad.addColorStop(0.5, '#f4f4f5');
        grad.addColorStop(1, '#c4c4cb');
      } else {
        grad.addColorStop(0, '#27272e');
        grad.addColorStop(0.5, '#3a3a44');
        grad.addColorStop(1, '#202026');
      }
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle =
      variant === 'gold'
        ? 'rgba(255,255,255,0.28)'
        : theme === 'light'
        ? 'rgba(255,255,255,0.44)'
        : 'rgba(255,255,255,0.08)';
    for (let x = -40; x < width + 40; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 11, 0);
      ctx.lineTo(x - 16, height);
      ctx.lineTo(x - 27, height);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle =
      variant === 'gold' ? '#3a2604' : theme === 'light' ? '#27272a' : '#e4e4e7';
    ctx.font = `600 ${height < 90 ? 11.5 : 13}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(promptText, width / 2, height / 2);

    strokesRef.current = 0;
    onProgress?.(0);
  }, [width, height, variant, promptText, theme, onProgress]);

  useEffect(() => {
    paint();
  }, [paint, resetSignal]);

  const scratchAt = useCallback(
    (clientX: number, clientY: number) => {
      if (revealed) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
      ctx.fill();

      strokesRef.current += 1;
      if (strokesRef.current % 5 === 0) {
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let cleared = 0;
        const step = 32;
        for (let i = 3; i < pixels.length; i += step) {
          if (pixels[i] < 40) cleared += 1;
        }
        const ratio = cleared / (pixels.length / step);
        onProgress?.(Math.min(100, Math.round((ratio / revealThreshold) * 100)));
        if (ratio > revealThreshold) {
          onProgress?.(100);
          onReveal();
        }
      }
    },
    [revealed, brushRadius, revealThreshold, onProgress, onReveal]
  );

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`bonus-scratch-canvas ${revealed ? 'is-revealed' : ''}`}
      onPointerDown={(e) => {
        drawingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        scratchAt(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!drawingRef.current) return;
        scratchAt(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        drawingRef.current = false;
      }}
      onPointerCancel={() => {
        drawingRef.current = false;
      }}
    />
  );
};

/* 11a. Raspadinha Ouro Metálico 24k */
const GoldScratchCard: React.FC<{ theme: ThemeMode; onToast: (msg: string) => void }> = ({
  theme,
  onToast,
}) => {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  return (
    <div className="bonus-scratch-wrap">
      <div className="bonus-scratch-stage is-gold-foil">
        <div className="bonus-scratch-prize">
          <span className="scratch-kicker">Cupom VIP Ouro Desbloqueado</span>
          <strong>30% OFF + Consultoria · OURO30</strong>
          <button
            type="button"
            className="scratch-claim-btn"
            onClick={() => {
              navigator.clipboard?.writeText('OURO30').catch(() => {});
              setCopied(true);
              onToast('Cupom OURO30 copiado e aplicado!');
            }}
          >
            {copied ? 'OURO30 Copiado ✓' : 'Copiar código OURO30'}
          </button>
        </div>

        <ScratchCanvasSurface
          width={360}
          height={132}
          variant="gold"
          promptText="Raspe o selo ouro para revelar seu VIP"
          revealed={revealed}
          onReveal={() => {
            setRevealed(true);
            onToast('Selo Ouro revelado: Cupom OURO30!');
          }}
          resetSignal={resetTick}
          theme={theme}
        />
      </div>
      <div className="scratch-controls">
        {!revealed ? (
          <button
            type="button"
            className="scratch-aux-btn"
            onClick={() => {
              setRevealed(true);
              onToast('Selo Ouro revelado: Cupom OURO30!');
            }}
          >
            Revelar rápido
          </button>
        ) : (
          <button
            type="button"
            className="scratch-aux-btn"
            onClick={() => {
              setRevealed(false);
              setCopied(false);
              setResetTick((n) => n + 1);
            }}
          >
            Raspar novamente
          </button>
        )}
      </div>
    </div>
  );
};

/* 11b. Raspadinha Liquid Glass Apple com % em Tempo Real */
const LiquidScratchCard: React.FC<{ theme: ThemeMode; onToast: (msg: string) => void }> = ({
  theme,
  onToast,
}) => {
  const [revealed, setRevealed] = useState(false);
  const [pct, setPct] = useState(0);
  const [claimed, setClaimed] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  return (
    <div className="bonus-scratch-wrap">
      <div className="bonus-scratch-stage is-liquid-scratch">
        <div className="bonus-scratch-prize">
          <span className="scratch-kicker">Liquid Glass Perk</span>
          <strong>Acesso Antecipado + Kit Pro</strong>
          <button
            type="button"
            className="scratch-claim-btn"
            onClick={() => {
              setClaimed(true);
              onToast('Kit Pro adicionado ao seu acesso!');
            }}
          >
            {claimed ? 'Adicionado ✓' : 'Resgatar bônus'}
          </button>
        </div>

        <ScratchCanvasSurface
          width={360}
          height={132}
          variant="liquid"
          promptText="Deslize sobre o vidro fosco"
          revealed={revealed}
          onProgress={setPct}
          onReveal={() => {
            setRevealed(true);
            onToast('Vidro limpo! Kit Pro liberado.');
          }}
          resetSignal={resetTick}
          theme={theme}
        />
      </div>

      <div className="scratch-controls is-split">
        <span className="scratch-pct-pill tabular-nums">
          {revealed ? '100% revelado' : `${pct}% raspado`}
        </span>
        {!revealed ? (
          <button
            type="button"
            className="scratch-aux-btn"
            onClick={() => {
              setPct(100);
              setRevealed(true);
              onToast('Vidro limpo! Kit Pro liberado.');
            }}
          >
            Revelar tudo
          </button>
        ) : (
          <button
            type="button"
            className="scratch-aux-btn"
            onClick={() => {
              setRevealed(false);
              setClaimed(false);
              setPct(0);
              setResetTick((n) => n + 1);
            }}
          >
            Reiniciar
          </button>
        )}
      </div>
    </div>
  );
};

/* 11c. Raspadinha Sorteio 3 Bilhetes */
const TRIO_PRIZES = [
  { tag: 'Bilhete 01', reward: '15% OFF', code: 'SORTE15' },
  { tag: 'Bilhete 02', reward: '+40% VIP', code: 'PREMIO40' },
  { tag: 'Bilhete 03', reward: 'Bônus Extra', code: 'KITPRO' },
];

const TrioScratchCards: React.FC<{ theme: ThemeMode; onToast: (msg: string) => void }> = ({
  theme,
  onToast,
}) => {
  const [revealedMap, setRevealedMap] = useState<boolean[]>([false, false, false]);
  const [resetTick, setResetTick] = useState(0);

  return (
    <div className="bonus-scratch-trio-wrap">
      <div className="bonus-scratch-trio-grid">
        {TRIO_PRIZES.map((ticket, idx) => (
          <div key={ticket.tag} className="bonus-scratch-trio-cell">
            <div className="trio-prize-inner">
              <span>{ticket.tag}</span>
              <strong>{ticket.reward}</strong>
              <code>{ticket.code}</code>
            </div>
            <ScratchCanvasSurface
              width={130}
              height={104}
              variant={idx === 1 ? 'gold' : 'silver'}
              promptText="Raspar"
              brushRadius={16}
              revealThreshold={0.34}
              revealed={revealedMap[idx]}
              onReveal={() => {
                setRevealedMap((prev) => prev.map((v, i) => (i === idx ? true : v)));
                onToast(`${ticket.tag} revelado: ${ticket.reward} (${ticket.code})!`);
              }}
              resetSignal={resetTick}
              theme={theme}
            />
          </div>
        ))}
      </div>
      <div className="scratch-controls is-split">
        <span className="scratch-pct-pill">
          {revealedMap.filter(Boolean).length}/3 bilhetes raspados
        </span>
        <button
          type="button"
          className="scratch-aux-btn"
          onClick={() => {
            setRevealedMap([false, false, false]);
            setResetTick((n) => n + 1);
          }}
        >
          Novos bilhetes
        </button>
      </div>
    </div>
  );
};

/* 11d. Raspadinha Barra Horizontal de Cupom (Checkout / Oferta) */
const CouponBarScratch: React.FC<{ theme: ThemeMode; onToast: (msg: string) => void }> = ({
  theme,
  onToast,
}) => {
  const [revealed, setRevealed] = useState(false);
  const [applied, setApplied] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  return (
    <div className="bonus-scratch-wrap">
      <div className="bonus-scratch-bar-stage">
        <div className="bonus-scratch-bar-prize">
          <div className="bar-prize-left">
            <span className="scratch-kicker">Cupom secreto</span>
            <strong>VIP25 · 25% OFF</strong>
          </div>
          <button
            type="button"
            className="scratch-claim-btn"
            onClick={() => {
              setApplied(true);
              onToast('Cupom VIP25 aplicado no checkout!');
            }}
          >
            {applied ? 'Aplicado ✓' : 'Aplicar'}
          </button>
        </div>

        <ScratchCanvasSurface
          width={360}
          height={64}
          variant="silver"
          promptText="Raspe aqui para liberar seu cupom"
          brushRadius={18}
          revealThreshold={0.32}
          revealed={revealed}
          onReveal={() => {
            setRevealed(true);
            onToast('Cupom secreto VIP25 desbloqueado!');
          }}
          resetSignal={resetTick}
          theme={theme}
        />
      </div>
      <div className="scratch-controls">
        {!revealed ? (
          <button
            type="button"
            className="scratch-aux-btn"
            onClick={() => {
              setRevealed(true);
              onToast('Cupom secreto VIP25 desbloqueado!');
            }}
          >
            Revelar código
          </button>
        ) : (
          <button
            type="button"
            className="scratch-aux-btn"
            onClick={() => {
              setRevealed(false);
              setApplied(false);
              setResetTick((n) => n + 1);
            }}
          >
            Resetar barra
          </button>
        )}
      </div>
    </div>
  );
};

export const BonusPreview: React.FC<BonusPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  switch (templateKey) {
    case 'bonus-stack-card':
      return <BonusStackCard config={config} onToast={onToast} />;
    case 'bonus-liquid-gift':
      return <LiquidGlassGiftBox config={config} onToast={onToast} />;
    case 'bonus-milestone-tier':
      return <MilestoneTierBar onToast={onToast} />;
    case 'bonus-lead-magnet':
      return <LeadMagnetFreebieCard config={config} onToast={onToast} />;
    case 'bonus-scratch-card':
      return <FrostedScratchCard theme={theme} onToast={onToast} />;
    case 'bonus-scratch-gold':
      return <GoldScratchCard theme={theme} onToast={onToast} />;
    case 'bonus-scratch-liquid':
      return <LiquidScratchCard theme={theme} onToast={onToast} />;
    case 'bonus-scratch-trio':
      return <TrioScratchCards theme={theme} onToast={onToast} />;
    case 'bonus-scratch-coupon-bar':
      return <CouponBarScratch theme={theme} onToast={onToast} />;
    case 'bonus-bento-grid':
      return <BonusBentoGrid config={config} onToast={onToast} />;
    case 'bonus-mystery-cards':
      return <MysteryPerkPicker onToast={onToast} />;
    case 'bonus-cart-threshold':
      return <CartGiftThreshold config={config} onToast={onToast} />;
    case 'bonus-vip-pass':
      return <SpecularGiftPass onToast={onToast} />;
    case 'bonus-kinetic-rail':
      return <KineticBonusRail onToast={onToast} />;
    default:
      return null;
  }
};
