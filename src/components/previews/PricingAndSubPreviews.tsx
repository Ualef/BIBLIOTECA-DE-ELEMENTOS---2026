import React, { useCallback, useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../../utils/codeGenerator';

interface PricingAndSubProps {
  templateKey: string;
  onToast: (msg: string) => void;
  isLive?: boolean;
  onDismissLive?: () => void;
}

const FeatureMatrixPreview: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const [onlyDiff, setOnlyDiff] = useState(false);

  const rows = [
    { label: 'SSL & CDN', vals: ['✓', '✓', '✓'], shared: true },
    { label: 'UI Kit Base', vals: ['✓', '✓', '✓'], shared: true },
    { label: 'Reflexo 1.5px', vals: ['—', '✓', '✓'], shared: false },
    { label: 'Domínios', vals: ['1', 'Ilimitados', 'Ilimitados'], shared: false },
    { label: 'SLA Dedicado', vals: ['—', '2h', '99,99%'], shared: false },
  ];
  const visibleRows = onlyDiff ? rows.filter((r) => !r.shared) : rows;

  return (
    <div className="pricing-matrix-wrap">
      <div className="matrix-topbar">
        <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">Comparar planos</span>
        <button
          type="button"
          role="switch"
          aria-checked={onlyDiff}
          className={`matrix-diff-toggle ${onlyDiff ? 'active' : ''}`}
          onClick={() => setOnlyDiff((v) => !v)}
        >
          <span>{onlyDiff ? 'Apenas diferenças' : 'Ver todos os recursos'}</span>
        </button>
      </div>

      <div className="matrix-grid">
        <div className="matrix-col">
          <span className="matrix-tier">Essencial</span>
          <strong className="matrix-price tabular-nums">R$ 39</strong>
          <div className="matrix-rows">
            {visibleRows.map((r) => (
              <div key={r.label} className="matrix-cell">
                <span>{r.label}</span>
                <strong>{r.vals[0]}</strong>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="matrix-btn"
            onClick={() => onToast('Plano Essencial selecionado')}
          >
            Escolher
          </button>
        </div>

        <div className="matrix-col matrix-col-pro">
          <span className="matrix-tier">Pro</span>
          <strong className="matrix-price tabular-nums">R$ 79</strong>
          <div className="matrix-rows">
            {visibleRows.map((r) => (
              <div key={r.label} className="matrix-cell">
                <span>{r.label}</span>
                <strong>{r.vals[1]}</strong>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="matrix-btn primary"
            onClick={() => onToast('Plano Pro recomendado selecionado!')}
          >
            Assinar Pro
          </button>
        </div>

        <div className="matrix-col">
          <span className="matrix-tier">Scale</span>
          <strong className="matrix-price tabular-nums">R$ 159</strong>
          <div className="matrix-rows">
            {visibleRows.map((r) => (
              <div key={r.label} className="matrix-cell">
                <span>{r.label}</span>
                <strong>{r.vals[2]}</strong>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="matrix-btn"
            onClick={() => onToast('Plano Scale selecionado')}
          >
            Escolher
          </button>
        </div>
      </div>
    </div>
  );
};

const ScaleSliderPricing: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const [volumeK, setVolumeK] = useState(15);
  const discountPct = volumeK >= 35 ? 0.25 : volumeK >= 20 ? 0.18 : volumeK >= 10 ? 0.1 : 0;
  const rawPrice = 29 + volumeK * 3.8;
  const finalPrice = Math.round(rawPrice * (1 - discountPct));
  const saved = Math.round(rawPrice - finalPrice);
  const pctFill = ((volumeK - 1) / 49) * 100;

  return (
    <div className="pricing-card-liquid">
      <div className="pricing-head">
        <span className="pricing-plan-name">Escala Dinâmica</span>
        <span className="offer-tag discount tabular-nums">
          {discountPct > 0 ? `-${Math.round(discountPct * 100)}% volume` : 'Base inicial'}
        </span>
      </div>

      <div className="price-row tabular-nums">
        <span className="price-main">R$ {finalPrice}</span>
        <span className="price-period">/mês · {volumeK}k acessos</span>
      </div>

      <div className="scale-slider-box">
        <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
          <span>Volume mensal</span>
          <strong className="text-[var(--text-primary)]">{volumeK}.000 req/mês</strong>
        </div>
        <input
          type="range"
          min={1}
          max={50}
          value={volumeK}
          onChange={(e) => setVolumeK(Number(e.target.value))}
          aria-label="Volume de acessos mensais em milhares"
          className="specular-range"
          style={{
            background: `linear-gradient(90deg, var(--text-primary) 0%, var(--text-primary) ${pctFill}%, var(--surface-2) ${pctFill}%)`,
          }}
        />
        <div className="flex items-center justify-between text-[10.5px] text-[var(--text-muted)] tabular-nums">
          <span>1k</span>
          <span>{saved > 0 ? `Economia de R$ ${saved}/mês` : 'Sem taxa extra'}</span>
          <span>50k</span>
        </div>
      </div>

      <button
        type="button"
        className="cta-full"
        onClick={() => onToast(`Plano de ${volumeK}k/mês (R$ ${finalPrice}) selecionado!`)}
      >
        Contratar {volumeK}k acessos
      </button>
    </div>
  );
};

const CostPerDayPricing: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      className={`cost-day-card ${revealed ? 'is-revealed' : ''}`}
      onPointerEnter={() => setRevealed(true)}
      onPointerLeave={() => setRevealed(false)}
      onClick={() => setRevealed((v) => !v)}
    >
      <div className="pricing-head">
        <span className="pricing-plan-name">Plano Pro</span>
        <span className="cost-context-chip">Menos que 1 café</span>
      </div>

      <div className="price-row tabular-nums">
        <span className="price-main" style={{ fontSize: 32 }}>
          R$ 2,60
        </span>
        <span className="price-period">/dia</span>
      </div>

      <div className="cost-reveal-drawer">
        <div className="cost-reveal-inner tabular-nums">
          <span>Equivale a R$ 78/mês</span>
          <span>ou R$ 790/ano (-15%)</span>
        </div>
      </div>

      <button
        type="button"
        className="cta-full"
        onClick={(e) => {
          e.stopPropagation();
          onToast('Plano Pro (R$ 2,60/dia) ativado!');
        }}
      >
        Assinar por R$ 2,60/dia
      </button>
    </div>
  );
};

const ModularBuilderPricing: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const addons = [
    { id: 'support', label: 'Suporte Prioritário', price: 29 },
    { id: 'templates', label: 'Templates Extras', price: 39 },
    { id: 'consulting', label: 'Consultoria 1:1', price: 89 },
  ];
  const [selected, setSelected] = useState<Record<string, boolean>>({
    support: true,
    templates: false,
    consulting: false,
  });

  const activeCount = Object.values(selected).filter(Boolean).length;
  const addonSum = addons.reduce((acc, a) => acc + (selected[a.id] ? a.price : 0), 0);
  const rawTotal = 79 + addonSum;
  const hasComboDiscount = activeCount >= 2;
  const finalTotal = hasComboDiscount ? Math.round(rawTotal * 0.85) : rawTotal;

  return (
    <div className="modular-builder-card">
      <div className="pricing-head">
        <span className="pricing-plan-name">Monte Seu Pacote</span>
        {hasComboDiscount ? (
          <span className="offer-tag discount">Combo -15%</span>
        ) : (
          <span className="text-[11px] text-[var(--text-muted)]">2+ extras = -15%</span>
        )}
      </div>

      <div className="modular-addons">
        {addons.map((a) => {
          const on = Boolean(selected[a.id]);
          return (
            <button
              key={a.id}
              type="button"
              role="switch"
              aria-checked={on}
              className={`modular-addon-row ${on ? 'is-active' : ''}`}
              onClick={() => setSelected((prev) => ({ ...prev, [a.id]: !prev[a.id] }))}
            >
              <span className="text-xs font-medium text-[var(--text-primary)]">+ {a.label}</span>
              <span className="inline-flex items-center gap-2 tabular-nums">
                <span className="text-[11px] text-[var(--text-secondary)]">R$ {a.price}</span>
                <span className="modular-switch-pill" aria-hidden="true">
                  <span className="modular-switch-knob" />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-baseline justify-between pt-1 border-t border-[var(--border-subtle)] tabular-nums">
        <span className="text-xs text-[var(--text-secondary)]">Total do pacote</span>
        <div className="inline-flex items-baseline gap-1.5">
          {hasComboDiscount && <span className="price-old">R$ {rawTotal}</span>}
          <strong className="text-xl text-[var(--text-primary)]">R$ {finalTotal}/mês</strong>
        </div>
      </div>

      <button
        type="button"
        className="cta-full"
        onClick={() => onToast(`Pacote personalizado (R$ ${finalTotal}/mês) salvo!`)}
      >
        Confirmar pacote
      </button>
    </div>
  );
};

const ScratchCouponPricing: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const [revealed, setRevealed] = useState(false);
  const [displayPrice, setDisplayPrice] = useState(120);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = displayPrice;
    const targetVal = revealed ? 90 : 120;
    if (startVal === targetVal) return;

    const startTime = performance.now();
    const dur = 420;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPrice(Math.round(startVal + (targetVal - startVal) * eased));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [revealed]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleReveal = useCallback(() => {
    if (!revealed) {
      setRevealed(true);
      onToast('Cupom VIP25 revelado! -25% aplicado.');
    }
  }, [revealed, onToast]);

  return (
    <div className="flash-offer-card">
      <div className="pricing-head">
        <span className="pricing-plan-name">Acesso Studio</span>
        <span className={`offer-tag ${revealed ? 'discount' : ''}`}>
          {revealed ? '-25% OFF' : 'Passe ou toque abaixo'}
        </span>
      </div>

      <div className="price-row tabular-nums">
        {revealed && <span className="price-old">R$ 120</span>}
        <span className="price-main">R$ {displayPrice}</span>
        <span className="price-period">/mês</span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={revealed ? 'Cupom VIP25 revelado, clique para copiar' : 'Deslize ou toque para revelar cupom'}
        className={`scratch-coupon-box ${revealed ? 'is-revealed' : ''}`}
        onPointerEnter={handleReveal}
        onPointerDown={handleReveal}
        onClick={async () => {
          if (!revealed) {
            handleReveal();
            return;
          }
          await copyToClipboard('VIP25');
          onToast('Cupom VIP25 copiado!');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleReveal();
          }
        }}
      >
        <span className="scratch-code tabular-nums">VIP25</span>
        <span className="scratch-veil" aria-hidden="true">
          Passe o cursor ou toque para revelar
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="cta-full"
          onClick={() => onToast(`Checkout com R$ ${displayPrice}/mês iniciado!`)}
        >
          {revealed ? 'Aplicar VIP25 (R$ 90)' : 'Garantir acesso'}
        </button>
        {revealed && (
          <button
            type="button"
            className="px-2.5 py-2 text-[11px] font-medium rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
            onClick={() => setRevealed(false)}
          >
            Cobrir
          </button>
        )}
      </div>
    </div>
  );
};

const PixVsCardPricing: React.FC<{ onToast: (msg: string) => void }> = ({ onToast }) => {
  const [method, setMethod] = useState<'pix' | 'card'>('pix');

  return (
    <div className="sub-widget">
      <div className="billing-switch" role="tablist" aria-label="Forma de pagamento">
        <button
          type="button"
          role="tab"
          aria-selected={method === 'pix'}
          className={`billing-opt ${method === 'pix' ? 'active' : ''}`}
          onClick={() => setMethod('pix')}
        >
          <span>Pix à vista</span>
          <span className="save-chip">-12%</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={method === 'card'}
          className={`billing-opt ${method === 'card' ? 'active' : ''}`}
          onClick={() => setMethod('card')}
        >
          Cartão 12x
        </button>
      </div>

      <div key={method} className="pix-price-swap tabular-nums">
        {method === 'pix' ? (
          <>
            <div className="price-row">
              <span className="price-old">R$ 297</span>
              <span className="price-main">R$ 261</span>
              <span className="price-period">à vista no Pix</span>
            </div>
            <span className="text-[11.5px] text-[#22c55e] font-medium">
              Liberação imediata · Economia de R$ 36
            </span>
          </>
        ) : (
          <>
            <div className="price-row">
              <span className="price-period" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                12x
              </span>
              <span className="price-main">R$ 24,75</span>
              <span className="price-period">sem juros</span>
            </div>
            <span className="text-[11.5px] text-[var(--text-secondary)]">
              Total de R$ 297,00 no cartão de crédito
            </span>
          </>
        )}
      </div>

      <button
        type="button"
        className="cta-full"
        onClick={() =>
          onToast(
            method === 'pix'
              ? 'QR Code Pix (R$ 261) gerado!'
              : 'Checkout parcelado em 12x de R$ 24,75 aberto!'
          )
        }
      >
        {method === 'pix' ? 'Pagar com Pix' : 'Parcelar em 12x'}
      </button>
    </div>
  );
};

export const PricingAndSubPreview: React.FC<PricingAndSubProps> = ({
  templateKey,
  onToast,
  isLive,
  onDismissLive,
}) => {
  // Flash countdown (2h 48m 19s = 10099s)
  const [secondsLeft, setSecondsLeft] = useState(10099);
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [seats, setSeats] = useState(5);
  const [couponCode, setCouponCode] = useState('BEMVINDO20');
  const [couponApplied, setCouponApplied] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (templateKey !== 'pricing-flash-banner') return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 10099));
    }, 1000);
    return () => window.clearInterval(id);
  }, [templateKey]);

  const pad = (n: number) => String(n).padStart(2, '0');
  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  switch (templateKey) {
    // ========================================================================
    // PRICING (18)
    // ========================================================================
    case 'pricing-pro-reflexo':
      return (
        <div className="pricing-card-reflexo">
          <div className="pricing-head">
            <span className="pricing-plan-name">Plano Pro</span>
            <span className="offer-tag">Mais escolhido</span>
          </div>
          <div className="price-row tabular-nums">
            <span className="price-old">R$ 119</span>
            <span className="price-main">R$ 79</span>
            <span className="price-period">/mês</span>
          </div>
          <ul className="pricing-features">
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span>Projetos e domínios ilimitados</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span>Suporte prioritário em 2h</span>
            </li>
          </ul>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Oferta Plano Pro selecionada!')}
          >
            Aproveitar oferta
          </button>
        </div>
      );

    case 'pricing-liquid-offer':
      return (
        <div className="pricing-card-liquid">
          <div className="pricing-head">
            <span className="pricing-plan-name">Studio Pass</span>
            <span className="offer-tag discount">-40% OFF</span>
          </div>
          <div className="price-row tabular-nums">
            <span className="price-old">R$ 149</span>
            <span className="price-main">R$ 89</span>
            <span className="price-period">/mês</span>
          </div>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Desconto de 40% aplicado!')}
          >
            Garantir 40% OFF
          </button>
        </div>
      );

    case 'pricing-flash-banner':
      return (
        <div className="flash-offer-card">
          <div className="pricing-head">
            <span className="pricing-plan-name">Oferta de Lançamento</span>
            <span className="offer-tag discount">CUPOM40</span>
          </div>
          <div className="countdown-row">
            <span>Encerra em</span>
            <span className="countdown-timer tabular-nums">
              {pad(hrs)}h : {pad(mins)}m : {pad(secs)}s
            </span>
          </div>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Cupom CUPOM40 resgatado!')}
          >
            Resgatar desconto
          </button>
        </div>
      );

    case 'pricing-lifetime-pass':
      return (
        <div className="lifetime-card">
          <div className="pricing-head">
            <span className="pricing-plan-name">Acesso Vitalício</span>
            <span className="text-[11px] text-[var(--text-secondary)] font-medium">Pagamento único</span>
          </div>
          <div className="price-row tabular-nums">
            <span className="price-main">R$ 297</span>
            <span className="price-period">sem mensalidades</span>
          </div>
          <div className="scarcity-track">
            <div className="scarcity-fill" />
          </div>
          <div className="scarcity-caption tabular-nums">
            <span>86% vendido</span>
            <span>Restam 14 vagas</span>
          </div>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Acesso Vitalício reservado!')}
          >
            Garantir acesso vitalício
          </button>
        </div>
      );

    case 'pricing-compare-mini':
      return (
        <div className="mini-tiers">
          <div className="tier-box">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Starter</span>
            <strong className="text-xl tabular-nums">R$ 29</strong>
            <button
              type="button"
              className="w-full py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              onClick={() => onToast('Plano Starter selecionado')}
            >
              Começar
            </button>
          </div>
          <div className="tier-box featured">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Scale • Pro</span>
            <strong className="text-xl tabular-nums">R$ 79</strong>
            <button
              type="button"
              className="w-full py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
              onClick={() => onToast('Plano Pro selecionado')}
            >
              Assinar
            </button>
          </div>
        </div>
      );

    case 'pricing-bundle-card':
      return (
        <div className="pricing-card-reflexo">
          <div className="pricing-head">
            <span className="pricing-plan-name">Combo Completo</span>
            <span className="offer-tag discount">Economize R$ 118</span>
          </div>
          <div className="bundle-pills">
            <span className="bundle-chip">UI Kit Pro</span>
            <span className="bundle-chip">Templates</span>
            <span className="bundle-chip">Ícones</span>
          </div>
          <div className="price-row tabular-nums">
            <span className="price-old">R$ 267</span>
            <span className="price-main">R$ 149</span>
            <span className="price-period">pacote único</span>
          </div>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Combo Completo adicionado!')}
          >
            Garantir combo
          </button>
        </div>
      );

    case 'pricing-enterprise-card':
      return (
        <div className="enterprise-card">
          <div className="pricing-head">
            <span className="pricing-plan-name">Enterprise</span>
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">SLA 99,99%</span>
          </div>
          <div className="price-row">
            <span className="price-main" style={{ fontSize: 23 }}>
              Sob consulta
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Infraestrutura dedicada, SSO SAML e gerente de conta exclusivo.
          </p>
          <button
            type="button"
            className="w-full py-2.5 text-xs font-medium rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            onClick={() => onToast('Solicitação enviada ao time Enterprise!')}
          >
            Falar com especialista
          </button>
        </div>
      );

    case 'pricing-trial-card':
      return (
        <div className="flash-offer-card">
          <div className="pricing-head">
            <span className="pricing-plan-name">Teste Grátis</span>
            <span className="offer-tag">14 dias</span>
          </div>
          <div className="price-row tabular-nums">
            <span className="price-main">R$ 0</span>
            <span className="price-period">sem cartão de crédito</span>
          </div>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Período de 14 dias grátis ativado!')}
          >
            Começar teste grátis
          </button>
        </div>
      );

    case 'pricing-feature-matrix':
      return <FeatureMatrixPreview onToast={onToast} />;

    case 'pricing-scale-slider':
      return <ScaleSliderPricing onToast={onToast} />;

    case 'pricing-cost-per-day':
      return <CostPerDayPricing onToast={onToast} />;

    case 'pricing-batch-timeline':
      return (
        <div className="batch-timeline-card">
          <div className="pricing-head">
            <span className="pricing-plan-name">Lotes Founding Member</span>
            <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
              Restam 6 vagas
            </span>
          </div>

          <div className="batch-steps">
            <div className="batch-step is-closed">
              <span className="batch-tag">Lote 01</span>
              <strong className="tabular-nums">R$ 97</strong>
              <span className="batch-status">Encerrado</span>
            </div>

            <div className="batch-step is-active">
              <span className="batch-tag">Lote 02</span>
              <strong className="tabular-nums">R$ 147</strong>
              <span className="batch-status">Ativo agora</span>
            </div>

            <div className="batch-step is-upcoming">
              <span className="batch-tag">Lote 03</span>
              <strong className="tabular-nums">R$ 217</strong>
              <span className="batch-status">Em breve</span>
            </div>
          </div>

          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Vaga reservada no Lote 02 (R$ 147)!')}
          >
            Garantir Lote 02 · R$ 147
          </button>
        </div>
      );

    case 'pricing-modular-builder':
      return <ModularBuilderPricing onToast={onToast} />;

    case 'pricing-vs-allinone':
      return (
        <div className="vs-allinone-grid">
          <div className="vs-col-separate">
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">Ferramentas avulsas</span>
            <div className="vs-item-list tabular-nums">
              <div><span>UI System</span><span>R$ 95</span></div>
              <div><span>Hospedagem</span><span>R$ 79</span></div>
              <div><span>Analytics</span><span>R$ 65</span></div>
              <div><span>Auth & API</span><span>R$ 89</span></div>
            </div>
            <div className="vs-total-old tabular-nums">
              <span>Total</span>
              <strong>R$ 328/mês</strong>
            </div>
          </div>

          <div className="vs-col-unified">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[var(--text-primary)]">Tudo-em-Um</span>
              <span className="offer-tag discount">-76%</span>
            </div>
            <div className="price-row tabular-nums">
              <span className="price-main" style={{ fontSize: 24 }}>R$ 79</span>
              <span className="price-period">/mês</span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Tudo unificado em uma única assinatura limpa.
            </p>
            <button
              type="button"
              className="cta-full"
              onClick={() => onToast('Plano Tudo-em-Um (R$ 79/mês) selecionado!')}
            >
              Unificar agora
            </button>
          </div>
        </div>
      );

    case 'pricing-scratch-coupon':
      return <ScratchCouponPricing onToast={onToast} />;

    case 'pricing-zero-risk':
      return (
        <div className="zero-risk-card">
          <div className="pricing-head">
            <div className="inline-flex items-center gap-2">
              <span className="shield-seal" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <span className="pricing-plan-name">Garantia Blindada</span>
            </div>
            <span className="offer-tag">7 dias Risco Zero</span>
          </div>

          <div className="price-row tabular-nums">
            <span className="price-main">R$ 97</span>
            <span className="price-period">acesso imediato</span>
          </div>

          <div className="risk-ruler">
            <div className="risk-step">
              <strong>Hoje</strong>
              <span>Acesso imediato</span>
            </div>
            <div className="risk-step">
              <strong>Dia 6</strong>
              <span>Lembrete antes</span>
            </div>
            <div className="risk-step">
              <strong>1 clique</strong>
              <span>Reembolso total</span>
            </div>
          </div>

          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Acesso liberado com Garantia Risco Zero de 7 dias!')}
          >
            Testar sem risco agora
          </button>
        </div>
      );

    case 'pricing-pix-vs-card':
      return <PixVsCardPricing onToast={onToast} />;

    case 'pricing-sticky-bar':
      return (
        <div className="sticky-conversion-bar">
          <div className="sticky-bar-info">
            <strong className="text-[13px] text-[var(--text-primary)] truncate">Kit UI Pro</strong>
            <span className="text-xs text-[var(--text-secondary)] tabular-nums">R$ 79/mês · Lote 02</span>
          </div>

          <div className="inline-flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="sticky-cta-reflexo"
              onClick={() => onToast('Oferta Kit UI Pro selecionada na barra inferior!')}
            >
              <span>Garantir oferta</span>
            </button>
            {isLive && onDismissLive && (
              <button
                type="button"
                aria-label="Fechar barra"
                className="w-7 h-7 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
                onClick={onDismissLive}
              >
                ×
              </button>
            )}
          </div>
        </div>
      );

    // ========================================================================
    // SUBSCRIPTIONS (8)
    // ========================================================================
    case 'sub-billing-toggle':
      return (
        <div className="sub-widget">
          <div className="billing-switch">
            <button
              type="button"
              className={`billing-opt ${cycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setCycle('monthly')}
            >
              Mensal
            </button>
            <button
              type="button"
              className={`billing-opt ${cycle === 'yearly' ? 'active' : ''}`}
              onClick={() => setCycle('yearly')}
            >
              <span>Anual</span>
              <span className="save-chip">-25%</span>
            </button>
          </div>
          <div className="price-row tabular-nums">
            <span className="price-main">{cycle === 'monthly' ? 'R$ 99' : 'R$ 74'}</span>
            <span className="price-period">
              {cycle === 'monthly' ? '/mês cobrado mensalmente' : '/mês no plano anual'}
            </span>
          </div>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast(`Ciclo ${cycle === 'monthly' ? 'Mensal' : 'Anual'} confirmado!`)}
          >
            Continuar com plano
          </button>
        </div>
      );

    case 'sub-status-card':
      return (
        <div className="sub-widget">
          <div className="sub-status-row">
            <span className="pricing-plan-name">Plano Pro</span>
            <span className="active-pill">● Ativa</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Próxima cobrança de <strong className="text-[var(--text-primary)] tabular-nums">R$ 79,00</strong> em 26 Dez, 2026.
          </p>
          <div className="card-mask-pill tabular-nums">
            <span>Cartão •••• 4242</span>
            <button
              type="button"
              className="px-2 py-0.5 text-[11px] rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              onClick={() => onToast('Abrindo métodos de pagamento...')}
            >
              Alterar
            </button>
          </div>
        </div>
      );

    case 'sub-usage-meter':
      return (
        <div className="sub-widget">
          <div className="sub-status-row">
            <span className="pricing-plan-name">Créditos Mensais</span>
            <span className="slider-val-pill tabular-nums">84%</span>
          </div>
          <div className="usage-bar-track">
            <div className="usage-bar-fill" />
          </div>
          <div className="sub-status-row">
            <span className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">
              8.420 de 10.000 usados
            </span>
            <button
              type="button"
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
              onClick={() => onToast('Abrindo planos superiores...')}
            >
              Upgrade
            </button>
          </div>
        </div>
      );

    case 'sub-seat-stepper':
      return (
        <div className="sub-widget">
          <div className="sub-status-row">
            <span className="pricing-plan-name">Assentos da Equipe</span>
            <span className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">R$ 29 / membro</span>
          </div>
          <div className="seat-stepper-box">
            <button
              type="button"
              className="step-btn"
              aria-label="Diminuir assentos"
              onClick={() => setSeats((s) => Math.max(1, s - 1))}
            >
              −
            </button>
            <strong className="text-[13.5px] tabular-nums">
              {seats} {seats === 1 ? 'membro' : 'membros'}
            </strong>
            <button
              type="button"
              className="step-btn"
              aria-label="Aumentar assentos"
              onClick={() => setSeats((s) => Math.min(99, s + 1))}
            >
              +
            </button>
          </div>
          <div className="sub-status-row">
            <span className="text-xs text-[var(--text-secondary)]">Total recorrente</span>
            <strong className="text-sm tabular-nums">R$ {seats * 29}/mês</strong>
          </div>
        </div>
      );

    case 'sub-checkout-summary':
      return (
        <div className="sub-widget">
          <div className="checkout-line tabular-nums">
            <span>Plano Pro (Anual)</span>
            <span>R$ 948,00</span>
          </div>
          <div className="checkout-line tabular-nums" style={{ color: 'var(--custom-glint-hex, #22c55e)' }}>
            <span>Desconto primeiro ano</span>
            <span>− R$ 237,00</span>
          </div>
          <div className="checkout-total tabular-nums">
            <span>Total hoje</span>
            <span>R$ 711,00</span>
          </div>
          <button
            type="button"
            className="cta-full"
            onClick={() => onToast('Assinatura confirmada com sucesso!')}
          >
            Confirmar assinatura
          </button>
          <span className="guarantee-note">Cancele quando quiser • Garantia de 7 dias</span>
        </div>
      );

    case 'sub-coupon-widget':
      return (
        <div className="sub-widget">
          <div className="sub-status-row">
            <span className="pricing-plan-name">Cupom de Desconto</span>
            {couponApplied && <span className="offer-tag discount">-20% ativo</span>}
          </div>
          <div className="coupon-row">
            <input
              type="text"
              className="coupon-input"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value.toUpperCase());
                setCouponApplied(false);
              }}
              aria-label="Código do cupom"
            />
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
              onClick={() => {
                if (couponCode.trim().length >= 4) {
                  setCouponApplied(true);
                  onToast(`Cupom ${couponCode.trim()} aplicado!`);
                } else {
                  onToast('Informe um código válido');
                }
              }}
            >
              Aplicar
            </button>
          </div>
          <span className="text-[11.5px] text-[var(--text-secondary)]">
            {couponApplied
              ? 'Desconto de 20% aplicado na próxima fatura.'
              : 'Clique em aplicar para validar o desconto na fatura.'}
          </span>
        </div>
      );

    case 'sub-invoices-card':
      return (
        <div className="sub-widget">
          <div className="sub-status-row">
            <span className="pricing-plan-name">Últimas Faturas</span>
            <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">2026</span>
          </div>
          {[
            { label: 'Nov 2026 • R$ 79,00', toast: 'Recibo Nov/2026 baixado!' },
            { label: 'Out 2026 • R$ 79,00', toast: 'Recibo Out/2026 baixado!' },
          ].map((inv) => (
            <div key={inv.label} className="invoice-row tabular-nums">
              <span>{inv.label}</span>
              <button
                type="button"
                className="px-2 py-0.5 text-[11px] rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                onClick={() => onToast(inv.toast)}
              >
                PDF
              </button>
            </div>
          ))}
        </div>
      );

    case 'sub-retention-card':
      return (
        <div className="sub-widget">
          <div className="sub-status-row">
            <span className="pricing-plan-name">Precisa de uma pausa?</span>
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">
              {isPaused ? 'Pausada (30d)' : 'Ativa'}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Congele sua cobrança por 30 dias mantendo seus projetos salvos.
          </p>
          <button
            type="button"
            className="w-full py-2 text-xs font-medium rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            onClick={() => {
              const next = !isPaused;
              setIsPaused(next);
              onToast(next ? 'Assinatura pausada por 30 dias' : 'Assinatura reativada');
            }}
          >
            {isPaused ? 'Retomar assinatura' : 'Pausar por 30 dias'}
          </button>
        </div>
      );

    default:
      return null;
  }
};
