import React, { useEffect, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import { copyToClipboard } from '../../utils/codeGenerator';

interface PopupPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
  isLive?: boolean;
  onDismissLive?: () => void;
}

const LIVE_BUYERS = [
  { initials: 'LM', name: 'Lucas M.', city: 'São Paulo', plan: 'Plano Pro', time: 'há 3 min' },
  { initials: 'AC', name: 'Ana Clara', city: 'Curitiba', plan: 'Plano Studio', time: 'há 6 min' },
  { initials: 'RF', name: 'Rafael F.', city: 'Belo Horizonte', plan: 'Plano Pro', time: 'há 9 min' },
];

const TIER_BUYERS = [
  { initials: 'MR', name: 'Mariana R.', action: 'acabou de ativar o', plan: 'Acesso Vitalício + Bônus', tag: 'Mais completo' },
  { initials: 'TP', name: 'Thiago P.', action: 'garantiu agora o', plan: 'Acesso Vitalício + Bônus', tag: 'Upgrade anual' },
];

const HIDDEN_PERKS = [
  { code: 'VIP30', title: '+30% de desconto extra', desc: 'Válido na primeira cobrança ou acesso vitalício.' },
  { code: 'BONUS2X', title: '2 meses bônus grátis', desc: 'Adicionados automaticamente ao finalizar hoje.' },
  { code: 'SUPORTEPRO', title: 'Onboarding VIP incluso', desc: 'Configuração assistida sem custo adicional.' },
];

export const PopupPreview: React.FC<PopupPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
  isLive = false,
  onDismissLive,
}) => {
  const isLight = theme === 'light';
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4.2s';

  const [dismissed, setDismissed] = useState(false);
  const [buyerIdx, setBuyerIdx] = useState(0);
  const [tierIdx, setTierIdx] = useState(0);
  const [flashSec, setFlashSec] = useState(599); // 09:59
  const [volume24h, setVolume24h] = useState(64);
  const [viewersNow, setViewersNow] = useState(19);
  const [bonusSec, setBonusSec] = useState(300); // 05:00
  const [cartSec, setCartSec] = useState(285); // 04:45
  const [lotRemaining, setLotRemaining] = useState(3);
  const [perkIndex, setPerkIndex] = useState<number | null>(null);

  // Auto-rotate buyers on live purchase & tier anchor
  useEffect(() => {
    if (templateKey !== 'popup-live-purchase' && templateKey !== 'popup-tier-anchor') return;
    const id = window.setInterval(() => {
      if (templateKey === 'popup-live-purchase') {
        setBuyerIdx((i) => (i + 1) % LIVE_BUYERS.length);
      } else {
        setTierIdx((i) => (i + 1) % TIER_BUYERS.length);
      }
    }, 3600);
    return () => window.clearInterval(id);
  }, [templateKey]);

  // Countdown timers
  useEffect(() => {
    if (
      templateKey !== 'popup-flash-liquid' &&
      templateKey !== 'popup-time-bonus' &&
      templateKey !== 'popup-cart-reserve'
    ) {
      return;
    }
    const id = window.setInterval(() => {
      if (templateKey === 'popup-flash-liquid') setFlashSec((s) => (s > 0 ? s - 1 : 599));
      if (templateKey === 'popup-time-bonus') setBonusSec((s) => (s > 0 ? s - 1 : 300));
      if (templateKey === 'popup-cart-reserve') setCartSec((s) => (s > 0 ? s - 1 : 285));
    }, 1000);
    return () => window.clearInterval(id);
  }, [templateKey]);

  // Subtle realistic counters for 24h volume & active viewers
  useEffect(() => {
    if (templateKey !== 'popup-24h-volume' && templateKey !== 'popup-active-viewers') return;
    const id = window.setInterval(() => {
      if (templateKey === 'popup-24h-volume') {
        setVolume24h((v) => (v < 69 ? v + 1 : 64));
      } else {
        setViewersNow((n) => (n === 19 ? 21 : n === 21 ? 18 : 19));
      }
    }, 4200);
    return () => window.clearInterval(id);
  }, [templateKey]);

  const fmtMMSS = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleClose = () => {
    if (isLive && onDismissLive) {
      onDismissLive();
    } else {
      setDismissed(true);
    }
  };

  if (!isLive && dismissed) {
    return (
      <button
        type="button"
        onClick={() => setDismissed(false)}
        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        Reexibir notificação
      </button>
    );
  }

  const peakColor = isLight
    ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.55)', strong: 'rgba(0,0,0,0.88)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.45)', medium: 'rgba(255,255,255,0.85)', strong: 'rgba(255,255,255,1)' }[intensity];

  const secColor = isLight
    ? { subtle: 'rgba(0,0,0,0.08)', medium: 'rgba(0,0,0,0.16)', strong: 'rgba(0,0,0,0.28)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.10)', medium: 'rgba(255,255,255,0.22)', strong: 'rgba(255,255,255,0.40)' }[intensity];

  const glassBlur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];
  const glassAlpha = { subtle: '0.07', medium: '0.13', strong: '0.21' }[intensity];

  switch (templateKey) {
    // 1. Toast de Compra em Tempo Real (Prova Social)
    case 'popup-live-purchase': {
      const b = LIVE_BUYERS[buyerIdx];
      return (
        <div
          className="popup-toast-glow w-full max-w-[360px]"
          onClick={() => setBuyerIdx((i) => (i + 1) % LIVE_BUYERS.length)}
          role="region"
          aria-label="Notificação de compra recente"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[var(--surface-2)] border border-[var(--border-strong)] flex items-center justify-center text-[11px] font-bold shrink-0">
              {b.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] leading-snug text-[var(--text-primary)] m-0">
                <strong>{b.name}</strong> de {b.city} garantiu o <strong>{b.plan}</strong>
              </p>
              <span className="text-[10.5px] text-[var(--text-muted)] tabular-nums">
                ✓ Compra verificada · {b.time}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            aria-label="Fechar notificação"
            className="w-6 h-6 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] flex items-center justify-center text-sm shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      );
    }

    // 2. Pop-up Liquid Glass com Cronômetro (Oferta Relâmpago)
    case 'popup-flash-liquid': {
      const pct = Math.max(4, Math.round((flashSec / 599) * 100));
      return (
        <div
          className="popup-liquid-capsule w-full max-w-[380px]"
          style={
            {
              '--pl-blur': glassBlur,
              '--pl-alpha': glassAlpha,
            } as React.CSSProperties
          }
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
              <span className="w-2 h-2 rounded-full bg-[#f59e0b]" />
              Oferta relâmpago ativa
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums bg-[var(--text-primary)] text-[var(--page-bg)]">
                {fmtMMSS(flashSec)}
              </span>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar pop-up"
                className="w-5 h-5 rounded-full text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>

          <div className="w-full h-1 rounded-full bg-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--text-primary)] transition-[width] duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={async () => {
                await copyToClipboard('OFERTA20');
                onToast('Cupom OFERTA20 copiado!');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface-1)]/70 text-[11.5px] font-mono font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <span>OFERTA20</span>
              <span className="text-[10px] font-sans text-[var(--text-muted)]">Copiar</span>
            </button>

            <button
              type="button"
              onClick={() => onToast('Desconto OFERTA20 aplicado no checkout!')}
              className="px-3 py-1.5 rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] text-xs font-medium hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
            >
              Aproveitar agora →
            </button>
          </div>
        </div>
      );
    }

    // 3. Notificação de Volume em 24h (Demanda Alta)
    case 'popup-24h-volume':
      return (
        <button
          type="button"
          onClick={() => {
            setVolume24h((v) => v + 1);
            onToast('Demanda atualizada em tempo real.');
          }}
          className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[var(--comp-bg)] border border-[var(--border-strong)] shadow-lg hover:bg-[var(--surface-2)] transition-colors cursor-pointer max-w-full text-left"
        >
          <span className="live-beacon shrink-0" aria-hidden="true" />
          <div className="avatar-stack shrink-0" aria-hidden="true">
            <span>JM</span>
            <span>LC</span>
            <span>PA</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] tabular-nums truncate">
            <strong className="text-[var(--text-primary)] font-semibold">{volume24h} pessoas</strong> compraram nas últimas 24 horas
          </span>
        </button>
      );

    // 4. Pop-up de Exit-Intent (Resgate antes de Sair)
    case 'popup-exit-intent':
      return (
        <div
          className="popup-reflexo-modal w-full max-w-[390px]"
          style={
            {
              '--pm-peak': peakColor,
              '--pm-sec': secColor,
              '--pm-spd': speed,
            } as React.CSSProperties
          }
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Última chance · Antes de sair
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Dispensar oferta"
              className="w-6 h-6 rounded-md text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ×
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <h4 className="text-[15px] font-bold tracking-tight text-[var(--text-primary)] m-0">
              Leve 25% OFF antes de fechar
            </h4>
            <p className="text-[12px] leading-relaxed text-[var(--text-secondary)] m-0">
              Condição exclusiva liberada apenas para esta sessão. Garanta acesso completo com garantia de 14 dias.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onToast('Resgate de 25% OFF ativado!')}
              className="flex-1 py-2 px-3 rounded-xl bg-[var(--text-primary)] text-[var(--page-bg)] text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
            >
              Resgatar 25% OFF agora
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="py-2 px-3 rounded-xl border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Agora não
            </button>
          </div>
        </div>
      );

    // 5. Alerta de Escassez de Lote / Vagas
    case 'popup-lot-scarcity': {
      const fillPct = Math.min(98, 100 - lotRemaining * 2 - 1);
      return (
        <div className="w-full max-w-[360px] p-3.5 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-strong)] shadow-lg flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#f59e0b]">
              <span>●</span>
              <span>Lote 01 quase encerrado</span>
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar alerta"
              className="w-5 h-5 rounded text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ×
            </button>
          </div>

          <p className="text-[12px] leading-snug text-[var(--text-primary)] m-0 tabular-nums">
            <strong>{fillPct}% do Lote 01 preenchido</strong> — restam apenas{' '}
            <strong>{lotRemaining} vagas</strong> no valor promocional.
          </p>

          <div className="w-full h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#f59e0b] transition-all duration-300"
              style={{ width: `${fillPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] text-[var(--text-muted)]">
              Reajuste automático ao zerar
            </span>
            <button
              type="button"
              onClick={() => {
                setLotRemaining((v) => (v > 1 ? v - 1 : 3));
                onToast('Vaga reservada com o valor do Lote 01!');
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] text-[11px] font-semibold cursor-pointer"
            >
              Garantir vaga
            </button>
          </div>
        </div>
      );
    }

    // 6. Pop-up de Bônus Desbloqueado por Tempo na Página
    case 'popup-time-bonus':
      return (
        <div
          className="popup-liquid-capsule w-full max-w-[375px]"
          style={
            {
              '--pl-blur': glassBlur,
              '--pl-alpha': glassAlpha,
            } as React.CSSProperties
          }
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#22c55e] flex items-center justify-center text-xs font-bold shrink-0">
                ✦
              </span>
              <div>
                <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                  Bônus desbloqueado!
                </div>
                <div className="text-[10.5px] text-[var(--text-muted)] tabular-nums">
                  Expira em {fmtMMSS(bonusSec)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar bônus"
              className="w-5 h-5 rounded text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ×
            </button>
          </div>

          <p className="text-[12px] leading-snug text-[var(--text-primary)] m-0">
            Você liberou <strong>1 mês extra + pacote bônus</strong> por permanecer avaliando a plataforma.
          </p>

          <button
            type="button"
            onClick={() => onToast('1 mês extra + pacote bônus ativado!')}
            className="w-full py-1.5 px-3 rounded-xl bg-[var(--text-primary)] text-[var(--page-bg)] text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            Ativar benefício agora
          </button>
        </div>
      );

    // 7. Toast de Visitantes Ativos Agora (Concorrência Saudável)
    case 'popup-active-viewers':
      return (
        <button
          type="button"
          onClick={() => {
            setViewersNow((n) => n + 1);
            onToast('Contagem ao vivo atualizada.');
          }}
          className="popup-toast-glow max-w-[340px] cursor-pointer text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[var(--surface-2)] border border-[var(--border-strong)] flex items-center justify-center shrink-0">
              <span className="live-beacon" />
            </span>
            <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
              <strong className="text-[var(--text-primary)] font-semibold">{viewersNow} pessoas</strong> estão visualizando esta oferta agora
            </span>
          </div>
        </button>
      );

    // 8. Pop-up de Reserva de Carrinho / Condição Ativa
    case 'popup-cart-reserve':
      return (
        <div className="w-full max-w-[400px] px-3.5 py-2.5 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-strong)] shadow-lg flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] shrink-0" />
            <span className="text-[12px] text-[var(--text-primary)] tabular-nums truncate">
              Condição reservada por <strong>{fmtMMSS(cartSec)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToast('Retomando checkout reservado!')}
              className="px-3 py-1.5 rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] text-[11.5px] font-semibold cursor-pointer"
            >
              Finalizar agora
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Dispensar"
              className="px-2 py-1.5 rounded-lg text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Dispensar
            </button>
          </div>
        </div>
      );

    // 9. Notificação de Escolha do Plano Superior (Ancoragem de Ticket)
    case 'popup-tier-anchor': {
      const tb = TIER_BUYERS[tierIdx];
      return (
        <div
          onClick={() => setTierIdx((i) => (i + 1) % TIER_BUYERS.length)}
          className="popup-toast-glow w-full max-w-[375px] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[var(--text-primary)] text-[var(--page-bg)] flex items-center justify-center text-[11px] font-bold shrink-0">
              {tb.initials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#22c55e]">
                  ✦ {tb.tag}
                </span>
              </div>
              <p className="text-[12px] leading-snug text-[var(--text-primary)] m-0">
                <strong>{tb.name}</strong> {tb.action} <strong>{tb.plan}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            aria-label="Fechar notificação"
            className="w-6 h-6 rounded-md text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      );
    }

    // 10. Pop-up Interativo de Benefício Oculto (Micro-Gamificação)
    case 'popup-hidden-perk': {
      const revealed = perkIndex !== null ? HIDDEN_PERKS[perkIndex] : null;
      return (
        <div className="w-full max-w-[370px] p-4 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-strong)] shadow-xl flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Benefício surpresa
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar modal"
              className="w-5 h-5 rounded text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ×
            </button>
          </div>

          {!revealed ? (
            <>
              <p className="text-[12.5px] text-[var(--text-secondary)] m-0">
                Escolha um cartão abaixo para revelar sua vantagem exclusiva de hoje:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((boxIdx) => (
                  <button
                    key={boxIdx}
                    type="button"
                    onClick={() => setPerkIndex(boxIdx)}
                    className="py-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:-translate-y-0.5 active:scale-95 transition-all flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="text-base">✦</span>
                    <span className="text-[10.5px] font-semibold text-[var(--text-primary)]">
                      Abrir #{boxIdx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="mystery-card-reveal p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[13.5px] text-[var(--text-primary)]">{revealed.title}</strong>
                <span className="px-2 py-0.5 rounded bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[10.5px] font-mono font-bold">
                  {revealed.code}
                </span>
              </div>
              <p className="text-[11.5px] text-[var(--text-secondary)] m-0">{revealed.desc}</p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    await copyToClipboard(revealed.code);
                    onToast(`Benefício ${revealed.code} aplicado!`);
                  }}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] text-xs font-semibold cursor-pointer"
                >
                  Aplicar na hora
                </button>
                <button
                  type="button"
                  onClick={() => setPerkIndex(null)}
                  className="py-1.5 px-2.5 rounded-lg border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Trocar
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    default:
      return null;
  }
};
