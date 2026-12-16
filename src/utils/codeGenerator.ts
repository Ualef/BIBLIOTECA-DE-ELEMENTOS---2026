import { ComponentConfig, ComponentItem, ThemeMode } from '../types/catalog';
import { ProjectSession, SessionCustomizerState } from '../types/session';

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.setAttribute('readonly', '');
  el.style.position = 'fixed';
  el.style.left = '-9999px';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(el);
  return ok;
}

function getTokens(theme: ThemeMode, intensity: 'subtle' | 'medium' | 'strong' = 'medium') {
  const isLight = theme === 'light';
  const peakMap = isLight
    ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.55)', strong: 'rgba(0,0,0,0.88)' }
    : { subtle: 'rgba(255,255,255,0.45)', medium: 'rgba(255,255,255,0.85)', strong: 'rgba(255,255,255,1)' };
  const secMap = isLight
    ? { subtle: 'rgba(0,0,0,0.08)', medium: 'rgba(0,0,0,0.16)', strong: 'rgba(0,0,0,0.28)' }
    : { subtle: 'rgba(255,255,255,0.10)', medium: 'rgba(255,255,255,0.22)', strong: 'rgba(255,255,255,0.40)' };

  return {
    isLight,
    pageBg: isLight ? '#f4f4f6' : '#09090b',
    compBg: isLight ? '#ffffff' : '#141417',
    compBgHover: isLight ? '#fafafa' : '#1b1b20',
    surface2: isLight ? '#f8f8fa' : '#16161b',
    textPrimary: isLight ? '#18181b' : '#f4f4f5',
    textSecondary: isLight ? '#52525b' : '#a1a1aa',
    borderBase: isLight ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.08)',
    borderStrong: isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.16)',
    peak: peakMap[intensity],
    secondary: secMap[intensity],
  };
}

const waGleamIcon = (size = 18, fill = 'currentColor') =>
  `<span class="wa-icon-gleam" aria-hidden="true"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><path fill="${fill}" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.83-4.21-4.98-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.15 1.02-2.44.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.17 1.38Z"/></svg></span>`;

const WA_GLEAM_CSS = `@keyframes waGleam { 0%, 16% { transform: translateX(-125%) skewX(-18deg); } 52%, 100% { transform: translateX(155%) skewX(-18deg); } }
.wa-icon-gleam { position: relative; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; border-radius: 50%; flex-shrink: 0; }
.wa-icon-gleam::after { content: ""; position: absolute; inset: -40% -70%; background: linear-gradient(112deg, transparent 28%, rgba(255,255,255,0.22) 42%, rgba(255,255,255,0.96) 50%, rgba(255,255,255,0.22) 58%, transparent 72%); transform: translateX(-125%) skewX(-18deg); animation: waGleam 2.8s cubic-bezier(0.25,0.8,0.25,1) infinite; pointer-events: none; }`;

export function generateComponentSnippet(
  templateKey: string,
  theme: ThemeMode,
  config: ComponentConfig = {}
): string {
  const intensity = config.intensity ?? 'medium';
  const radius = config.radius ?? '14px';
  const speed = config.speed ?? '3.6s';
  const t = getTokens(theme, intensity);

  switch (templateKey) {
    case 'reflexo-btn':
      return `<!-- Botão com Reflexo na Borda (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<button class="btn-reflexo" type="button">
  <span>Explorar plataforma</span>
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
  </svg>
</button>

<style>
@property --angulo-reflexo {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}
.btn-reflexo {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 500;
  color: ${t.textPrimary};
  background-color: ${t.compBg};
  border: none;
  border-radius: ${config.radius ?? '999px'};
  cursor: pointer;
  isolation: isolate;
  transition: background-color 0.2s ease, transform 0.2s ease;
}
.btn-reflexo::before {
  content: "";
  position: absolute;
  inset: -1.5px;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--angulo-reflexo),
    ${t.borderBase} 0%, ${t.borderBase} 32%,
    ${t.secondary} 40%, ${t.borderBase} 48%,
    ${t.borderBase} 76%, ${t.peak} 88%, ${t.borderBase} 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: girar-reflexo ${speed} linear infinite;
}
.btn-reflexo:hover { background-color: ${t.compBgHover}; transform: translateY(-1px); }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'spotlight': {
      const size = { subtle: '85px', medium: '110px', strong: '145px' }[intensity];
      const alpha = t.isLight
        ? { subtle: '0.04', medium: '0.08', strong: '0.14' }[intensity]
        : { subtle: '0.09', medium: '0.16', strong: '0.28' }[intensity];
      const rgb = t.isLight ? '0,0,0' : '255,255,255';
      return `<button class="btn-spotlight" type="button">Luz Seguidora</button>

<style>
.btn-spotlight {
  --mx: 50%; --my: 50%;
  position: relative;
  padding: 13px 26px;
  font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.compBg};
  border: 1px solid ${t.borderBase}; border-radius: ${radius};
  cursor: pointer; overflow: hidden;
}
.btn-spotlight::before {
  content: ""; position: absolute; inset: 0;
  background: radial-gradient(${size} circle at var(--mx) var(--my), rgba(${rgb}, ${alpha}), transparent 70%);
  opacity: 0; transition: opacity 0.25s ease; pointer-events: none;
}
.btn-spotlight:hover::before { opacity: 1; }
</style>

<script>
document.querySelectorAll('.btn-spotlight').forEach((btn) => {
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    btn.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});
</script>`;
    }

    case 'bevel': {
      const depth = { subtle: '2px', medium: '3px', strong: '4px' }[intensity];
      return `<button class="btn-bevel" type="button">Confirmar ação</button>

<style>
.btn-bevel {
  padding: 12px 26px;
  font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary};
  background: ${t.isLight ? 'linear-gradient(180deg, #ffffff 0%, #f1f1f4 100%)' : 'linear-gradient(180deg, #242429 0%, #17171b 100%)'};
  border: 1px solid ${t.isLight ? '#dcdce2' : '#2e2e36'};
  border-radius: ${config.radius ?? '11px'};
  box-shadow: inset 0 1px 0 ${t.isLight ? '#fff' : 'rgba(255,255,255,0.16)'}, 0 ${depth} 0 ${t.isLight ? '#d4d4dc' : '#09090b'}, 0 8px 16px rgba(0,0,0,${t.isLight ? '0.08' : '0.4'});
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.btn-bevel:active { transform: translateY(2px); }
</style>`;
    }

    case 'liquid':
      return `<button class="btn-liquid" type="button"><span>Explorar coleção</span></button>

<style>
.btn-liquid {
  position: relative; padding: 13px 26px;
  font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: transparent;
  border: 1px solid ${t.borderStrong}; border-radius: ${config.radius ?? '999px'};
  cursor: pointer; overflow: hidden; isolation: isolate;
}
.btn-liquid::before {
  content: ""; position: absolute; left: 50%; top: 105%;
  width: 165%; aspect-ratio: 1; border-radius: 50%;
  background: ${t.textPrimary}; transform: translateX(-50%);
  transition: top ${config.speed ?? '0.45s'} cubic-bezier(0.22, 1, 0.36, 1); z-index: 0;
}
.btn-liquid span { position: relative; z-index: 1; transition: color 0.3s ease; }
.btn-liquid:hover::before { top: -45%; }
.btn-liquid:hover span { color: ${t.pageBg}; }
</style>`;

    case 'kinetic':
      return `<button class="btn-kinetic" type="button">
  <span class="kinetic-track"><span>Iniciar projeto</span><span>Iniciar projeto</span></span>
</button>

<style>
.btn-kinetic {
  display: inline-flex; align-items: center; gap: 8px; padding: 13px 24px;
  font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.pageBg}; background: ${t.textPrimary};
  border: none; border-radius: ${config.radius ?? '999px'}; cursor: pointer;
}
.kinetic-track { display: inline-flex; flex-direction: column; height: 1.25em; line-height: 1.25em; overflow: hidden; }
.kinetic-track span { transition: transform ${config.speed ?? '0.35s'} cubic-bezier(0.22, 1, 0.36, 1); }
.btn-kinetic:hover .kinetic-track span { transform: translateY(-100%); }
</style>`;

    case 'glass': {
      const blur = { subtle: '6px', medium: '10px', strong: '16px' }[intensity];
      return `<button class="btn-glass" type="button">Vidro Acetinado</button>

<style>
.btn-glass {
  padding: 13px 26px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary};
  background: ${t.isLight ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.06)'};
  backdrop-filter: blur(${blur}); -webkit-backdrop-filter: blur(${blur});
  border: 1px solid ${t.borderStrong}; border-radius: ${radius}; cursor: pointer;
}
</style>`;
    }

    case 'magnetic':
      return `<button class="btn-magnetic" type="button"><span>Atração Magnética</span></button>

<style>
.btn-magnetic {
  padding: 13px 26px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.surface2};
  border: 1px solid ${t.borderBase}; border-radius: ${config.radius ?? '999px'};
  cursor: pointer; transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.btn-magnetic span { display: inline-block; transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); pointer-events: none; }
</style>

<script>
document.querySelectorAll('.btn-magnetic').forEach((btn) => {
  const factor = ${intensity === 'strong' ? 0.38 : intensity === 'subtle' ? 0.16 : 0.26};
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * factor;
    const y = (e.clientY - r.top - r.height / 2) * factor;
    btn.style.transform = \`translate(\${x}px, \${y}px)\`;
  });
  btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
});
</script>`;

    case 'sheen':
      return `<button class="btn-sheen" type="button">Reflexo Deslizante</button>

<style>
.btn-sheen {
  position: relative; padding: 13px 28px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.compBg};
  border: 1px solid ${t.borderStrong}; border-radius: ${config.radius ?? '999px'};
  cursor: pointer; overflow: hidden; isolation: isolate;
}
.btn-sheen::after {
  content: ""; position: absolute; top: -20%; left: -130%; width: 85%; height: 140%;
  background: linear-gradient(115deg, transparent 15%, rgba(255,255,255,0.34) 50%, transparent 85%);
  transform: skewX(-18deg); pointer-events: none;
  animation: passar-reflexo ${config.speed ?? '3.8s'} cubic-bezier(0.25, 1, 0.5, 1) infinite;
}
@keyframes passar-reflexo { 0% { left: -130%; } 45%, 100% { left: 165%; } }
</style>`;

    case 'apple-liquid':
      return `<button class="btn-apple-liquid" type="button"><span>Liquid Glass</span></button>

<style>
.btn-apple-liquid {
  position: relative; padding: 14px 30px; font-family: inherit; font-size: 14.5px; font-weight: 500;
  color: ${t.isLight ? '#111113' : '#ffffff'};
  background: linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.06) 52%, rgba(255,255,255,0.16) 100%);
  backdrop-filter: blur(18px) saturate(190%); -webkit-backdrop-filter: blur(18px) saturate(190%);
  border: 1px solid rgba(255,255,255,0.35); border-radius: ${config.radius ?? '999px'};
  box-shadow: inset 0 1.5px 1px rgba(255,255,255,0.72), 0 10px 26px rgba(0,0,0,0.35);
  cursor: pointer; transition: transform ${config.speed ?? '0.45s'} cubic-bezier(0.34, 1.56, 0.64, 1);
}
.btn-apple-liquid:hover { transform: scale(1.045, 0.98); }
</style>`;

    case 'hold-confirm': {
      const holdMs = Math.max(400, (parseFloat(config.speed ?? '1s') || 1) * 1000);
      return `<!-- Botão Hold to Confirm (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<button class="btn-hold-confirm" type="button" id="holdBtn">
  <span class="hold-fill"></span>
  <span class="hold-label">Segure para confirmar</span>
</button>

<style>
.btn-hold-confirm {
  position: relative; min-width: 198px; padding: 13px 24px;
  font-family: inherit; font-size: 13.5px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.compBg};
  border: 1px solid ${t.borderBase}; border-radius: ${config.radius ?? '999px'};
  cursor: pointer; overflow: hidden; user-select: none; touch-action: none;
}
.btn-hold-confirm::before {
  content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from 0deg, ${t.peak} 0deg, ${t.peak} var(--deg, 0deg), transparent var(--deg, 0deg));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
}
.hold-fill { position: absolute; inset: 0 auto 0 0; width: var(--pct, 0%); background: ${t.isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.11)'}; pointer-events: none; }
.hold-label { position: relative; z-index: 1; }
.btn-hold-confirm:active { transform: scale(0.985); }
.btn-hold-confirm:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
</style>

<script>
(() => {
  const btn = document.getElementById('holdBtn');
  const label = btn?.querySelector('.hold-label');
  if (!btn || !label) return;
  let raf = null, start = 0;
  const reset = () => { cancelAnimationFrame(raf); btn.style.setProperty('--pct', '0%'); btn.style.setProperty('--deg', '0deg'); label.textContent = 'Segure para confirmar'; };
  const tick = (now) => {
    const pct = Math.min(100, ((now - start) / ${holdMs}) * 100);
    btn.style.setProperty('--pct', pct + '%');
    btn.style.setProperty('--deg', (pct * 3.6) + 'deg');
    label.textContent = pct >= 100 ? '✓ Confirmado' : 'Confirmando · ' + Math.round(pct) + '%';
    if (pct < 100) raf = requestAnimationFrame(tick);
  };
  btn.addEventListener('pointerdown', () => { start = performance.now(); raf = requestAnimationFrame(tick); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, reset));
})();
</script>`;
    }

    case 'morph-pill':
      return `<!-- Botão Morphing (Pílula -> Loader -> Check) -->
<button class="btn-morph-pill" type="button" id="morphBtn">Confirmar envio</button>

<style>
@property --ang { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.btn-morph-pill {
  position: relative; width: 174px; height: 44px; font-family: inherit; font-size: 13.5px; font-weight: 500;
  color: ${t.pageBg}; background: ${t.textPrimary}; border: 1px solid transparent; border-radius: ${config.radius ?? '999px'};
  cursor: pointer; white-space: nowrap; transition: all 0.45s cubic-bezier(0.34,1.56,0.64,1);
}
.btn-morph-pill.is-loading { width: 44px; border-radius: 999px; background: ${t.compBg}; color: transparent; border-color: ${t.borderBase}; }
.btn-morph-pill.is-loading::before {
  content: ""; position: absolute; inset: -1px; border-radius: 999px; padding: 1.5px;
  background: conic-gradient(from var(--ang), transparent 65%, ${t.textPrimary} 95%, transparent);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; animation: spin 0.85s linear infinite;
}
.btn-morph-pill.is-done { width: 158px; background: ${t.compBg}; color: ${t.textPrimary}; border-color: ${t.borderStrong}; }
.btn-morph-pill:active { transform: scale(0.97); }
.btn-morph-pill:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
@keyframes spin { to { --ang: 360deg; } }
</style>

<script>
document.getElementById('morphBtn')?.addEventListener('click', function () {
  if (this.classList.contains('is-loading')) return;
  this.classList.add('is-loading');
  setTimeout(() => { this.classList.remove('is-loading'); this.classList.add('is-done'); this.textContent = '✓ Confirmado'; }, 1050);
});
</script>`;

    case 'dot-matrix': {
      const dotR = { subtle: '46px', medium: '68px', strong: '96px' }[intensity];
      return `<!-- Botão com Micro-Pontilhado (Dot Matrix Reveal) -->
<button class="btn-dot-matrix" type="button"><span>Painel Micro-LED</span></button>

<style>
.btn-dot-matrix {
  --mx: 50%; --my: 50%; position: relative; padding: 13px 26px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.isLight ? '#f6f6f9' : '#101013'}; border: 1px solid ${t.borderBase};
  border-radius: ${config.radius ?? '12px'}; cursor: pointer; overflow: hidden; isolation: isolate;
}
.btn-dot-matrix::before {
  content: ""; position: absolute; inset: 0;
  background-image: radial-gradient(circle, ${t.isLight ? 'rgba(24,24,27,0.55)' : 'rgba(255,255,255,0.72)'} 0.9px, transparent 1px);
  background-size: 5px 5px;
  -webkit-mask-image: radial-gradient(${dotR} circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.45) 45%, transparent 82%);
  mask-image: radial-gradient(${dotR} circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.45) 45%, transparent 82%);
  opacity: 0; transition: opacity 0.25s ease; pointer-events: none;
}
.btn-dot-matrix:hover::before, .btn-dot-matrix:focus-visible::before, .btn-dot-matrix:active::before { opacity: 1; }
.btn-dot-matrix:active { transform: scale(0.98); }
.btn-dot-matrix:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
.btn-dot-matrix span { position: relative; z-index: 1; }
</style>

<script>
document.querySelectorAll('.btn-dot-matrix').forEach((btn) => {
  const updatePos = (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    btn.style.setProperty('--my', (e.clientY - r.top) + 'px');
  };
  btn.addEventListener('pointermove', updatePos);
  btn.addEventListener('pointerdown', updatePos);
});
</script>`;
    }

    case 'expanding-pill':
      return `<!-- Botão Gaveta de Ícone (Expanding Pill) -->
<button class="btn-expanding-pill" type="button">
  <span>Explorar recursos</span>
  <span class="ep-icon">→</span>
</button>

<style>
.btn-expanding-pill {
  display: inline-flex; align-items: center; gap: 0; padding: 13px 26px;
  font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: ${config.radius ?? '999px'};
  cursor: pointer; transition: gap 0.35s cubic-bezier(0.22,1,0.36,1), padding 0.35s cubic-bezier(0.22,1,0.36,1);
}
.ep-icon { width: 0; opacity: 0; overflow: hidden; transform: translateX(-8px); transition: all 0.35s cubic-bezier(0.22,1,0.36,1); }
.btn-expanding-pill:hover, .btn-expanding-pill:focus-visible, .btn-expanding-pill:active { gap: 9px; padding: 13px 24px 13px 26px; }
.btn-expanding-pill:hover .ep-icon, .btn-expanding-pill:focus-visible .ep-icon, .btn-expanding-pill:active .ep-icon { width: 16px; opacity: 1; transform: translateX(0); }
.btn-expanding-pill:active { transform: scale(0.975); }
.btn-expanding-pill:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
</style>`;

    case 'dual-beam': {
      const peak = { subtle: '0.45', medium: '0.82', strong: '1' }[intensity];
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Botão de Reflexo Duplo Cruzado (Dual-Beam Crossover) -->
<button class="btn-dual-beam" type="button">Sincronizar fluxo</button>

<style>
@property --ang-a { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@property --ang-b { syntax: '<angle>'; initial-value: 360deg; inherits: false; }
.btn-dual-beam {
  position: relative; padding: 13px 28px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.compBg}; border: 1px solid ${t.borderBase};
  border-radius: ${config.radius ?? '999px'}; cursor: pointer; isolation: isolate;
}
.btn-dual-beam::before, .btn-dual-beam::after {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
}
.btn-dual-beam::before { background: conic-gradient(from var(--ang-a), transparent 82%, rgba(${rgb}, ${peak}) 94%, transparent 100%); animation: spin-a ${config.speed ?? '3.4s'} linear infinite; }
.btn-dual-beam::after { background: conic-gradient(from var(--ang-b), transparent 82%, rgba(${rgb}, ${peak}) 94%, transparent 100%); animation: spin-b ${config.speed ?? '3.4s'} linear infinite; }
.btn-dual-beam:active { transform: scale(0.98); }
.btn-dual-beam:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
@keyframes spin-a { to { --ang-a: 360deg; } }
@keyframes spin-b { to { --ang-b: 0deg; } }
</style>`;
    }

    case 'iris-fill':
      return `<!-- Botão Íris de Contraste (Coordinate Fill) -->
<button class="btn-iris-fill" type="button">
  <span class="iris-circle"></span>
  <span class="iris-label">Ativar contraste</span>
</button>

<style>
.btn-iris-fill {
  --ix: 50%; --iy: 50%; position: relative; padding: 13px 26px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: transparent; border: 1px solid ${t.borderStrong};
  border-radius: ${config.radius ?? '999px'}; cursor: pointer; overflow: hidden; isolation: isolate;
}
.iris-circle {
  position: absolute; left: var(--ix); top: var(--iy); width: 340px; height: 340px; border-radius: 50%;
  background: ${t.textPrimary}; transform: translate(-50%, -50%) scale(0);
  transition: transform 0.52s cubic-bezier(0.22,1,0.36,1); pointer-events: none;
}
.iris-label { position: relative; z-index: 1; transition: color 0.3s ease; }
.btn-iris-fill:hover .iris-circle, .btn-iris-fill:focus-visible .iris-circle, .btn-iris-fill:active .iris-circle { transform: translate(-50%, -50%) scale(1); }
.btn-iris-fill:hover .iris-label, .btn-iris-fill:focus-visible .iris-label, .btn-iris-fill:active .iris-label { color: ${t.pageBg}; }
.btn-iris-fill:active { transform: scale(0.98); }
.btn-iris-fill:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
</style>

<script>
document.querySelectorAll('.btn-iris-fill').forEach((btn) => {
  const setPos = (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--ix', (e.clientX - r.left) + 'px');
    btn.style.setProperty('--iy', (e.clientY - r.top) + 'px');
  };
  btn.addEventListener('pointerenter', setPos);
  btn.addEventListener('pointerdown', setPos);
});
</script>`;

    case 'hardware-switch':
      return `<!-- Botão Interruptor de Hardware (Estilo Teenage Engineering) -->
<button class="btn-hardware-switch" type="button" aria-pressed="false" id="hwSwitch">
  <span class="hw-track"><span class="hw-knob"></span></span>
  <span class="hw-label">STANDBY</span>
  <span class="hw-led"></span>
</button>

<style>
.btn-hardware-switch {
  display: inline-flex; align-items: center; gap: 11px; padding: 10px 14px;
  font-family: ui-monospace, monospace; font-size: 11.5px; font-weight: 600; letter-spacing: 0.06em;
  color: ${t.textSecondary}; background: ${t.compBg}; border: 1px solid ${t.borderBase};
  border-radius: ${config.radius ?? '10px'}; box-shadow: 0 3px 0 ${t.pageBg}; cursor: pointer;
}
.hw-track { width: 34px; height: 18px; border-radius: 5px; background: ${t.pageBg}; padding: 2px; border: 1px solid ${t.borderBase}; }
.hw-knob { display: block; width: 14px; height: 12px; border-radius: 3px; background: ${t.textSecondary}; transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1); }
.hw-led { width: 6px; height: 6px; border-radius: 50%; background: ${t.borderStrong}; }
.btn-hardware-switch.is-on { color: ${t.textPrimary}; border-color: ${t.borderStrong}; }
.btn-hardware-switch.is-on .hw-knob { transform: translateX(14px); background: ${t.textPrimary}; }
.btn-hardware-switch.is-on .hw-led { background: #22c55e; box-shadow: 0 0 8px rgba(34,197,94,0.75); }
.btn-hardware-switch:active { transform: translateY(2px); box-shadow: 0 1px 0 ${t.pageBg}; }
.btn-hardware-switch:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
</style>

<script>
document.getElementById('hwSwitch')?.addEventListener('click', function () {
  const on = this.classList.toggle('is-on');
  this.setAttribute('aria-pressed', String(on));
  this.querySelector('.hw-label').textContent = on ? 'ESTÚDIO ON' : 'STANDBY';
});
</script>`;

    case 'live-keycap':
      return `<!-- Botão Atalho de Teclado Vivo (Live Keycap) -->
<button class="btn-live-keycap" type="button" id="keycapBtn">
  <span>Continuar</span>
  <kbd class="live-kbd">↵</kbd>
</button>

<style>
.btn-live-keycap {
  display: inline-flex; align-items: center; gap: 11px; padding: 10px 14px 10px 20px;
  font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.compBg}; border: 1px solid ${t.borderBase};
  border-radius: ${config.radius ?? '12px'}; cursor: pointer;
}
.live-kbd {
  min-width: 24px; height: 22px; padding: 0 6px; display: inline-grid; place-items: center;
  font-size: 11.5px; font-weight: 600; background: ${t.surface2}; border: 1px solid ${t.borderStrong};
  border-radius: 6px; box-shadow: 0 2px 0 ${t.pageBg}; transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.btn-live-keycap:active .live-kbd, .btn-live-keycap.is-pressed .live-kbd { transform: translateY(2px); box-shadow: none; }
.btn-live-keycap:active { transform: scale(0.98); }
.btn-live-keycap:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
</style>

<script>
(() => {
  const btn = document.getElementById('keycapBtn');
  if (!btn) return;
  const flash = () => { btn.classList.add('is-pressed'); setTimeout(() => btn.classList.remove('is-pressed'), 180); };
  btn.addEventListener('click', flash);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.target.closest('input,textarea,select')) flash();
  });
})();
</script>`;

    case 'prismatic-glass': {
      const pAlpha = { subtle: '0.28', medium: '0.52', strong: '0.82' }[intensity];
      return `<!-- Botão com Refração Prismática (Edge Dispersion) -->
<button class="btn-prismatic-glass" type="button">
  <span class="prism-edge"></span>
  <span>Refração Prismática</span>
</button>

<style>
.btn-prismatic-glass {
  --prism-ang: 135deg; position: relative; padding: 13px 26px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary};
  background: ${t.isLight ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.09)'};
  backdrop-filter: blur(18px) saturate(190%); -webkit-backdrop-filter: blur(18px) saturate(190%);
  border: 1px solid rgba(255,255,255,0.22); border-radius: ${config.radius ?? '999px'}; cursor: pointer;
}
.prism-edge {
  position: absolute; inset: -1px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--prism-ang), rgba(125,211,252,${pAlpha}), rgba(255,255,255,${pAlpha}), rgba(196,181,253,${pAlpha}), transparent 160deg, rgba(253,224,171,${pAlpha}) 230deg, rgba(125,211,252,${pAlpha}));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; transition: transform 0.25s ease;
}
.btn-prismatic-glass:hover .prism-edge, .btn-prismatic-glass:focus-visible .prism-edge { filter: brightness(1.15); }
.btn-prismatic-glass:active { transform: scale(0.98); }
.btn-prismatic-glass:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
</style>

<script>
document.querySelectorAll('.btn-prismatic-glass').forEach((btn) => {
  const updatePrism = (e) => {
    const r = btn.getBoundingClientRect();
    const deg = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * (180 / Math.PI) + 180;
    btn.style.setProperty('--prism-ang', deg.toFixed(1) + 'deg');
  };
  btn.addEventListener('pointermove', updatePrism);
  btn.addEventListener('pointerdown', updatePrism);
});
</script>`;
    }

    case 'levitation-shadow': {
      const lift = { subtle: '-4px', medium: '-7px', strong: '-10px' }[intensity];
      const drop = { subtle: '6px', medium: '10px', strong: '14px' }[intensity];
      return `<!-- Botão Levitação com Sombra Dinâmica -->
<div class="levitation-wrap">
  <span class="levitation-shadow"></span>
  <button class="btn-levitation" type="button">Elevar experiência</button>
</div>

<style>
.levitation-wrap { position: relative; display: inline-flex; }
.levitation-shadow {
  position: absolute; inset: 6px 10px -2px; border-radius: ${config.radius ?? '999px'};
  background: rgba(0,0,0,${t.isLight ? '0.24' : '0.72'}); filter: blur(11px); opacity: 0.55;
  transition: transform 0.35s cubic-bezier(0.22,1,0.36,1), filter 0.35s ease, opacity 0.35s ease;
}
.btn-levitation {
  position: relative; z-index: 1; padding: 13px 26px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.compBg}; border: 1px solid ${t.borderStrong};
  border-radius: ${config.radius ?? '999px'}; cursor: pointer; transition: transform 0.35s cubic-bezier(0.22,1,0.36,1);
}
.levitation-wrap:hover .btn-levitation { transform: translateY(${lift}) scale(1.015); }
.levitation-wrap:hover .levitation-shadow { transform: translateY(${drop}) scaleX(1.08); filter: blur(16px); opacity: 0.4; }
</style>`;
    }

    case 'micro-sparkle':
      return `<!-- Botão Poeira em Suspensão (Micro-Sparkle Field) -->
<button class="btn-micro-sparkle" type="button">
  <span class="mote m1"></span><span class="mote m2"></span><span class="mote m3"></span><span class="mote m4"></span>
  <span>Explorar atmosfera</span>
</button>

<style>
.btn-micro-sparkle {
  position: relative; padding: 13px 28px; font-family: inherit; font-size: 14px; font-weight: 500;
  color: ${t.textPrimary}; background: ${t.isLight ? '#f9f9fb' : '#0d0d10'}; border: 1px solid ${t.borderBase};
  border-radius: ${config.radius ?? '999px'}; cursor: pointer; overflow: hidden;
}
.mote { position: absolute; width: 2px; height: 2px; border-radius: 50%; background: ${t.textPrimary}; opacity: 0.55; animation: mote-drift 7s ease-in-out infinite; }
.m1 { left: 18%; top: 28%; } .m2 { left: 42%; top: 70%; animation-delay: -1.6s; }
.m3 { left: 66%; top: 24%; animation-delay: -3.2s; } .m4 { left: 82%; top: 62%; animation-delay: -2.1s; }
.btn-micro-sparkle:hover .mote { animation-duration: 3.2s; opacity: 0.9; }
@keyframes mote-drift { 0%, 100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(5px,-6px,0); } }
</style>`;

    case 'contextual-split-pill':
      return `<!-- Botão Pílula com Cápsula Viva (Contextual Split Pill) -->
<div class="btn-contextual-split">
  <button class="csplit-main" type="button">Começar agora</button>
  <span class="csplit-divider"></span>
  <button class="csplit-badge" type="button">3 vagas</button>
</div>

<style>
.btn-contextual-split {
  display: inline-flex; align-items: center; padding: 4px 5px 4px 6px;
  background: ${t.compBg}; border: 1px solid ${t.borderBase}; border-radius: ${config.radius ?? '999px'};
}
.csplit-main { padding: 8px 14px; font-family: inherit; font-size: 13.5px; font-weight: 500; color: ${t.textPrimary}; background: transparent; border: none; cursor: pointer; }
.csplit-divider { width: 1px; height: 16px; background: ${t.borderBase}; margin: 0 4px; }
.csplit-badge { padding: 6px 11px; font-family: inherit; font-size: 11.5px; font-weight: 500; color: ${t.textSecondary}; background: ${t.surface2}; border: 1px solid ${t.borderBase}; border-radius: ${config.radius ?? '999px'}; cursor: pointer; transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1); }
.csplit-badge:hover, .csplit-badge:focus-visible { color: ${t.textPrimary}; transform: scale(1.04); }
.csplit-main:active, .csplit-badge:active { transform: scale(0.96); }
.csplit-main:focus-visible, .csplit-badge:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 2px; border-radius: 999px; }
</style>`;

    case 'hold-unlock-vip': {
      const stepPerFrame = speed === '0.7s' ? 3.2 : speed === '1.7s' ? 1.3 : 2.2;
      return `<!-- Botão Segure para Liberar VIP (Hold-to-Unlock) -->
<button class="btn-hold-vip" type="button" id="btnHoldVip">
  <span class="hold-vip-led" aria-hidden="true"></span>
  <span class="hold-vip-label">Segure para liberar VIP</span>
</button>

<style>
@property --hold-progress {
  syntax: '<percentage>';
  initial-value: 0%;
  inherits: false;
}
.btn-hold-vip {
  --hold-progress: 0%;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 26px;
  border-radius: ${config.radius ?? '999px'};
  border: none;
  background: ${t.compBg};
  color: ${t.textPrimary};
  font: 600 14px inherit;
  cursor: pointer;
  user-select: none;
  touch-action: none;
  isolation: isolate;
  transition: transform 0.2s ease, background-color 0.25s ease, color 0.25s ease;
}
.btn-hold-vip::before {
  content: "";
  position: absolute;
  inset: -1.5px;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from 0deg,
    ${t.peak} var(--hold-progress),
    ${t.borderBase} var(--hold-progress)
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}
.btn-hold-vip:active { transform: scale(0.97); }
.hold-vip-led {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #52525b;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}
.btn-hold-vip.is-holding .hold-vip-led {
  background: #facc15;
  box-shadow: 0 0 10px rgba(250, 204, 21, 0.8);
}
.btn-hold-vip.is-unlocked {
  background: rgba(34, 197, 94, 0.14);
  color: #22c55e;
}
.btn-hold-vip.is-unlocked .hold-vip-led {
  background: #22c55e;
  box-shadow: 0 0 10px rgba(34, 197, 94, 0.9);
}
</style>

<script>
(() => {
  const btn = document.getElementById('btnHoldVip');
  const label = btn?.querySelector('.hold-vip-label');
  if (!btn || !label) return;
  let rafId = null, progress = 0, holding = false, unlocked = false;

  const tick = () => {
    if (unlocked) return;
    progress = holding ? Math.min(100, progress + ${stepPerFrame}) : Math.max(0, progress - 4);
    btn.style.setProperty('--hold-progress', progress + '%');
    if (progress >= 100) {
      unlocked = true;
      holding = false;
      btn.classList.remove('is-holding');
      btn.classList.add('is-unlocked');
      label.textContent = '✓ Acesso VIP Liberado';
      return;
    }
    if (progress > 0 || holding) rafId = requestAnimationFrame(tick);
  };

  const start = () => {
    if (unlocked) return;
    holding = true;
    btn.classList.add('is-holding');
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  };
  const stop = () => { holding = false; btn.classList.remove('is-holding'); };

  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
})();
</script>`;
    }

    case 'spotlight-edge-btn': {
      const surfA = { subtle: '0.05', medium: '0.09', strong: '0.15' }[intensity];
      const rgb = t.isLight ? '0, 0, 0' : '255, 255, 255';
      return `<!-- Botão "Lanterna Especular" (Cursor-Tracking Border Glint) -->
<button class="btn-spotlight-edge" type="button">
  <span>Explorar arquitetura</span>
</button>

<style>
.btn-spotlight-edge {
  --mx: 50%;
  --my: 50%;
  position: relative;
  padding: 13px 26px;
  border-radius: ${config.radius ?? '12px'};
  border: none;
  background:
    radial-gradient(110px circle at var(--mx) var(--my), rgba(${rgb}, ${surfA}), transparent 70%),
    ${t.compBg};
  color: ${t.textPrimary};
  font: 500 14px inherit;
  cursor: pointer;
  isolation: isolate;
  transition: transform 0.2s ease;
}
.btn-spotlight-edge::before {
  content: "";
  position: absolute;
  inset: -1.5px;
  border-radius: inherit;
  padding: 1.5px;
  background: radial-gradient(
    90px circle at var(--mx) var(--my),
    ${t.peak},
    ${t.borderBase} 75%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}
.btn-spotlight-edge:hover { transform: translateY(-1px); }
</style>

<script>
document.querySelectorAll('.btn-spotlight-edge').forEach((btn) => {
  const track = (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    btn.style.setProperty('--my', (e.clientY - r.top) + 'px');
  };
  btn.addEventListener('pointermove', track);
  btn.addEventListener('pointerdown', track);
});
</script>`;
    }

    case 'tactile-key-btn': {
      const depth = { subtle: '3px', medium: '5px', strong: '7px' }[intensity];
      return `<!-- Botão Interruptor Mecânico 3D (Tactile Anodized Keycap) -->
<button class="btn-tactile-key" type="button">
  <span class="key-indicator" aria-hidden="true"></span>
  <span>Ativar Modo Pro</span>
</button>

<style>
.btn-tactile-key {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 13px 24px;
  border-radius: ${config.radius ?? '12px'};
  border: 1px solid ${t.borderStrong};
  background: ${t.isLight ? 'linear-gradient(180deg, #ffffff 0%, #ededf1 100%)' : 'linear-gradient(180deg, #1e1e24 0%, #141417 100%)'};
  color: ${t.textPrimary};
  font: 600 13.5px inherit;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 ${t.isLight ? '#ffffff' : 'rgba(255,255,255,0.16)'},
    0 ${depth} 0 ${t.isLight ? '#c9c9d2' : '#070709'},
    0 10px 20px rgba(0, 0, 0, ${t.isLight ? '0.1' : '0.62'});
  transition: transform 0.1s ease, box-shadow 0.1s ease, border-color 0.2s ease;
}
.btn-tactile-key:active {
  transform: translateY(4px);
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, ${t.isLight ? '0.12' : '0.55'}),
    0 1px 0 ${t.isLight ? '#c9c9d2' : '#070709'},
    0 3px 8px rgba(0, 0, 0, 0.35);
}
.key-indicator {
  width: 6px;
  height: 14px;
  border-radius: 99px;
  background: ${t.isLight ? '#d4d4d8' : '#3f3f46'};
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}
.btn-tactile-key:hover .key-indicator,
.btn-tactile-key.is-on .key-indicator {
  background: #22c55e;
  box-shadow: 0 0 10px rgba(34, 197, 94, 0.85);
}
</style>

<script>
document.querySelectorAll('.btn-tactile-key').forEach((btn) => {
  btn.addEventListener('click', () => btn.classList.toggle('is-on'));
});
</script>`;
    }

    case 'kinetic-dual-roll':
      return `<!-- Botão Rolagem Cinética Dupla (Kinetic Dual-Label Roll) -->
<button class="btn-kinetic-roll" type="button">
  <span class="roll-viewport">
    <span class="roll-primary">Garantir acesso</span>
    <span class="roll-secondary" aria-hidden="true">Liberar agora →</span>
  </span>
</button>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.btn-kinetic-roll {
  position: relative;
  padding: 13px 28px;
  border-radius: ${config.radius ?? '999px'};
  border: none;
  background: ${t.compBg};
  color: ${t.textPrimary};
  font: 600 14px inherit;
  cursor: pointer;
  isolation: isolate;
}
.btn-kinetic-roll::before {
  content: "";
  position: absolute;
  inset: -1.5px;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--angulo-reflexo),
    ${t.borderBase} 74%,
    ${t.peak} 88%,
    ${t.borderBase} 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: girar-reflexo ${speed} linear infinite;
}
.roll-viewport {
  position: relative;
  display: block;
  overflow: hidden;
  height: 1.3em;
  line-height: 1.3em;
}
.roll-primary,
.roll-secondary {
  display: block;
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
  white-space: nowrap;
}
.roll-secondary {
  position: absolute;
  inset: 0;
  transform: translateY(115%);
  color: ${t.textPrimary};
}
.btn-kinetic-roll:hover .roll-primary { transform: translateY(-115%); }
.btn-kinetic-roll:hover .roll-secondary { transform: translateY(0%); }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'slide-action-track':
      return `<!-- Botão "Deslize para Desbloquear" (Slide-to-Action Track) -->
<div class="slide-action-track" id="slideTrack">
  <span class="slide-track-label">Deslize para ativar bônus</span>
  <div class="slide-puck" id="slidePuck" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
    →
  </div>
</div>

<style>
.slide-action-track {
  position: relative;
  width: 100%;
  max-width: 320px;
  height: 54px;
  padding: 5px;
  border-radius: ${config.radius ?? '999px'};
  background: ${t.compBg};
  border: 1px solid ${t.borderStrong};
  display: flex;
  align-items: center;
  user-select: none;
  touch-action: none;
  overflow: hidden;
}
.slide-track-label {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding-left: 34px;
  font-size: 13px;
  font-weight: 500;
  color: ${t.textSecondary};
  pointer-events: none;
  transition: opacity 0.2s ease;
}
.slide-puck {
  position: relative;
  z-index: 2;
  width: 42px;
  height: 42px;
  border-radius: inherit;
  background: ${t.textPrimary};
  color: ${t.pageBg};
  font-weight: 700;
  display: grid;
  place-items: center;
  cursor: grab;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease;
}
.slide-action-track.is-dragging .slide-puck { transition: none; cursor: grabbing; }
.slide-action-track.is-done {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.12);
}
.slide-action-track.is-done .slide-puck { background: #22c55e; color: #052e16; }
.slide-action-track.is-done .slide-track-label { padding-left: 0; color: #22c55e; font-weight: 600; }
</style>

<script>
(() => {
  const track = document.getElementById('slideTrack');
  const puck = document.getElementById('slidePuck');
  const label = track?.querySelector('.slide-track-label');
  if (!track || !puck || !label) return;
  let dragging = false, startX = 0, currentX = 0, done = false;
  const getMaxX = () => track.clientWidth - puck.offsetWidth - 10;

  puck.addEventListener('pointerdown', (e) => {
    if (done) return;
    dragging = true;
    startX = e.clientX - currentX;
    track.classList.add('is-dragging');
    puck.setPointerCapture(e.pointerId);
  });
  puck.addEventListener('pointermove', (e) => {
    if (!dragging || done) return;
    const max = getMaxX();
    currentX = Math.max(0, Math.min(max, e.clientX - startX));
    puck.style.transform = 'translateX(' + currentX + 'px)';
    label.style.opacity = String(1 - currentX / max);
  });
  const release = () => {
    if (!dragging || done) return;
    dragging = false;
    track.classList.remove('is-dragging');
    const max = getMaxX();
    if (currentX >= max * 0.88) {
      done = true;
      currentX = max;
      puck.style.transform = 'translateX(' + max + 'px)';
      puck.textContent = '✓';
      label.textContent = 'Bônus ativado!';
      label.style.opacity = '1';
      track.classList.add('is-done');
    } else {
      currentX = 0;
      puck.style.transform = 'translateX(0px)';
      label.style.opacity = '1';
    }
  };
  ['pointerup', 'pointercancel'].forEach((ev) => puck.addEventListener(ev, release));
})();
</script>`;

    case 'reticle-btn':
      return `<!-- Botão Mira Técnica (Corner-Bracket Reticle) -->
<button class="btn-reticle" type="button">
  <span class="reticle-corners" aria-hidden="true"></span>
  <span>Inspecionar Tokens</span>
</button>

<style>
.btn-reticle {
  position: relative;
  padding: 13px 26px;
  border-radius: ${config.radius ?? '6px'};
  border: 1px solid ${t.borderBase};
  background: ${t.compBg};
  color: ${t.textPrimary};
  font: 500 13.5px 'JetBrains Mono', monospace;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}
.btn-reticle::before,
.btn-reticle::after,
.reticle-corners::before,
.reticle-corners::after {
  content: "";
  position: absolute;
  width: 8px;
  height: 8px;
  border-color: ${t.peak};
  border-style: solid;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}
.btn-reticle::before { top: -1px; left: -1px; border-width: 1.5px 0 0 1.5px; }
.btn-reticle::after { top: -1px; right: -1px; border-width: 1.5px 1.5px 0 0; }
.reticle-corners::before { bottom: -1px; left: -1px; border-width: 0 0 1.5px 1.5px; }
.reticle-corners::after { bottom: -1px; right: -1px; border-width: 0 1.5px 1.5px 0; }
.btn-reticle:hover { background: ${t.compBgHover}; border-color: ${t.borderStrong}; }
.btn-reticle:hover::before { transform: translate(-3px, -3px); }
.btn-reticle:hover::after { transform: translate(3px, -3px); }
.btn-reticle:hover .reticle-corners::before { transform: translate(-3px, 3px); }
.btn-reticle:hover .reticle-corners::after { transform: translate(3px, 3px); }
</style>`;

    case 'reflexo-navbar':
      return `<!-- Navbar Retrátil com Reflexo -->
<header class="navbar-reflexo" id="navbar">
  <a href="#" class="nav-brand">SuaMarca</a>
  <nav class="nav-links"><a href="#recursos">Recursos</a><a href="#projetos">Projetos</a><a href="#sobre">Sobre</a></nav>
  <button class="nav-cta" type="button">Começar</button>
</header>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.navbar-reflexo {
  position: sticky; top: 16px; width: 100%; margin: 0 auto;
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 22px; border-radius: 18px;
  background: ${t.isLight ? 'rgba(255,255,255,0.88)' : 'rgba(20,20,23,0.88)'};
  backdrop-filter: blur(14px); isolation: isolate;
  transition: max-width 0.42s cubic-bezier(0.22,1,0.36,1), padding 0.42s ease, border-radius 0.42s ease;
}
.navbar-reflexo::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 76%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
  animation: girar-reflexo ${config.speed ?? '4.8s'} linear infinite;
}
.navbar-reflexo.is-scrolled { max-width: 580px; padding: 8px 12px 8px 18px; border-radius: 999px; }
</style>

<script>
window.addEventListener('scroll', () => {
  document.getElementById('navbar')?.classList.toggle('is-scrolled', window.scrollY > 40);
}, { passive: true });
</script>`;

    case 'dock-navbar':
      return `<!-- Dock Flutuante Mobile com Borda Especular (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<div class="mobile-dock-wrapper">
  <nav class="dock-navbar" id="dockNavbar" aria-label="Navegação principal mobile">
    <a href="#topo" class="dock-item" data-section="topo" aria-label="Início">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5Z" />
      </svg>
    </a>
    <a href="#recursos" class="dock-item" data-section="recursos" aria-label="Recursos">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    </a>
    <a href="#oferta" class="dock-item active" data-section="oferta" aria-label="Oferta">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    </a>
    <a href="#sobre" class="dock-item" data-section="sobre" aria-label="Sobre">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    </a>
    <span class="dock-divider" aria-hidden="true"></span>
    <a href="#codigo" class="dock-item" data-section="codigo" aria-label="Código">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    </a>
  </nav>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }

.mobile-dock-wrapper {
  position: fixed;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  left: 50%;
  transform: translateX(-50%);
  z-index: 60;
  display: none;
  max-width: calc(100vw - 24px);
}
@media (max-width: 768px) {
  .mobile-dock-wrapper { display: flex; }
}

.dock-navbar {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 7px 10px;
  border-radius: 999px;
  background: ${t.isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(20, 20, 23, 0.92)'};
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: ${t.isLight ? '0 16px 36px -12px rgba(0, 0, 0, 0.16)' : '0 20px 44px -12px rgba(0, 0, 0, 0.9)'};
  isolation: isolate;
}
.dock-navbar::before {
  content: "";
  position: absolute;
  inset: -1.5px;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--angulo-reflexo),
    ${t.borderBase} 0%,
    ${t.borderBase} 76%,
    ${t.peak} 88%,
    ${t.borderBase} 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: girar-reflexo ${config.speed ?? '3.6s'} linear infinite;
}

.dock-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  color: ${t.textSecondary};
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease, transform 0.18s ease;
}
.dock-item:hover { color: ${t.textPrimary}; }
.dock-item:active { transform: scale(0.94); }
.dock-item.active {
  color: ${t.textPrimary};
  background: ${t.isLight ? 'rgba(24, 24, 27, 0.09)' : 'rgba(255, 255, 255, 0.11)'};
}
.dock-item.active::after {
  content: "";
  position: absolute;
  bottom: 5px;
  left: 50%;
  transform: translateX(-50%);
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: ${t.isLight ? 'rgba(0, 0, 0, 0.88)' : 'rgba(255, 255, 255, 1)'};
  box-shadow: 0 0 8px ${t.peak};
}
.dock-divider {
  width: 1px;
  height: 22px;
  background: ${t.borderBase};
  margin: 0 3px;
  flex-shrink: 0;
}
</style>

<script>
(() => {
  const dockItems = document.querySelectorAll('.dock-item[data-section]');
  const sections = Array.from(dockItems)
    .map((item) => document.getElementById(item.dataset.section))
    .filter(Boolean);

  let lockedSectionId = null;
  let lockTimeout = null;

  function setActive(id) {
    if (!id) return;
    dockItems.forEach((item) => {
      item.classList.toggle('active', item.dataset.section === id);
    });
  }

  function onScroll() {
    if (lockedSectionId) {
      setActive(lockedSectionId);
      return;
    }
    if (!sections.length) return;

    let currentId = sections[0].id;
    const triggerY = Math.min(260, window.innerHeight * 0.35);
    const isAtBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    if (isAtBottom) {
      currentId = sections[sections.length - 1].id;
    } else if (window.scrollY > 24) {
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= triggerY) {
          currentId = section.id;
        }
      }
    }

    setActive(currentId);
  }

  dockItems.forEach((item) => {
    item.addEventListener('click', () => {
      const targetId = item.dataset.section;
      if (!targetId) return;
      lockedSectionId = targetId;
      setActive(targetId);
      clearTimeout(lockTimeout);
      lockTimeout = setTimeout(() => {
        lockedSectionId = null;
      }, 750);
    });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();
</script>`;

    case 'otp-input':
      return `<div class="otp-group" id="otp">
  <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" />
  <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" />
  <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" />
  <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" />
  <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" />
  <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" />
</div>

<script>
const digits = [...document.querySelectorAll('#otp .otp-digit')];
digits.forEach((inp, idx) => {
  inp.addEventListener('input', () => {
    inp.value = inp.value.replace(/\\D/g, '').slice(-1);
    if (inp.value && idx < digits.length - 1) digits[idx + 1].focus();
  });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && !inp.value && idx > 0) digits[idx - 1].focus();
  });
  inp.addEventListener('paste', (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\\D/g, '').slice(0, digits.length);
    if (!pasted) return;
    e.preventDefault();
    pasted.split('').forEach((ch, i) => { if (digits[i]) digits[i].value = ch; });
    digits[Math.min(pasted.length, digits.length - 1)].focus();
  });
});
</script>`;

    case 'testi-reflexo':
      return `<!-- Card de Depoimento com Reflexo na Borda (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<article class="testi-reflexo-card">
  <span class="testi-quote-mark" aria-hidden="true">“</span>
  <p class="testi-text">“A consistência visual do nosso produto deu um salto imediato. Cada card e botão transmite cuidado real de engenharia.”</p>
  <footer class="testi-author">
    <span class="testi-avatar">AL</span>
    <div>
      <strong>Amanda Lacerda</strong>
      <span>Head de Design · Lumina Tech</span>
    </div>
  </footer>
</article>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.testi-reflexo-card {
  position: relative; max-width: 440px; padding: 22px;
  border-radius: ${config.radius ?? '18px'};
  background: ${t.compBg}; color: ${t.textPrimary};
  display: flex; flex-direction: column; gap: 14px; isolation: isolate;
}
.testi-reflexo-card::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 30%, ${t.secondary} 40%, ${t.borderBase} 50%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
  animation: girar-reflexo ${config.speed ?? '4.2s'} linear infinite;
}
.testi-quote-mark { font-family: Georgia, serif; font-size: 38px; line-height: 0.7; color: ${t.textSecondary}; }
.testi-text { margin: 0; font-size: 15px; line-height: 1.6; font-weight: 500; }
.testi-author { display: flex; align-items: center; gap: 10px; padding-top: 10px; border-top: 1px solid ${t.borderBase}; }
.testi-avatar { width: 34px; height: 34px; border-radius: 50%; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; }
.testi-author strong { display: block; font-size: 13px; }
.testi-author span { font-size: 12px; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'testi-liquid': {
      const blur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];
      return `<!-- Card de Depoimento Liquid Glass (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<article class="testi-liquid-card">
  <span class="testi-verified">✓ Cliente verificado</span>
  <p class="testi-text">“A camada translúcida com borda especular encaixou perfeitamente no nosso painel iOS e Web sem perder legibilidade.”</p>
  <footer class="testi-author">
    <span class="testi-avatar">VC</span>
    <div>
      <strong>Vinícius Campos</strong>
      <span>Product Lead · Atelier</span>
    </div>
  </footer>
</article>

<style>
.testi-liquid-card {
  max-width: 440px; padding: 22px; border-radius: ${config.radius ?? '22px'};
  color: ${t.textPrimary};
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.62) 52%, rgba(255,255,255,0.84) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 52%, rgba(255,255,255,0.14) 100%)'};
  backdrop-filter: blur(${blur}) saturate(185%); -webkit-backdrop-filter: blur(${blur}) saturate(185%);
  border: 1px solid ${t.isLight ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.28)'};
  box-shadow: inset 0 1.5px 1px rgba(255,255,255,0.55), 0 14px 30px rgba(0,0,0,${t.isLight ? '0.09' : '0.34'});
  display: flex; flex-direction: column; gap: 12px;
  transition: transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.testi-liquid-card:hover { transform: scale(1.02); }
.testi-verified { align-self: flex-start; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; color: #22c55e; background: rgba(34,197,94,0.14); border: 1px solid rgba(34,197,94,0.3); }
.testi-text { margin: 0; font-size: 14px; line-height: 1.55; }
.testi-author { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.testi-author strong { display: block; }
.testi-author span { color: ${t.textSecondary}; }
</style>`;
    }

    case 'testi-bento-grid':
      return `<!-- Grade Bento de Prova Social -->
<section class="bento-social-grid">
  <article class="bento-cell bento-main">
    <p>“Padronizamos todo o nosso checkout e a taxa de aprovação subiu na primeira semana.”</p>
    <span><strong>Camila Duarte</strong> · Head de Produto, PayFlux</span>
  </article>
  <div class="bento-side">
    <div class="bento-cell"><strong>4.9/5</strong><span>★★★★★ média geral</span></div>
    <div class="bento-cell"><strong>+1.420</strong><span>empresas ativas</span></div>
  </div>
</section>

<style>
.bento-social-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; max-width: 680px; color: ${t.textPrimary}; }
.bento-side { display: grid; gap: 12px; }
.bento-cell { padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; }
.bento-cell strong { font-size: 22px; font-variant-numeric: tabular-nums; }
.bento-cell span { font-size: 12px; color: ${t.textSecondary}; }
@media (max-width: 600px) { .bento-social-grid { grid-template-columns: 1fr; } }
</style>`;

    case 'testi-double-marquee':
      return `<!-- Marquee Duplo de Depoimentos -->
<div class="testi-marquee-wrap">
  <div class="testi-track move-left">
    <div class="testi-group">
      <div class="mini-quote">“Visual impecável logo ao colar.”<small>Ana Paula · Solis</small></div>
      <div class="mini-quote">“Leve, responsivo e sem bloat.”<small>Pedro Ivo · Grid</small></div>
    </div>
    <div class="testi-group" aria-hidden="true">
      <div class="mini-quote">“Visual impecável logo ao colar.”<small>Ana Paula · Solis</small></div>
      <div class="mini-quote">“Leve, responsivo e sem bloat.”<small>Pedro Ivo · Grid</small></div>
    </div>
  </div>
  <div class="testi-track move-right">
    <div class="testi-group">
      <div class="mini-quote">“Liquid Glass real no navegador.”<small>Marcos V. · Koda</small></div>
      <div class="mini-quote">“Funciona liso no celular.”<small>Larissa G. · Ponto</small></div>
    </div>
    <div class="testi-group" aria-hidden="true">
      <div class="mini-quote">“Liquid Glass real no navegador.”<small>Marcos V. · Koda</small></div>
      <div class="mini-quote">“Funciona liso no celular.”<small>Larissa G. · Ponto</small></div>
    </div>
  </div>
</div>

<style>
.testi-marquee-wrap { overflow: hidden; display: flex; flex-direction: column; gap: 10px; mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
.testi-track { display: flex; width: max-content; }
.testi-track.move-left { animation: t-left 22s linear infinite; }
.testi-track.move-right { animation: t-right 20s linear infinite; }
.testi-marquee-wrap:hover .testi-track { animation-play-state: paused; }
.testi-group { display: flex; gap: 10px; padding-right: 10px; }
.mini-quote { min-width: 210px; padding: 12px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-size: 12.5px; }
.mini-quote small { display: block; margin-top: 6px; color: ${t.textSecondary}; }
@keyframes t-left { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes t-right { from { transform: translateX(-50%); } to { transform: translateX(0); } }
</style>`;

    case 'testi-avatar-selector':
      return `<!-- Seletor Interativo por Cliente -->
<div class="client-switcher" id="clientSwitcher">
  <div class="client-tabs">
    <button class="c-tab active" data-quote="Entregamos telas com acabamento editorial em metade do tempo." data-metric="+62% retenção" data-author="Marina Rocha · Órbita Cloud">MR · Marina</button>
    <button class="c-tab" data-quote="A clareza dos tokens elevou imediatamente o nível do nosso app." data-metric="-48% entrega" data-author="Lucas Tavares · Kinetix AI">LT · Lucas</button>
  </div>
  <p id="cs-quote">“Entregamos telas com acabamento editorial em metade do tempo.”</p>
  <div class="cs-footer"><span id="cs-author">Marina Rocha · Órbita Cloud</span><strong id="cs-metric">+62% retenção</strong></div>
</div>

<style>
.client-switcher { max-width: 540px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; }
.client-tabs { display: flex; gap: 8px; margin-bottom: 14px; }
.c-tab { padding: 7px 12px; border-radius: 10px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; cursor: pointer; }
.c-tab.active { border-color: ${t.borderStrong}; color: ${t.textPrimary}; }
.cs-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; font-size: 12px; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('#clientSwitcher .c-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#clientSwitcher .c-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('cs-quote').textContent = '“' + btn.dataset.quote + '”';
    document.getElementById('cs-metric').textContent = btn.dataset.metric;
    document.getElementById('cs-author').textContent = btn.dataset.author;
  });
});
</script>`;

    case 'testi-spotlight': {
      const rgb = t.isLight ? '0,0,0' : '255,255,255';
      const alpha = t.isLight ? '0.07' : '0.14';
      return `<!-- Card de Depoimento com Spotlight -->
<article class="testi-spotlight" id="testiSpot">
  <p>“A iluminação suave acompanhando o cursor cria sensação tátil sem distrair da leitura.”</p>
  <span><strong>Gabriel Farias</strong> · Staff UI, Verbo</span>
</article>

<style>
.testi-spotlight {
  --tx: 50%; --ty: 50%; position: relative; max-width: 440px; padding: 20px; border-radius: 18px;
  background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; overflow: hidden;
}
.testi-spotlight::before {
  content: ""; position: absolute; inset: 0;
  background: radial-gradient(180px circle at var(--tx) var(--ty), rgba(${rgb}, ${alpha}), transparent 70%);
  opacity: 0; transition: opacity 0.25s ease; pointer-events: none;
}
.testi-spotlight:hover::before { opacity: 1; }
</style>

<script>
const spot = document.getElementById('testiSpot');
spot?.addEventListener('pointermove', (e) => {
  const r = spot.getBoundingClientRect();
  spot.style.setProperty('--tx', (e.clientX - r.left) + 'px');
  spot.style.setProperty('--ty', (e.clientY - r.top) + 'px');
});
</script>`;
    }

    case 'testi-stacked-deck':
      return `<!-- Pilha Interativa de Cards (Stacked Deck) -->
<div class="deck-wrap" id="deckWrap">
  <button class="deck-card" type="button">“Cada detalhe de borda parece desenhado sob medida.” — Sofia A.</button>
  <button class="deck-card" type="button">“Nosso LCP caiu 41% após migrar os cards.” — Diego F.</button>
  <button class="deck-card" type="button">“Escuro e claro calibrados nativamente.” — Juliana C.</button>
</div>

<style>
.deck-wrap { position: relative; max-width: 440px; height: 150px; }
.deck-card {
  position: absolute; inset: 0; width: 100%; padding: 18px; border-radius: 16px; text-align: left;
  background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; cursor: pointer;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
}
</style>

<script>
const cards = [...document.querySelectorAll('#deckWrap .deck-card')];
let active = 0;
function layout() {
  cards.forEach((c, i) => {
    const off = (i - active + cards.length) % cards.length;
    c.style.zIndex = String(cards.length - off);
    c.style.opacity = String(1 - off * 0.18);
    c.style.transform = \`translate3d(0, \${off * 9}px, 0) scale(\${1 - off * 0.045})\`;
  });
}
cards.forEach((c) => c.addEventListener('click', () => { active = (active + 1) % cards.length; layout(); }));
layout();
</script>`;

    case 'testi-hero-quote':
      return `<!-- Citação Editorial em Tela Cheia (Hero Quote) -->
<section class="hero-quote">
  <blockquote>
    “Transformamos nossa interface em um sistema <em>silencioso e preciso</em>, multiplicando a confiança.”
  </blockquote>
  <footer><strong>Renata Vasconcelos</strong> · Diretora de Design, Forma Digital</footer>
</section>

<style>
.hero-quote { max-width: 680px; padding: 28px; border-radius: 20px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; }
.hero-quote blockquote { margin: 0 0 16px; font-size: clamp(20px, 3vw, 28px); font-weight: 600; letter-spacing: -0.03em; line-height: 1.25; }
.hero-quote em { font-family: Georgia, serif; font-style: italic; font-weight: 400; color: ${t.textSecondary}; text-decoration: underline; text-underline-offset: 5px; }
.hero-quote footer { font-size: 13px; color: ${t.textSecondary}; }
</style>`;

    case 'testi-result-metric':
      return `<!-- Card de Depoimento com Métrica de Resultado -->
<article class="result-card">
  <div class="result-kpi">
    <strong>+148%</strong><span>de conversão</span>
    <small>Antes: 2,1% → Depois: 5,2%</small>
  </div>
  <p>“Ao destacar provas sociais verificadas perto do checkout, reduzimos objeções e batemos recorde.”</p>
  <footer>✓ Caso auditado · <strong>André Bastos</strong>, Head de Growth</footer>
</article>

<style>
.result-card { max-width: 440px; padding: 20px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; }
.result-kpi { padding: 12px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-variant-numeric: tabular-nums; }
.result-kpi strong { font-size: 22px; margin-right: 6px; }
.result-kpi small { display: block; margin-top: 4px; color: ${t.textSecondary}; }
.result-card p { margin: 0; font-size: 13.5px; line-height: 1.55; }
.result-card footer { font-size: 12px; color: ${t.textSecondary}; }
</style>`;

    case 'popup-live-purchase':
      return `<!-- Toast de Compra em Tempo Real (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<aside class="live-purchase-toast" id="livePurchaseToast" role="status">
  <span class="lp-avatar" id="lpAvatar">LM</span>
  <div class="lp-body">
    <p id="lpText"><strong>Lucas M.</strong> de São Paulo garantiu o <strong>Plano Pro</strong></p>
    <small id="lpTime">✓ Compra verificada · há 3 min</small>
  </div>
  <button type="button" onclick="this.parentElement.remove()" aria-label="Fechar">×</button>
</aside>

<style>
.live-purchase-toast {
  position: fixed; left: 20px; bottom: 20px; z-index: 90; max-width: 350px;
  display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 16px;
  background: ${t.compBg}; color: ${t.textPrimary}; border: 1px solid ${t.borderStrong};
  box-shadow: 0 14px 32px rgba(0,0,0,${t.isLight ? '0.09' : '0.35'});
}
.lp-avatar { width: 32px; height: 32px; border-radius: 50%; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: grid; place-items: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
.lp-body p { margin: 0; font-size: 12px; line-height: 1.35; }
.lp-body small { font-size: 10.5px; color: ${t.textSecondary}; }
.live-purchase-toast button { background: none; border: none; color: ${t.textSecondary}; font-size: 16px; cursor: pointer; }
</style>

<script>
const buyers = [
  { a: 'LM', text: '<strong>Lucas M.</strong> de São Paulo garantiu o <strong>Plano Pro</strong>', time: '✓ Compra verificada · há 3 min' },
  { a: 'AC', text: '<strong>Ana Clara</strong> de Curitiba garantiu o <strong>Plano Studio</strong>', time: '✓ Compra verificada · há 6 min' }
];
let idx = 0;
setInterval(() => {
  idx = (idx + 1) % buyers.length;
  document.getElementById('lpAvatar').textContent = buyers[idx].a;
  document.getElementById('lpText').innerHTML = buyers[idx].text;
  document.getElementById('lpTime').textContent = buyers[idx].time;
}, 4000);
</script>`;

    case 'popup-24h-volume':
      return `<!-- Notificação de Volume em 24h (Demanda Alta) -->
<div class="volume-pill">
  <span class="beacon"></span>
  <strong>64 pessoas</strong> compraram nas últimas 24 horas
</div>

<style>
.volume-pill {
  position: fixed; left: 20px; bottom: 20px; z-index: 90;
  display: inline-flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 999px;
  background: ${t.compBg}; color: ${t.textSecondary}; border: 1px solid ${t.borderStrong}; font-size: 12px;
}
.volume-pill strong { color: ${t.textPrimary}; }
.beacon { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 4px rgba(34,197,94,0.2); }
</style>`;

    case 'popup-exit-intent':
      return `<!-- Pop-up de Exit-Intent com Reflexo na Borda -->
<div class="exit-backdrop" id="exitBackdrop" hidden>
  <div class="exit-modal">
    <small>Última chance · Antes de sair</small>
    <h3>Leve 25% OFF antes de fechar</h3>
    <p>Condição exclusiva liberada apenas para esta sessão.</p>
    <div class="exit-actions">
      <button type="button" class="exit-cta">Resgatar 25% OFF</button>
      <button type="button" class="exit-close" onclick="document.getElementById('exitBackdrop').hidden=true">Fechar</button>
    </div>
  </div>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.exit-backdrop { position: fixed; inset: 0; z-index: 99; background: rgba(0,0,0,0.6); backdrop-filter: blur(6px); display: grid; place-items: center; padding: 16px; }
.exit-backdrop[hidden] { display: none; }
.exit-modal { position: relative; max-width: 400px; padding: 22px; border-radius: 20px; background: ${t.compBg}; color: ${t.textPrimary}; isolation: isolate; }
.exit-modal::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.peak} 85%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${config.speed ?? '4.2s'} linear infinite;
}
.exit-actions { display: flex; gap: 8px; margin-top: 14px; }
.exit-cta { flex: 1; padding: 10px; border-radius: 10px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
.exit-close { padding: 10px 14px; border-radius: 10px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
let fired = false;
document.addEventListener('mouseleave', (e) => {
  if (!fired && e.clientY <= 10) { fired = true; document.getElementById('exitBackdrop').hidden = false; }
});
</script>`;

    case 'popup-lot-scarcity':
      return `<!-- Alerta de Escassez de Lote / Vagas -->
<aside class="lot-alert">
  <span class="lot-tag">● Lote 01 quase encerrado</span>
  <p><strong>93% do Lote 01 preenchido</strong> — restam apenas <strong>3 vagas</strong>.</p>
  <div class="lot-track"><div class="lot-fill" style="width:93%"></div></div>
</aside>

<style>
.lot-alert { position: fixed; right: 20px; bottom: 20px; z-index: 90; max-width: 340px; padding: 14px 16px; border-radius: 16px; background: ${t.compBg}; color: ${t.textPrimary}; border: 1px solid ${t.borderStrong}; }
.lot-tag { font-size: 11px; font-weight: 600; color: #f59e0b; }
.lot-alert p { margin: 6px 0 10px; font-size: 12.5px; }
.lot-track { height: 6px; border-radius: 99px; background: ${t.surface2}; overflow: hidden; }
.lot-fill { height: 100%; background: #f59e0b; border-radius: 99px; }
</style>`;

    case 'popup-active-viewers':
      return `<!-- Toast de Visitantes Ativos Agora -->
<div class="viewers-toast">
  <span class="v-dot"></span>
  <span><strong>19 pessoas</strong> estão visualizando esta oferta agora</span>
</div>

<style>
.viewers-toast {
  position: fixed; left: 20px; bottom: 20px; z-index: 90;
  display: inline-flex; align-items: center; gap: 10px; padding: 11px 15px; border-radius: 14px;
  background: ${t.compBg}; color: ${t.textSecondary}; border: 1px solid ${t.borderStrong}; font-size: 12px;
}
.viewers-toast strong { color: ${t.textPrimary}; }
.v-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; }
</style>`;

    case 'popup-cart-reserve':
      return `<!-- Pop-up de Reserva de Carrinho / Condição Ativa -->
<aside class="cart-reserve-bar" id="cartReserve">
  <span>Condição reservada por <strong id="crTimer">04:45</strong></span>
  <div>
    <a href="#checkout">Finalizar agora</a>
    <button type="button" onclick="document.getElementById('cartReserve').remove()">Dispensar</button>
  </div>
</aside>

<style>
.cart-reserve-bar {
  position: fixed; right: 20px; bottom: 20px; z-index: 90;
  display: flex; align-items: center; gap: 14px; padding: 10px 14px; border-radius: 16px;
  background: ${t.compBg}; color: ${t.textPrimary}; border: 1px solid ${t.borderStrong}; font-size: 12px;
}
.cart-reserve-bar a { padding: 7px 12px; border-radius: 8px; background: ${t.textPrimary}; color: ${t.pageBg}; text-decoration: none; font-weight: 600; }
.cart-reserve-bar button { background: none; border: none; color: ${t.textSecondary}; cursor: pointer; margin-left: 6px; }
</style>`;

    case 'popup-tier-anchor':
      return `<!-- Notificação de Escolha do Plano Superior -->
<aside class="tier-anchor-toast">
  <span class="ta-badge">MR</span>
  <div>
    <small>✦ Mais completo</small>
    <p><strong>Mariana R.</strong> acabou de ativar o <strong>Acesso Vitalício + Bônus</strong></p>
  </div>
</aside>

<style>
.tier-anchor-toast {
  position: fixed; left: 20px; bottom: 20px; z-index: 90; max-width: 360px;
  display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 16px;
  background: ${t.compBg}; color: ${t.textPrimary}; border: 1px solid ${t.borderStrong};
}
.ta-badge { width: 32px; height: 32px; border-radius: 50%; background: ${t.textPrimary}; color: ${t.pageBg}; display: grid; place-items: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
.tier-anchor-toast small { color: #22c55e; font-size: 10.5px; font-weight: 600; text-transform: uppercase; }
.tier-anchor-toast p { margin: 2px 0 0; font-size: 12px; }
</style>`;

    case 'popup-hidden-perk':
      return `<!-- Pop-up Interativo de Benefício Oculto -->
<div class="perk-modal" id="perkModal">
  <small>Benefício surpresa</small>
  <div class="perk-grid" id="perkGrid">
    <button type="button" data-code="VIP30">✦ Abrir #1</button>
    <button type="button" data-code="BONUS2X">✦ Abrir #2</button>
    <button type="button" data-code="SUPORTEPRO">✦ Abrir #3</button>
  </div>
  <p id="perkResult" hidden></p>
</div>

<style>
.perk-modal { max-width: 360px; padding: 18px; border-radius: 18px; background: ${t.compBg}; color: ${t.textPrimary}; border: 1px solid ${t.borderStrong}; }
.perk-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 12px; }
.perk-grid button { padding: 14px 8px; border-radius: 12px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; cursor: pointer; font-weight: 600; }
</style>

<script>
document.querySelectorAll('#perkGrid button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('perkGrid').hidden = true;
    const res = document.getElementById('perkResult');
    res.hidden = false;
    res.textContent = 'Cupom revelado: ' + btn.dataset.code + ' aplicado!';
  });
});
</script>`;

    case 'anim-data-beam':
      return `<!-- Feixes de Conexão entre Nós (Animated Data Beam) -->
<div class="beam-box">
  <svg viewBox="0 0 360 120" class="beam-svg">
    <path d="M 40 60 C 120 10, 240 110, 320 60" fill="none" stroke="${t.borderBase}" stroke-width="1.5"/>
    <path d="M 40 60 C 120 10, 240 110, 320 60" fill="none" stroke="${t.textPrimary}" stroke-width="2" class="beam-flow"/>
  </svg>
</div>

<style>
.beam-box { max-width: 400px; padding: 14px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; }
.beam-svg { width: 100%; height: 110px; display: block; }
.beam-flow { stroke-dasharray: 28 180; animation: beam-dash 2.2s linear infinite; }
@keyframes beam-dash { from { stroke-dashoffset: 208; } to { stroke-dashoffset: 0; } }
</style>`;

    case 'anim-spring-list':
      return `<!-- Feed de Atividades em Cascata (Spring Stack List) -->
<div class="spring-wrap">
  <button type="button" id="addSpring">+ Novo evento</button>
  <div class="spring-list" id="springList">
    <div class="spring-item">Webhook processado · OK</div>
    <div class="spring-item">Novo pagamento Pix · Pago</div>
  </div>
</div>

<style>
.spring-wrap { max-width: 380px; }
.spring-list { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; mask-image: linear-gradient(180deg, #000 65%, transparent); }
.spring-item { padding: 10px 12px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-size: 12.5px; animation: spring-in 0.45s cubic-bezier(0.34,1.56,0.64,1); }
@keyframes spring-in { from { opacity: 0; transform: translate3d(0,-14px,0) scale(0.95); } to { opacity: 1; transform: translate3d(0,0,0) scale(1); } }
</style>

<script>
document.getElementById('addSpring')?.addEventListener('click', () => {
  const el = document.createElement('div');
  el.className = 'spring-item';
  el.textContent = 'Novo evento em tempo real · Agora';
  document.getElementById('springList').prepend(el);
});
</script>`;

    case 'anim-rolling-ticker':
      return `<!-- Contador Numérico Cinético (Rolling Number Ticker) -->
<div class="ticker-row" id="tickerRow"></div>

<style>
.ticker-row { display: inline-flex; font-size: 30px; font-weight: 700; color: ${t.textPrimary}; font-variant-numeric: tabular-nums; }
.t-col { height: 1.25em; overflow: hidden; line-height: 1.25em; }
.t-strip { display: flex; flex-direction: column; transition: transform 0.6s cubic-bezier(0.22,1,0.36,1); }
</style>

<script>
const row = document.getElementById('tickerRow');
'48920'.split('').forEach((d) => {
  const col = document.createElement('span'); col.className = 't-col';
  const strip = document.createElement('span'); strip.className = 't-strip';
  strip.innerHTML = '0123456789'.split('').map((n) => \`<span>\${n}</span>\`).join('');
  col.appendChild(strip); row.appendChild(col);
  requestAnimationFrame(() => { strip.style.transform = \`translate3d(0, -\${Number(d) * 10}%, 0)\`; });
});
</script>`;

    case 'anim-grid-beams':
      return `<!-- Grade Geométrica com Pulsos de Luz -->
<div class="grid-beams" id="gridBeams">
  <span class="gb-h"></span><span class="gb-v"></span>
</div>

<style>
.grid-beams {
  --gx: 50%; --gy: 50%; position: relative; height: 150px; border-radius: 14px; overflow: hidden;
  background-color: ${t.pageBg}; border: 1px solid ${t.borderBase};
  background-image: linear-gradient(to right, ${t.borderBase} 1px, transparent 1px), linear-gradient(to bottom, ${t.borderBase} 1px, transparent 1px);
  background-size: 28px 28px;
}
.gb-h { position: absolute; top: 28px; left: 0; width: 70px; height: 1.5px; background: linear-gradient(90deg, transparent, ${t.textPrimary}, transparent); animation: gx 3.2s linear infinite; }
.gb-v { position: absolute; left: 84px; top: 0; height: 56px; width: 1.5px; background: linear-gradient(180deg, transparent, ${t.textPrimary}, transparent); animation: gy 3.6s linear infinite; }
@keyframes gx { from { transform: translate3d(-80px,0,0); } to { transform: translate3d(460px,0,0); } }
@keyframes gy { from { transform: translate3d(0,-60px,0); } to { transform: translate3d(0,170px,0); } }
</style>`;

    case 'anim-kinetic-panels':
      return `<!-- Painéis Expansíveis em Acordeão Fluido -->
<div class="k-panels" id="kPanels">
  <button type="button" class="k-panel open"><strong>01 · Velocidade</strong><span>60 FPS na GPU</span></button>
  <button type="button" class="k-panel"><strong>02 · Liquid Glass</strong><span>Blur 18px</span></button>
  <button type="button" class="k-panel"><strong>03 · Zero Peso</strong><span>&lt; 2 KB</span></button>
</div>

<style>
.k-panels { display: flex; gap: 8px; height: 140px; max-width: 520px; }
.k-panel { flex: 1; padding: 12px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; text-align: left; cursor: pointer; transition: flex-grow 0.4s cubic-bezier(0.34,1.56,0.64,1); display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
.k-panel.open { flex-grow: 3; border-color: ${t.borderStrong}; background: ${t.surface2}; }
</style>

<script>
const panels = document.querySelectorAll('#kPanels .k-panel');
panels.forEach((p) => p.addEventListener('click', () => { panels.forEach((x) => x.classList.remove('open')); p.classList.add('open'); }));
</script>`;

    case 'anim-radar-rings':
      return `<!-- Radar de Alcance Concêntrico -->
<div class="radar">
  <span class="r-wave"></span><span class="r-wave d2"></span><span class="r-core"></span>
</div>

<style>
.radar { position: relative; width: 150px; height: 150px; display: grid; place-items: center; }
.r-wave { position: absolute; width: 140px; height: 140px; border-radius: 50%; border: 1px solid ${t.textPrimary}; animation: r-pulse ${config.speed ?? '3.2s'} cubic-bezier(0.16,1,0.3,1) infinite; }
.r-wave.d2 { animation-delay: -1.6s; }
.r-core { width: 14px; height: 14px; border-radius: 50%; background: #22c55e; }
@keyframes r-pulse { from { transform: scale(0.18); opacity: 0.6; } to { transform: scale(1); opacity: 0; } }
</style>`;

    case 'anim-live-terminal':
      return `<!-- Mini Terminal de Execução Animado -->
<div class="mini-term">
  <div class="term-head"><span>pipeline.sh</span><button type="button" onclick="runTerm()">↻ Repetir</button></div>
  <pre id="termOut">$ kit-ui init ✓</pre>
</div>

<style>
.mini-term { max-width: 420px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; overflow: hidden; font-family: monospace; font-size: 12px; }
.term-head { display: flex; justify-content: space-between; padding: 8px 12px; background: ${t.surface2}; border-bottom: 1px solid ${t.borderBase}; }
.mini-term pre { margin: 0; padding: 12px; line-height: 1.6; }
</style>`;

    case 'anim-radial-gauge':
      return `<!-- Medidor Circular com Ponta Luminosa -->
<div class="gauge-box">
  <svg viewBox="0 0 108 108" width="110" height="110" style="transform:rotate(-90deg)">
    <circle cx="54" cy="54" r="46" fill="none" stroke="${t.borderBase}" stroke-width="5"/>
    <circle cx="54" cy="54" r="46" fill="none" stroke="${t.textPrimary}" stroke-width="5" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="63"/>
  </svg>
  <strong>78%</strong>
</div>

<style>
.gauge-box { position: relative; width: 118px; height: 118px; border-radius: 50%; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: grid; place-items: center; color: ${t.textPrimary}; }
.gauge-box strong { position: absolute; font-size: 20px; font-variant-numeric: tabular-nums; }
</style>`;

    case 'anim-morphing-glass': {
      const blur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];
      return `<!-- Cápsula Liquid Glass com Aura Orgânica -->
<div class="morph-stage">
  <span class="morph-aura"></span>
  <button class="morph-pill" type="button">Aura Liquid Glass →</button>
</div>

<style>
.morph-stage { position: relative; height: 130px; display: grid; place-items: center; overflow: hidden; }
.morph-aura { position: absolute; width: 160px; height: 90px; border-radius: 45% 55% 60% 40%; background: radial-gradient(circle, rgba(255,255,255,0.32), transparent 72%); filter: blur(14px); animation: aura 7s ease-in-out infinite alternate; }
.morph-pill { position: relative; padding: 13px 22px; border-radius: 999px; color: ${t.textPrimary}; background: ${t.isLight ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.14)'}; backdrop-filter: blur(${blur}) saturate(185%); border: 1px solid ${t.isLight ? '#fff' : 'rgba(255,255,255,0.34)'}; cursor: pointer; transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1); }
.morph-pill:hover { transform: scale(1.04); }
@keyframes aura { from { transform: translate3d(-12px,-6px,0) rotate(0deg); } to { transform: translate3d(12px,6px,0) rotate(28deg); } }
</style>`;
    }

    case 'bg-fade-grid': {
      const a = ({ subtle: 0.045, medium: 0.08, strong: 0.125 }[intensity]).toFixed(3);
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Fade Grid (cole dentro de <body> ou <section style="position:relative">) -->
<div class="bg-fade-grid" aria-hidden="true"></div>

<style>
.bg-fade-grid {
  position: fixed; /* ou absolute dentro de <section> */
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-color: ${t.pageBg};
  background-image:
    linear-gradient(to right, rgba(${rgb}, ${a}) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(${rgb}, ${a}) 1px, transparent 1px);
  background-size: 28px 28px;
  -webkit-mask-image: radial-gradient(ellipse 74% 76% at 50% 50%, #000 18%, transparent 84%);
  mask-image: radial-gradient(ellipse 74% 76% at 50% 50%, #000 18%, transparent 84%);
}
</style>`;
    }

    case 'bg-breathing-dots': {
      const a = ({ subtle: 0.09, medium: 0.16, strong: 0.24 }[intensity]).toFixed(2);
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Breathing Dot Matrix (cole dentro de <body> ou <section>) -->
<div class="bg-breathing-dots" aria-hidden="true">
  <span class="dot-wave"></span>
</div>

<style>
.bg-breathing-dots {
  position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden;
  background-color: ${t.pageBg};
  background-image: radial-gradient(circle, rgba(${rgb}, ${a}) 1.1px, transparent 1.2px);
  background-size: 18px 18px;
}
.bg-breathing-dots .dot-wave {
  position: absolute; inset: -40%; pointer-events: none;
  background: radial-gradient(circle at 50% 50%, rgba(${rgb}, ${t.isLight ? '0.09' : '0.16'}), transparent 55%);
  animation: dot-wave ${config.speed ?? '7s'} ease-in-out infinite alternate;
}
@keyframes dot-wave {
  0% { transform: translate3d(-18%, -10%, 0) scale(0.92); opacity: 0.45; }
  100% { transform: translate3d(18%, 12%, 0) scale(1.12); opacity: 1; }
}
</style>`;
    }

    case 'bg-cursor-spotlight': {
      const spot = { subtle: '240px', medium: '340px', strong: '440px' }[intensity];
      const glow = t.isLight
        ? { subtle: '0.05', medium: '0.085', strong: '0.13' }[intensity]
        : { subtle: '0.09', medium: '0.15', strong: '0.22' }[intensity];
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Spotlight Ambiente de Cursor e Toque -->
<div class="bg-cursor-spotlight" id="bgSpotlight" aria-hidden="true"></div>

<style>
.bg-cursor-spotlight {
  --bg-x: 50%; --bg-y: 50%;
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background-color: ${t.pageBg};
  background-image: radial-gradient(circle, rgba(${rgb}, 0.055) 1px, transparent 1px);
  background-size: 16px 16px;
}
.bg-cursor-spotlight::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(${spot} circle at var(--bg-x) var(--bg-y), rgba(${rgb}, ${glow}), transparent 70%);
}
</style>

<script>
(() => {
  const layer = document.getElementById('bgSpotlight');
  if (!layer) return;
  let raf = null;
  const move = (e) => {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      layer.style.setProperty('--bg-x', e.clientX + 'px');
      layer.style.setProperty('--bg-y', e.clientY + 'px');
    });
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', move, { passive: true });
})();
</script>`;
    }

    case 'bg-light-beams': {
      const alpha = t.isLight
        ? { subtle: '0.45', medium: '0.85', strong: '1' }[intensity]
        : { subtle: '0.045', medium: '0.075', strong: '0.12' }[intensity];
      return `<!-- Plano de Fundo: Feixes Especulares de Estúdio -->
<div class="bg-light-beams" aria-hidden="true">
  <span class="beam b1"></span><span class="beam b2"></span><span class="beam b3"></span>
</div>

<style>
.bg-light-beams { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background: ${t.pageBg}; }
.bg-light-beams .beam {
  position: absolute; top: -35%; width: 28%; height: 180%; pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,${alpha}), transparent);
  filter: blur(18px); transform-origin: top center;
  animation: beam-sway ${config.speed ?? '14s'} ease-in-out infinite alternate;
}
.bg-light-beams .b1 { left: 8%; } .bg-light-beams .b2 { left: 38%; width: 20%; animation-delay: -4s; } .bg-light-beams .b3 { left: 66%; width: 24%; animation-delay: -8s; }
@keyframes beam-sway {
  0% { transform: rotate(-26deg) translate3d(-12px,0,0); opacity: 0.65; }
  100% { transform: rotate(-20deg) translate3d(16px,0,0); opacity: 1; }
}
</style>`;
    }

    case 'bg-aurora-liquid': {
      const mul = { subtle: 0.55, medium: 1, strong: 1.5 }[intensity];
      const op1 = (t.isLight ? 0.32 * mul : 0.24 * mul).toFixed(2);
      const op2 = (t.isLight ? 0.42 * mul : 0.2 * mul).toFixed(2);
      return `<!-- Plano de Fundo: Aurora Liquid Glass -->
<div class="bg-aurora-liquid" aria-hidden="true">
  <span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>
</div>

<style>
.bg-aurora-liquid { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background: ${t.pageBg}; }
.bg-aurora-liquid .blob {
  position: absolute; border-radius: 50%; filter: blur(56px); pointer-events: none;
  animation: aurora-float ${config.speed ?? '18s'} ease-in-out infinite alternate;
}
.bg-aurora-liquid .b1 { width: 42vw; height: 34vh; left: -8%; top: -10%; background: rgba(148,163,184,${op1}); }
.bg-aurora-liquid .b2 { width: 38vw; height: 32vh; right: -6%; top: 12%; background: rgba(203,213,225,${op2}); animation-delay: -6s; }
.bg-aurora-liquid .b3 { width: 46vw; height: 30vh; left: 24%; bottom: -16%; background: rgba(212,212,216,${op1}); animation-delay: -11s; }
@keyframes aurora-float {
  0% { transform: translate3d(-14px,-10px,0) scale(0.95); }
  100% { transform: translate3d(20px,14px,0) scale(1.1); }
}
</style>`;
    }

    case 'bg-circuit-grid': {
      const a = ({ subtle: 0.32, medium: 0.52, strong: 0.85 }[intensity]).toFixed(2);
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Malha com Pulsos de Luz -->
<div class="bg-circuit-grid" aria-hidden="true">
  <span class="cp-h"></span><span class="cp-v"></span>
</div>

<style>
.bg-circuit-grid {
  position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background-color: ${t.pageBg};
  background-image:
    linear-gradient(to right, rgba(${rgb}, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(${rgb}, 0.05) 1px, transparent 1px);
  background-size: 32px 32px;
}
.cp-h { position: absolute; top: 96px; left: 0; width: 120px; height: 1.5px; background: linear-gradient(90deg, transparent, rgba(${rgb}, ${a}), transparent); animation: cx ${config.speed ?? '5.5s'} linear infinite; }
.cp-v { position: absolute; left: 160px; top: 0; width: 1.5px; height: 90px; background: linear-gradient(180deg, transparent, rgba(${rgb}, ${a}), transparent); animation: cy ${config.speed ?? '5.5s'} linear infinite; animation-delay: -2s; }
@keyframes cx { from { transform: translate3d(-140px,0,0); } to { transform: translate3d(110vw,0,0); } }
@keyframes cy { from { transform: translate3d(0,-110px,0); } to { transform: translate3d(0,110vh,0); } }
</style>`;
    }

    case 'bg-horizon-rim': {
      const rim = t.isLight
        ? { subtle: '0.16', medium: '0.28', strong: '0.45' }[intensity]
        : { subtle: '0.26', medium: '0.48', strong: '0.78' }[intensity];
      return `<!-- Plano de Fundo: Horizonte Especular Curvo -->
<div class="bg-horizon-rim" aria-hidden="true"><span class="horizon-arc"></span></div>

<style>
.bg-horizon-rim { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background: ${t.pageBg}; }
.horizon-arc {
  position: absolute; left: 50%; bottom: -460px; width: 170%; height: 580px; transform: translateX(-50%); border-radius: 50%;
  background: radial-gradient(ellipse at 50% 0%, ${t.isLight ? '#ffffff 0%, #ececf1 38%' : 'rgba(255,255,255,0.14) 0%, #09090b 32%'}, ${t.pageBg} 100%);
  border-top: 1.5px solid rgba(${t.isLight ? '24,24,27' : '255,255,255'}, ${rim});
  box-shadow: 0 -22px 54px rgba(${t.isLight ? '0,0,0' : '255,255,255'}, ${t.isLight ? '0.08' : '0.14'});
}
</style>`;
    }

    case 'bg-monolith-slit': {
      const glow = ({ subtle: 0.1, medium: 0.18, strong: 0.3 }[intensity]).toFixed(2);
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Fenda de Luz Arquitetônica -->
<div class="bg-monolith-slit" aria-hidden="true">
  <span class="slit-glow"></span><span class="slit-core"></span>
</div>

<style>
.bg-monolith-slit { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background: ${t.pageBg}; }
.slit-glow {
  position: absolute; left: 50%; top: 50%; width: 220px; height: 140%; transform: translate(-50%,-50%);
  background: radial-gradient(ellipse at center, rgba(255,255,255,${t.isLight ? '0.95' : glow}), transparent 68%);
  animation: slit-breathe 7s ease-in-out infinite alternate;
}
.slit-core {
  position: absolute; left: 50%; top: 12%; bottom: 12%; width: 1.5px; transform: translateX(-50%);
  background: linear-gradient(180deg, transparent, rgba(${rgb}, 0.65), transparent);
}
@keyframes slit-breathe {
  0% { transform: translate(-50%,-50%) scaleX(0.88); opacity: 0.65; }
  100% { transform: translate(-50%,-50%) scaleX(1.15); opacity: 1; }
}
</style>`;
    }

    case 'bg-anodized-grain': {
      const op = ({ subtle: 0.045, medium: 0.085, strong: 0.14 }[intensity]).toFixed(3);
      return `<!-- Plano de Fundo: Textura Fosca Granulada -->
<div class="bg-anodized-grain" aria-hidden="true"><span class="grain-layer"></span></div>

<style>
.bg-anodized-grain {
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background: ${t.isLight ? 'radial-gradient(circle at 50% 25%, #ffffff, #e4e4eb)' : 'radial-gradient(circle at 50% 25%, rgba(255,255,255,0.06), #09090b 70%)'};
}
.grain-layer {
  position: absolute; inset: 0; opacity: ${op}; pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 140px 140px;
}
</style>`;
    }

    case 'bg-concentric-rings': {
      const a = ({ subtle: 0.06, medium: 0.11, strong: 0.18 }[intensity]).toFixed(2);
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Anéis Concêntricos Suaves -->
<div class="bg-concentric-rings" aria-hidden="true">
  <span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span>
</div>

<style>
.bg-concentric-rings { position: fixed; inset: 0; pointer-events: none; z-index: 0; display: grid; place-items: center; overflow: hidden; background: ${t.pageBg}; }
.bg-concentric-rings .ring { position: absolute; border-radius: 50%; border: 1px solid rgba(${rgb}, ${a}); animation: ring-breathe ${config.speed ?? '8s'} ease-in-out infinite; }
.bg-concentric-rings .r1 { width: 220px; height: 220px; }
.bg-concentric-rings .r2 { width: 420px; height: 420px; animation-delay: -2s; }
.bg-concentric-rings .r3 { width: 620px; height: 620px; animation-delay: -4s; }
@keyframes ring-breathe { 0%, 100% { transform: scale(0.96); opacity: 0.45; } 50% { transform: scale(1.04); opacity: 1; } }
</style>`;
    }

    case 'bg-glass-sheen': {
      const a = t.isLight
        ? { subtle: '0.45', medium: '0.85', strong: '1' }[intensity]
        : { subtle: '0.035', medium: '0.06', strong: '0.1' }[intensity];
      return `<!-- Plano de Fundo: Reflexo Diagonal de Vitrine -->
<div class="bg-glass-sheen" aria-hidden="true"><span class="sheen-band"></span></div>

<style>
.bg-glass-sheen { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background: ${t.pageBg}; }
.sheen-band {
  position: absolute; top: -60%; left: -40%; width: 32%; height: 220%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,${a}), transparent);
  animation: glass-sweep 11s ease-in-out infinite;
}
@keyframes glass-sweep {
  0% { transform: translate3d(-80%,0,0) rotate(38deg); }
  55%, 100% { transform: translate3d(340%,0,0) rotate(38deg); }
}
</style>`;
    }

    case 'bg-topo-lines': {
      const a = ({ subtle: 0.06, medium: 0.12, strong: 0.2 }[intensity]).toFixed(2);
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Linhas Topográficas Minimalistas -->
<div class="bg-topo-lines" aria-hidden="true">
  <svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice">
    <path d="M-40 210 C 80 140, 180 230, 310 155 C 430 85, 520 175, 650 110"/>
    <path d="M-40 175 C 95 105, 195 195, 320 122 C 445 50, 535 140, 650 75"/>
    <path d="M-40 140 C 110 70, 210 160, 330 88 C 455 18, 545 105, 650 40"/>
  </svg>
</div>

<style>
.bg-topo-lines { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background: ${t.pageBg}; }
.bg-topo-lines svg { width: 112%; height: 112%; fill: none; stroke: rgba(${rgb}, ${a}); stroke-width: 1; animation: topo-drift 16s ease-in-out infinite alternate; }
@keyframes topo-drift { 0% { transform: translate3d(-8px,4px,0) scale(1); } 100% { transform: translate3d(8px,-4px,0) scale(1.04); } }
</style>`;
    }

    case 'bg-liquid-caustics': {
      const a = ({ subtle: 0.05, medium: 0.09, strong: 0.15 }[intensity]).toFixed(2);
      return `<!-- Plano de Fundo: Refração Líquida Suave -->
<div class="bg-liquid-caustics" aria-hidden="true"><span class="caustic"></span></div>

<style>
.bg-liquid-caustics { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; background: ${t.pageBg}; }
.caustic {
  position: absolute; inset: -30%; filter: blur(36px);
  background: conic-gradient(from 40deg at 45% 50%, transparent, rgba(255,255,255,${t.isLight ? '0.85' : a}) 55deg, transparent 110deg, rgba(161,161,170,${a}) 200deg, transparent);
  animation: caustic-drift 16s ease-in-out infinite alternate;
}
@keyframes caustic-drift { 0% { transform: translate3d(-16px,-10px,0) rotate(0deg); } 100% { transform: translate3d(16px,10px,0) rotate(18deg); } }
</style>`;
    }

    case 'bg-edge-vignette': {
      const a = ({ subtle: 0.05, medium: 0.09, strong: 0.15 }[intensity]).toFixed(2);
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Plano de Fundo: Moldura Ambiental de Viewport -->
<div class="bg-edge-vignette" aria-hidden="true"></div>

<style>
.bg-edge-vignette {
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  box-shadow: inset 0 0 64px rgba(${rgb}, ${a}), inset 0 1px 0 rgba(${rgb}, 0.18);
  background: radial-gradient(ellipse 70% 70% at 50% 50%, transparent 54%, rgba(${rgb}, 0.035) 100%);
}
</style>`;
    }

    case 'pricing-feature-matrix':
      return `<!-- Tabela Comparativa com Coluna Flutuante (Feature Matrix) -->
<section class="pricing-matrix-wrap" id="featureMatrix">
  <div class="matrix-topbar">
    <span>Comparar planos</span>
    <button type="button" class="matrix-diff-toggle" id="diffToggle">Ver todos os recursos</button>
  </div>
  <div class="matrix-grid">
    <div class="matrix-col">
      <span class="matrix-tier">Essencial</span>
      <strong class="matrix-price">R$ 39</strong>
      <div class="matrix-rows">
        <div class="matrix-cell" data-shared="true"><span>SSL &amp; CDN</span><strong>✓</strong></div>
        <div class="matrix-cell" data-shared="true"><span>UI Kit Base</span><strong>✓</strong></div>
        <div class="matrix-cell"><span>Reflexo 1.5px</span><strong>—</strong></div>
        <div class="matrix-cell"><span>Domínios</span><strong>1</strong></div>
        <div class="matrix-cell"><span>SLA Dedicado</span><strong>—</strong></div>
      </div>
      <button type="button" class="matrix-btn">Escolher</button>
    </div>
    <div class="matrix-col matrix-col-pro">
      <span class="matrix-tier">Pro</span>
      <strong class="matrix-price">R$ 79</strong>
      <div class="matrix-rows">
        <div class="matrix-cell" data-shared="true"><span>SSL &amp; CDN</span><strong>✓</strong></div>
        <div class="matrix-cell" data-shared="true"><span>UI Kit Base</span><strong>✓</strong></div>
        <div class="matrix-cell"><span>Reflexo 1.5px</span><strong>✓</strong></div>
        <div class="matrix-cell"><span>Domínios</span><strong>Ilimitados</strong></div>
        <div class="matrix-cell"><span>SLA Dedicado</span><strong>2h</strong></div>
      </div>
      <button type="button" class="matrix-btn primary">Assinar Pro</button>
    </div>
    <div class="matrix-col">
      <span class="matrix-tier">Scale</span>
      <strong class="matrix-price">R$ 159</strong>
      <div class="matrix-rows">
        <div class="matrix-cell" data-shared="true"><span>SSL &amp; CDN</span><strong>✓</strong></div>
        <div class="matrix-cell" data-shared="true"><span>UI Kit Base</span><strong>✓</strong></div>
        <div class="matrix-cell"><span>Reflexo 1.5px</span><strong>✓</strong></div>
        <div class="matrix-cell"><span>Domínios</span><strong>Ilimitados</strong></div>
        <div class="matrix-cell"><span>SLA Dedicado</span><strong>99,99%</strong></div>
      </div>
      <button type="button" class="matrix-btn">Escolher</button>
    </div>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.pricing-matrix-wrap { max-width: 680px; display: flex; flex-direction: column; gap: 12px; color: ${t.textPrimary}; }
.matrix-topbar { display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: ${t.textSecondary}; }
.matrix-diff-toggle { padding: 6px 12px; border-radius: 999px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; cursor: pointer; font-size: 12px; }
.matrix-diff-toggle.active { background: ${t.textPrimary}; color: ${t.pageBg}; border-color: ${t.textPrimary}; }
.matrix-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.matrix-col { position: relative; padding: 16px 14px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 10px; }
.matrix-col-pro { border-color: transparent; isolation: isolate; transform: translateY(-6px); box-shadow: 0 14px 30px rgba(0,0,0,${t.isLight ? '0.09' : '0.32'}); }
.matrix-col-pro::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.matrix-tier { font-size: 12px; font-weight: 600; color: ${t.textSecondary}; }
.matrix-price { font-size: 22px; font-variant-numeric: tabular-nums; }
.matrix-rows { display: flex; flex-direction: column; gap: 6px; flex: 1; }
.matrix-cell { display: flex; justify-content: space-between; font-size: 12px; color: ${t.textSecondary}; padding-bottom: 5px; border-bottom: 1px solid ${t.borderBase}; }
.matrix-cell strong { color: ${t.textPrimary}; }
.matrix-cell.is-hidden { display: none; }
.matrix-btn { padding: 9px; border-radius: 10px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textPrimary}; font-weight: 600; cursor: pointer; }
.matrix-btn.primary { background: ${t.textPrimary}; color: ${t.pageBg}; border-color: ${t.textPrimary}; }
@media (max-width: 600px) { .matrix-grid { grid-template-columns: 1fr; } .matrix-col-pro { transform: none; } }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
document.getElementById('diffToggle')?.addEventListener('click', function () {
  const active = this.classList.toggle('active');
  this.textContent = active ? 'Apenas diferenças' : 'Ver todos os recursos';
  document.querySelectorAll('#featureMatrix [data-shared="true"]').forEach((el) => el.classList.toggle('is-hidden', active));
});
</script>`;

    case 'pricing-scale-slider': {
      const blur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];
      return `<!-- Slider de Escala Dinâmico (Pay-as-you-grow · Liquid Glass) -->
<article class="scale-liquid-card" id="scaleCard">
  <div class="scale-head">
    <strong>Escala Dinâmica</strong>
    <span class="scale-badge" id="scaleBadge">-10% volume</span>
  </div>
  <div class="scale-price"><strong id="scalePrice">R$ 77</strong><small id="scaleMeta">/mês · 15k acessos</small></div>
  <div class="scale-box">
    <div class="scale-row"><span>Volume mensal</span><strong id="scaleLabel">15.000 req/mês</strong></div>
    <input type="range" min="1" max="50" value="15" id="scaleRange" aria-label="Volume mensal em milhares" />
    <div class="scale-foot"><span>1k</span><span id="scaleSaved">Economia de R$ 9/mês</span><span>50k</span></div>
  </div>
  <button type="button" class="scale-cta" id="scaleCta">Contratar 15k acessos</button>
</article>

<style>
.scale-liquid-card {
  max-width: 340px; padding: 20px; border-radius: 22px; color: ${t.textPrimary};
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.92), rgba(255,255,255,0.68))' : 'linear-gradient(180deg, rgba(255,255,255,0.20), rgba(255,255,255,0.08))'};
  backdrop-filter: blur(${blur}) saturate(185%); border: 1px solid ${t.isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.28)'};
  box-shadow: inset 0 1.5px 1px rgba(255,255,255,0.55), 0 14px 32px rgba(0,0,0,${t.isLight ? '0.09' : '0.35'});
  display: flex; flex-direction: column; gap: 14px; font-variant-numeric: tabular-nums;
}
.scale-head, .scale-row, .scale-foot { display: flex; justify-content: space-between; align-items: center; }
.scale-badge { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; color: #22c55e; background: rgba(34,197,94,0.14); border: 1px solid rgba(34,197,94,0.28); }
.scale-price strong { font-size: 30px; margin-right: 6px; }
.scale-price small, .scale-foot { color: ${t.textSecondary}; font-size: 11.5px; }
.scale-box { padding: 12px; border-radius: 13px; background: ${t.isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)'}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 8px; }
#scaleRange { width: 100%; accent-color: ${t.textPrimary}; cursor: pointer; }
.scale-cta { padding: 11px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
</style>

<script>
const range = document.getElementById('scaleRange');
range?.addEventListener('input', () => {
  const k = Number(range.value);
  const disc = k >= 35 ? 0.25 : k >= 20 ? 0.18 : k >= 10 ? 0.1 : 0;
  const raw = 29 + k * 3.8;
  const final = Math.round(raw * (1 - disc));
  const saved = Math.round(raw - final);
  document.getElementById('scalePrice').textContent = 'R$ ' + final;
  document.getElementById('scaleMeta').textContent = '/mês · ' + k + 'k acessos';
  document.getElementById('scaleLabel').textContent = k + '.000 req/mês';
  document.getElementById('scaleBadge').textContent = disc > 0 ? '-' + Math.round(disc * 100) + '% volume' : 'Base inicial';
  document.getElementById('scaleSaved').textContent = saved > 0 ? 'Economia de R$ ' + saved + '/mês' : 'Sem taxa extra';
  document.getElementById('scaleCta').textContent = 'Contratar ' + k + 'k acessos';
});
</script>`;
    }

    case 'pricing-cost-per-day':
      return `<!-- Card Custo por Dia (Reframing Minimalista) -->
<article class="cost-day-card" onclick="this.classList.toggle('is-revealed')">
  <div class="cost-head">
    <strong>Plano Pro</strong>
    <span class="cost-chip">Menos que 1 café</span>
  </div>
  <div class="cost-price"><strong>R$ 2,60</strong><span>/dia</span></div>
  <div class="cost-drawer">
    <div class="cost-inner"><span>Equivale a R$ 78/mês</span><span>ou R$ 790/ano (-15%)</span></div>
  </div>
  <button type="button" class="cost-cta">Assinar por R$ 2,60/dia</button>
</article>

<style>
.cost-day-card {
  max-width: 320px; padding: 18px; border-radius: ${radius}; background: ${t.compBg};
  border: 1px solid ${t.borderBase}; color: ${t.textPrimary};
  display: flex; flex-direction: column; gap: 12px; cursor: pointer; font-variant-numeric: tabular-nums;
}
.cost-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
.cost-chip { padding: 3px 9px; border-radius: 999px; font-size: 11px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; }
.cost-price strong { font-size: 32px; letter-spacing: -0.03em; margin-right: 6px; }
.cost-price span { font-size: 13px; color: ${t.textSecondary}; }
.cost-drawer { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 0.32s cubic-bezier(0.22,1,0.36,1), opacity 0.25s ease; }
.cost-day-card:hover .cost-drawer, .cost-day-card.is-revealed .cost-drawer { grid-template-rows: 1fr; opacity: 1; }
.cost-inner { overflow: hidden; min-height: 0; display: flex; justify-content: space-between; font-size: 11.5px; color: ${t.textSecondary}; padding: 8px 10px; border-radius: 10px; background: ${t.surface2}; }
.cost-cta { padding: 11px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
</style>`;

    case 'pricing-batch-timeline':
      return `<!-- Linha do Tempo de Lotes (Early Bird / Founding Member) -->
<article class="batch-card">
  <div class="batch-head"><strong>Lotes Founding Member</strong><span>Restam 6 vagas</span></div>
  <div class="batch-steps">
    <div class="batch-step is-closed"><small>Lote 01</small><strong>R$ 97</strong><span>Encerrado</span></div>
    <div class="batch-step is-active"><small>Lote 02</small><strong>R$ 147</strong><span>Ativo agora</span></div>
    <div class="batch-step is-upcoming"><small>Lote 03</small><strong>R$ 217</strong><span>Em breve</span></div>
  </div>
  <button type="button" class="batch-cta">Garantir Lote 02 · R$ 147</button>
</article>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.batch-card { max-width: 380px; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; }
.batch-head { display: flex; justify-content: space-between; font-size: 13px; }
.batch-head span { font-size: 11.5px; color: ${t.textSecondary}; }
.batch-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; font-variant-numeric: tabular-nums; }
.batch-step { position: relative; padding: 10px 8px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 3px; isolation: isolate; }
.batch-step small { font-size: 10px; text-transform: uppercase; color: ${t.textSecondary}; }
.batch-step strong { font-size: 15px; }
.batch-step span { font-size: 10.5px; color: ${t.textSecondary}; }
.batch-step.is-closed { opacity: 0.52; }
.batch-step.is-closed strong { text-decoration: line-through; }
.batch-step.is-active { background: ${t.compBg}; border-color: transparent; }
.batch-step.is-active span { color: #22c55e; font-weight: 600; }
.batch-step.is-active::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.batch-cta { padding: 11px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'pricing-modular-builder':
      return `<!-- Monte Seu Pacote (Modular Add-on Builder) -->
<article class="modular-card" id="modularCard">
  <div class="mod-head"><strong>Monte Seu Pacote</strong><span id="modBadge">2+ extras = -15%</span></div>
  <div class="mod-list">
    <button type="button" class="mod-row is-active" data-price="29"><span>+ Suporte Prioritário</span><strong>R$ 29</strong></button>
    <button type="button" class="mod-row" data-price="39"><span>+ Templates Extras</span><strong>R$ 39</strong></button>
    <button type="button" class="mod-row" data-price="89"><span>+ Consultoria 1:1</span><strong>R$ 89</strong></button>
  </div>
  <div class="mod-total"><span>Total do pacote</span><strong id="modTotal">R$ 108/mês</strong></div>
  <button type="button" class="mod-cta">Confirmar pacote</button>
</article>

<style>
.modular-card { max-width: 340px; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; font-variant-numeric: tabular-nums; }
.mod-head, .mod-total { display: flex; justify-content: space-between; align-items: center; }
.mod-head span { font-size: 11px; color: ${t.textSecondary}; }
.mod-head span.combo { color: #22c55e; font-weight: 600; }
.mod-list { display: flex; flex-direction: column; gap: 7px; }
.mod-row { display: flex; justify-content: space-between; padding: 10px 12px; border-radius: 11px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textPrimary}; cursor: pointer; font-size: 12.5px; }
.mod-row.is-active { background: ${t.compBg}; border-color: ${t.borderStrong}; box-shadow: inset 0 1px 0 ${t.peak}; }
.mod-total { padding-top: 8px; border-top: 1px solid ${t.borderBase}; font-size: 13px; }
.mod-total strong { font-size: 20px; }
.mod-cta { padding: 11px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
</style>

<script>
const modRows = [...document.querySelectorAll('#modularCard .mod-row')];
function recalc() {
  const active = modRows.filter((r) => r.classList.contains('is-active'));
  const sum = 79 + active.reduce((s, r) => s + Number(r.dataset.price), 0);
  const combo = active.length >= 2;
  const total = combo ? Math.round(sum * 0.85) : sum;
  document.getElementById('modTotal').textContent = 'R$ ' + total + '/mês';
  const badge = document.getElementById('modBadge');
  badge.textContent = combo ? 'Combo -15%' : '2+ extras = -15%';
  badge.classList.toggle('combo', combo);
}
modRows.forEach((r) => r.addEventListener('click', () => { r.classList.toggle('is-active'); recalc(); }));
</script>`;

    case 'pricing-vs-allinone':
      return `<!-- Comparador Ferramentas Separadas vs. Tudo-em-Um -->
<section class="vs-allinone-grid">
  <div class="vs-sep">
    <small>Ferramentas avulsas</small>
    <ul>
      <li><span>UI System</span><span>R$ 95</span></li>
      <li><span>Hospedagem</span><span>R$ 79</span></li>
      <li><span>Analytics</span><span>R$ 65</span></li>
      <li><span>Auth &amp; API</span><span>R$ 89</span></li>
    </ul>
    <div class="vs-old"><span>Total</span><strong>R$ 328/mês</strong></div>
  </div>
  <div class="vs-uni">
    <div class="vs-head"><strong>Tudo-em-Um</strong><span>-76%</span></div>
    <div class="vs-price"><strong>R$ 79</strong><small>/mês</small></div>
    <p>Tudo unificado em uma única assinatura limpa.</p>
    <button type="button">Unificar agora</button>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.vs-allinone-grid { max-width: 460px; display: grid; grid-template-columns: 1fr 1.15fr; gap: 10px; color: ${t.textPrimary}; font-variant-numeric: tabular-nums; }
.vs-sep { padding: 14px; border-radius: 16px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
.vs-sep small { font-size: 11px; color: ${t.textSecondary}; font-weight: 600; }
.vs-sep ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: ${t.textSecondary}; }
.vs-sep li, .vs-old, .vs-head { display: flex; justify-content: space-between; align-items: center; }
.vs-old { padding-top: 8px; border-top: 1px solid ${t.borderBase}; font-size: 12px; }
.vs-old strong { text-decoration: line-through; color: ${t.textSecondary}; }
.vs-uni { position: relative; padding: 16px; border-radius: 16px; background: ${t.compBg}; isolation: isolate; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
.vs-uni::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.vs-head span { padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: #22c55e; background: rgba(34,197,94,0.14); }
.vs-price strong { font-size: 26px; margin-right: 4px; }
.vs-uni p { margin: 0; font-size: 11.5px; color: ${t.textSecondary}; }
.vs-uni button { padding: 10px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
@media (max-width: 480px) { .vs-allinone-grid { grid-template-columns: 1fr; } }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'pricing-scratch-coupon':
      return `<!-- Card com Cupom Revelável (Camada Acetinada Interativa) -->
<article class="scratch-card" id="scratchCard">
  <div class="sc-head"><strong>Acesso Studio</strong><span id="scTag">Passe ou toque abaixo</span></div>
  <div class="sc-price"><strong id="scPrice">R$ 120</strong><small>/mês</small></div>
  <button type="button" class="sc-box" id="scBox">
    <span class="sc-code">VIP25</span>
    <span class="sc-veil">Passe o cursor ou toque para revelar</span>
  </button>
  <button type="button" class="sc-cta" id="scCta">Garantir acesso</button>
</article>

<style>
.scratch-card { max-width: 320px; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; font-variant-numeric: tabular-nums; }
.sc-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
#scTag { padding: 3px 9px; border-radius: 999px; font-size: 11px; background: ${t.surface2}; color: ${t.textSecondary}; }
.sc-price strong { font-size: 28px; margin-right: 4px; }
.sc-box { position: relative; height: 42px; border-radius: 11px; border: 1px dashed ${t.borderStrong}; background: ${t.surface2}; display: grid; place-items: center; cursor: pointer; overflow: hidden; }
.sc-code { font-family: monospace; font-size: 14px; font-weight: 700; letter-spacing: 0.14em; color: ${t.textPrimary}; }
.sc-veil { position: absolute; inset: 0; display: grid; place-items: center; font-size: 11.5px; color: ${t.textPrimary}; background: ${t.isLight ? 'rgba(244,244,246,0.9)' : 'rgba(255,255,255,0.12)'}; backdrop-filter: blur(8px); transition: opacity 0.35s ease; }
.sc-box.is-revealed .sc-veil { opacity: 0; pointer-events: none; }
.sc-cta { padding: 11px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
</style>

<script>
const box = document.getElementById('scBox');
let revealed = false;
function reveal() {
  if (revealed) return;
  revealed = true;
  box.classList.add('is-revealed');
  document.getElementById('scTag').textContent = '-25% OFF';
  document.getElementById('scPrice').textContent = 'R$ 90';
  document.getElementById('scCta').textContent = 'Aplicar VIP25 (R$ 90)';
}
box?.addEventListener('pointerenter', reveal);
box?.addEventListener('click', () => {
  if (!revealed) { reveal(); return; }
  navigator.clipboard?.writeText('VIP25');
});
</script>`;

    case 'pricing-zero-risk':
      return `<!-- Card Garantia Blindada + Régua Risco Zero -->
<article class="zero-risk-card">
  <div class="zr-head">
    <span class="zr-title"><i class="zr-shield">✓</i><strong>Garantia Blindada</strong></span>
    <span class="zr-tag">7 dias Risco Zero</span>
  </div>
  <div class="zr-price"><strong>R$ 97</strong><small>acesso imediato</small></div>
  <div class="zr-ruler">
    <div><strong>Hoje</strong><span>Acesso imediato</span></div>
    <div><strong>Dia 6</strong><span>Lembrete antes</span></div>
    <div><strong>1 clique</strong><span>Reembolso total</span></div>
  </div>
  <button type="button" class="zr-cta">Testar sem risco agora</button>
</article>

<style>
.zero-risk-card { max-width: 350px; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; }
.zr-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
.zr-title { display: inline-flex; align-items: center; gap: 8px; }
.zr-shield { width: 26px; height: 26px; border-radius: 8px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: #22c55e; display: grid; place-items: center; font-style: normal; font-size: 12px; font-weight: 700; }
.zr-tag { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; background: ${t.textPrimary}; color: ${t.pageBg}; }
.zr-price strong { font-size: 28px; margin-right: 6px; font-variant-numeric: tabular-nums; }
.zr-price small { color: ${t.textSecondary}; font-size: 12px; }
.zr-ruler { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 10px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 11px; }
.zr-ruler span { display: block; color: ${t.textSecondary}; margin-top: 2px; }
.zr-cta { padding: 11px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
</style>`;

    case 'pricing-pix-vs-card':
      return `<!-- Seletor Pix à Vista vs. Parcelado (12x) -->
<article class="pix-card" id="pixCard">
  <div class="pix-switch">
    <button type="button" class="pix-opt active" data-mode="pix">Pix à vista <span>-12%</span></button>
    <button type="button" class="pix-opt" data-mode="card">Cartão 12x</button>
  </div>
  <div class="pix-price" id="pixPrice"><strong>R$ 261</strong><span>à vista no Pix</span></div>
  <small class="pix-note" id="pixNote">Liberação imediata · Economia de R$ 36</small>
  <button type="button" class="pix-cta" id="pixCta">Pagar com Pix</button>
</article>

<style>
.pix-card { max-width: 320px; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; font-variant-numeric: tabular-nums; }
.pix-switch { display: grid; grid-template-columns: 1fr 1fr; padding: 3px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.pix-opt { padding: 7px 10px; border-radius: 999px; border: none; background: transparent; color: ${t.textSecondary}; font-size: 12px; font-weight: 500; cursor: pointer; }
.pix-opt.active { background: ${t.textPrimary}; color: ${t.pageBg}; }
.pix-opt span { font-size: 10px; font-weight: 700; padding: 1px 5px; border-radius: 999px; background: rgba(34,197,94,0.2); color: #22c55e; }
.pix-price strong { font-size: 28px; margin-right: 6px; }
.pix-price span { font-size: 12px; color: ${t.textSecondary}; }
.pix-note { font-size: 11.5px; color: #22c55e; }
.pix-cta { padding: 11px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
</style>

<script>
document.querySelectorAll('#pixCard .pix-opt').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#pixCard .pix-opt').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const isPix = btn.dataset.mode === 'pix';
    document.getElementById('pixPrice').innerHTML = isPix ? '<strong>R$ 261</strong><span>à vista no Pix</span>' : '<strong>12x R$ 24,75</strong><span>sem juros</span>';
    document.getElementById('pixNote').textContent = isPix ? 'Liberação imediata · Economia de R$ 36' : 'Total de R$ 297,00 no cartão de crédito';
    document.getElementById('pixCta').textContent = isPix ? 'Pagar com Pix' : 'Parcelar em 12x';
  });
});
</script>`;

    case 'faq-reflexo-accordion':
      return `<!-- Acordeão Fosco com Reflexo na Borda Ativa (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="faq-reflexo-list" id="faqReflexo">
  <div class="faq-reflexo-item is-open">
    <button type="button" class="faq-trigger" aria-expanded="true">
      <span>Posso usar os componentes em projetos comerciais?</span>
      <span class="faq-plus">+</span>
    </button>
    <div class="faq-collapse"><div class="faq-inner"><p>Sim. A licença cobre projetos ilimitados para sua empresa ou clientes finais, sem royalties recorrentes.</p></div></div>
  </div>
  <div class="faq-reflexo-item">
    <button type="button" class="faq-trigger" aria-expanded="false">
      <span>Os estilos já suportam Escuro e Claro?</span>
      <span class="faq-plus">+</span>
    </button>
    <div class="faq-collapse"><div class="faq-inner"><p>Todos os tokens e bordas especulares se adaptam automaticamente via variáveis CSS e atributo data-theme.</p></div></div>
  </div>
  <div class="faq-reflexo-item">
    <button type="button" class="faq-trigger" aria-expanded="false">
      <span>Preciso instalar bibliotecas externas pesadas?</span>
      <span class="faq-plus">+</span>
    </button>
    <div class="faq-collapse"><div class="faq-inner"><p>Não. Cada snippet é autocontido em HTML, CSS puro e JavaScript vanilla leve.</p></div></div>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.faq-reflexo-list { max-width: 560px; display: flex; flex-direction: column; gap: 10px; color: ${t.textPrimary}; }
.faq-reflexo-item { position: relative; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; isolation: isolate; }
.faq-reflexo-item.is-open { border-color: transparent; }
.faq-reflexo-item.is-open::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${config.speed ?? '4.2s'} linear infinite;
}
.faq-trigger { width: 100%; padding: 14px 16px; border: none; background: transparent; color: inherit; font: 500 13.5px/1.4 inherit; text-align: left; display: flex; justify-content: space-between; align-items: center; gap: 12px; cursor: pointer; border-radius: inherit; }
.faq-trigger:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: -2px; }
.faq-plus { font-size: 18px; color: ${t.textSecondary}; transition: transform 0.25s ease; }
.is-open .faq-plus { transform: rotate(45deg); color: ${t.textPrimary}; }
.faq-collapse { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 0.3s cubic-bezier(0.22,1,0.36,1), opacity 0.24s ease; }
.is-open .faq-collapse { grid-template-rows: 1fr; opacity: 1; }
.faq-inner { overflow: hidden; min-height: 0; }
.faq-inner p { margin: 0; padding: 0 16px 14px; font-size: 12.5px; line-height: 1.55; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
document.querySelectorAll('#faqReflexo .faq-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const wasOpen = item.classList.contains('is-open');
    document.querySelectorAll('#faqReflexo .faq-reflexo-item').forEach((el) => {
      el.classList.remove('is-open');
      el.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) {
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});
</script>`;

    case 'faq-liquid-glass': {
      const blur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];
      return `<!-- FAQ Liquid Glass (Estilo Apple · ${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="faq-liquid-list" id="faqLiquid">
  <div class="faq-liquid-item is-open">
    <button type="button" class="faq-l-trigger" aria-expanded="true"><span>Como funciona o acabamento Liquid Glass?</span><i>+</i></button>
    <div class="faq-l-collapse"><div class="faq-l-inner"><p>Combinamos backdrop-filter com saturação calibrada, reflexo superior de 1.5px e transição elástica.</p></div></div>
  </div>
  <div class="faq-liquid-item">
    <button type="button" class="faq-l-trigger" aria-expanded="false"><span>Tem impacto de performance no celular?</span><i>+</i></button>
    <div class="faq-l-collapse"><div class="faq-l-inner"><p>Não. As transições usam apenas transform e opacity para manter 60fps suaves no mobile.</p></div></div>
  </div>
</section>

<style>
.faq-liquid-list { max-width: 560px; display: flex; flex-direction: column; gap: 10px; color: ${t.textPrimary}; }
.faq-liquid-item {
  border-radius: 18px;
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.92), rgba(255,255,255,0.68))' : 'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.08))'};
  backdrop-filter: blur(${blur}) saturate(190%); border: 1px solid ${t.isLight ? '#fff' : 'rgba(255,255,255,0.26)'};
  box-shadow: inset 0 1.5px 1px rgba(255,255,255,0.55), 0 10px 26px rgba(0,0,0,${t.isLight ? '0.08' : '0.3'});
  transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
}
.faq-liquid-item.is-open { transform: scale(1.015); }
.faq-l-trigger { width: 100%; padding: 14px 16px; border: none; background: transparent; color: inherit; font: 500 13.5px/1.4 inherit; display: flex; justify-content: space-between; align-items: center; cursor: pointer; border-radius: inherit; }
.faq-l-trigger:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: -2px; }
.faq-l-trigger i { font-style: normal; font-size: 18px; transition: transform 0.25s ease; }
.is-open .faq-l-trigger i { transform: rotate(45deg); }
.faq-l-collapse { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 0.32s cubic-bezier(0.22,1,0.36,1), opacity 0.24s ease; }
.is-open .faq-l-collapse { grid-template-rows: 1fr; opacity: 1; }
.faq-l-inner { overflow: hidden; min-height: 0; }
.faq-l-inner p { margin: 0; padding: 0 16px 14px; font-size: 12.5px; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('#faqLiquid .faq-l-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const open = item.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });
});
</script>`;
    }

    case 'faq-search-filter':
      return `<!-- FAQ com Busca Instantânea e Filtros -->
<section class="faq-search-card" id="faqSearchCard">
  <input type="search" id="faqQuery" placeholder="Buscar dúvida (ex.: Pix, React, 7 dias)..." aria-label="Filtrar dúvidas" />
  <div class="faq-cats" role="tablist">
    <button type="button" class="faq-cat active" data-cat="Todas">Todas</button>
    <button type="button" class="faq-cat" data-cat="Geral">Geral</button>
    <button type="button" class="faq-cat" data-cat="Pagamento">Pagamento</button>
    <button type="button" class="faq-cat" data-cat="Acesso">Acesso</button>
    <button type="button" class="faq-cat" data-cat="Garantia">Garantia</button>
  </div>
  <div class="faq-items" id="faqItems">
    <details data-cat="Geral" open><summary>Serve para React, Next.js e HTML puro?</summary><p>Sim. Os blocos usam padrões web nativos sem acoplamento.</p></details>
    <details data-cat="Pagamento"><summary>Quais formas de pagamento são aceitas?</summary><p>Pix à vista com desconto automático e cartão em até 12x.</p></details>
    <details data-cat="Acesso"><summary>Quando recebo acesso à biblioteca?</summary><p>A liberação é imediata após confirmar o pedido.</p></details>
    <details data-cat="Garantia"><summary>Como funciona a garantia de 7 dias?</summary><p>Reembolso integral em um clique direto no painel.</p></details>
  </div>
</section>

<style>
.faq-search-card { max-width: 560px; padding: 16px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; }
#faqQuery { padding: 9px 12px; border-radius: 10px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textPrimary}; font-size: 13px; outline: none; }
#faqQuery:focus-visible { border-color: ${t.textPrimary}; box-shadow: 0 0 0 2px ${t.borderStrong}; }
.faq-cats { display: flex; flex-wrap: wrap; gap: 6px; }
.faq-cat { padding: 5px 10px; border-radius: 8px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; font-size: 11.5px; cursor: pointer; }
.faq-cat:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 2px; }
.faq-cat.active { background: ${t.textPrimary}; color: ${t.pageBg}; border-color: ${t.textPrimary}; }
.faq-items { display: flex; flex-direction: column; gap: 6px; }
.faq-items details { padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.faq-items summary { cursor: pointer; font-size: 13px; font-weight: 500; }
.faq-items p { margin: 8px 0 0; font-size: 12px; color: ${t.textSecondary}; }
</style>

<script>
(() => {
  let activeCat = 'Todas';
  const input = document.getElementById('faqQuery');
  const items = [...document.querySelectorAll('#faqItems details')];
  const filter = () => {
    const q = (input?.value || '').trim().toLowerCase();
    items.forEach((el) => {
      const catOk = activeCat === 'Todas' || el.dataset.cat === activeCat;
      const textOk = !q || el.textContent.toLowerCase().includes(q);
      el.hidden = !(catOk && textOk);
    });
  };
  input?.addEventListener('input', filter);
  document.querySelectorAll('#faqSearchCard .faq-cat').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#faqSearchCard .faq-cat').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat || 'Todas';
      filter();
    });
  });
})();
</script>`;

    case 'faq-split-editorial':
      return `<!-- Layout Split Editorial (Índice + Resposta Fixa) -->
<section class="faq-split-grid" id="faqSplit">
  <div class="faq-split-nav" role="tablist">
    <button type="button" class="fs-tab active" data-tag="Licença & Uso" data-q="Quantos domínios posso publicar?" data-a="Publicações ilimitadas em landing pages, SaaS, dashboards e lojas sem limites de tráfego.">Licença &amp; Uso · Quantos domínios?</button>
    <button type="button" class="fs-tab" data-tag="Código & Stack" data-q="O código vem limpo e acessível?" data-a="Todos os controles incluem foco visível (focus-visible), ARIA, teclado e toque no celular.">Código &amp; Stack · É acessível?</button>
    <button type="button" class="fs-tab" data-tag="Suporte & Updates" data-q="Novos componentes entram sem custo extra?" data-a="Sim. Todas as expansões mensais ficam disponíveis automaticamente na sua conta.">Atualizações · Sem custo extra?</button>
  </div>
  <article class="faq-split-panel" role="tabpanel">
    <small id="fsTag">Licença &amp; Uso</small>
    <h4 id="fsQuestion">Quantos domínios posso publicar?</h4>
    <p id="fsAnswer">Publicações ilimitadas em landing pages, SaaS, dashboards e lojas sem limites de tráfego.</p>
  </article>
</section>

<style>
.faq-split-grid { max-width: 660px; display: grid; grid-template-columns: 1fr 1.25fr; gap: 12px; color: ${t.textPrimary}; }
.faq-split-nav { display: flex; flex-direction: column; gap: 6px; }
.fs-tab { padding: 11px 12px; border-radius: 12px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; text-align: left; font-size: 12.5px; cursor: pointer; }
.fs-tab:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 2px; }
.fs-tab.active { background: ${t.compBg}; border-color: ${t.textPrimary}; color: ${t.textPrimary}; font-weight: 500; }
.faq-split-panel { padding: 18px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 8px; }
.faq-split-panel small { font-size: 11px; color: ${t.textSecondary}; }
.faq-split-panel h4 { margin: 0; font-size: 15px; }
.faq-split-panel p { margin: 0; font-size: 13px; line-height: 1.55; color: ${t.textSecondary}; }
@media (max-width: 560px) { .faq-split-grid { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('#faqSplit .fs-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#faqSplit .fs-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('fsTag').textContent = btn.dataset.tag || '';
    document.getElementById('fsQuestion').textContent = btn.dataset.q || '';
    document.getElementById('fsAnswer').textContent = btn.dataset.a || '';
  });
});
</script>`;

    case 'faq-bento-objections': {
      const alpha = { subtle: '0.07', medium: '0.13', strong: '0.22' }[intensity];
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Grade Bento de Respostas Rápidas com Spotlight -->
<section class="faq-bento-grid" id="faqBento">
  <article class="fb-card fb-wide"><small>Prazo</small><strong>Acesso em segundos</strong><p>Liberação imediata após confirmar o pedido.</p></article>
  <article class="fb-card"><small>Suporte</small><strong>Resposta em até 2h</strong><p>Canal direto com o time técnico.</p></article>
  <article class="fb-card"><small>Reembolso</small><strong>7 dias sem risco</strong><p>Devolução integral sem burocracia.</p></article>
  <article class="fb-card fb-wide"><small>Atualizações</small><strong>Novos blocos toda semana</strong><p>Expansões contínuas inclusas no seu plano.</p></article>
</section>

<style>
.faq-bento-grid { max-width: 620px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; color: ${t.textPrimary}; }
.fb-card { --fx: 50%; --fy: 50%; position: relative; padding: 14px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 4px; overflow: hidden; }
.fb-wide { grid-column: span 2; }
.fb-card::before { content: ""; position: absolute; inset: 0; background: radial-gradient(130px circle at var(--fx) var(--fy), rgba(${rgb}, ${alpha}), transparent 70%); opacity: 0; transition: opacity 0.25s ease; pointer-events: none; }
.fb-card:hover::before { opacity: 1; }
.fb-card small { font-size: 10.5px; color: ${t.textSecondary}; }
.fb-card strong { font-size: 13px; }
.fb-card p { margin: 0; font-size: 11.5px; color: ${t.textSecondary}; }
@media (max-width: 520px) { .faq-bento-grid { grid-template-columns: 1fr; } .fb-wide { grid-column: span 1; } }
</style>

<script>
document.querySelectorAll('#faqBento .fb-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--fx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--fy', (e.clientY - r.top) + 'px');
  });
});
</script>`;
    }

    case 'faq-support-banner':
      return `<!-- Banner Compacto "Ainda tem dúvidas?" -->
<aside class="faq-support-banner">
  <div class="fsb-left">
    <div class="fsb-avatars" aria-hidden="true"><span>MC</span><span>LR</span><span>TP</span></div>
    <div>
      <strong>Ainda tem dúvidas?</strong>
      <small><i class="fsb-dot"></i>Atendimento online agora</small>
    </div>
  </div>
  <button type="button" class="fsb-cta">Falar com especialista</button>
</aside>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.faq-support-banner { max-width: 560px; padding: 14px 16px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.fsb-left { display: flex; align-items: center; gap: 12px; }
.fsb-avatars { display: flex; }
.fsb-avatars span { width: 28px; height: 28px; border-radius: 50%; background: ${t.surface2}; border: 1.5px solid ${t.compBg}; box-shadow: 0 0 0 1px ${t.borderStrong}; display: grid; place-items: center; font-size: 10px; font-weight: 700; margin-left: -8px; }
.fsb-avatars span:first-child { margin-left: 0; }
.fsb-left strong { display: block; font-size: 13.5px; }
.fsb-left small { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: ${t.textSecondary}; }
.fsb-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 4px rgba(34,197,94,0.2); }
.fsb-cta { position: relative; padding: 9px 16px; border-radius: 999px; border: none; background: ${t.surface2}; color: ${t.textPrimary}; font-size: 12px; font-weight: 600; cursor: pointer; isolation: isolate; }
.fsb-cta:active { transform: scale(0.97); }
.fsb-cta:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: 3px; }
.fsb-cta::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${config.speed ?? '3.8s'} linear infinite;
}
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'bonus-stack-card': {
      const peak = { subtle: '0.45', medium: '0.85', strong: '1' }[intensity];
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Card de Bônus Empilhado com Reflexo (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<article class="bonus-stack-card">
  <div class="bs-top">
    <span>Bônus #01 · Grátis hoje</span>
    <span><s>De R$ 147</s> <strong>R$ 0,00 incluso</strong></span>
  </div>
  <div class="bs-body">
    <div class="bs-thumb" aria-hidden="true"><span></span><span></span></div>
    <div>
      <h4>Kit de Componentes Figma + Tokens</h4>
      <p>Arquivo estruturado com variáveis de tema escuro e claro pronto para prototipação.</p>
    </div>
  </div>
  <div class="bs-foot"><span>Incluído automaticamente</span><span>✓</span></div>
</article>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.bonus-stack-card { position: relative; max-width: 440px; padding: 16px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; isolation: isolate; }
.bonus-stack-card::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, rgba(${rgb},${peak}) 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${config.speed ?? '4s'} linear infinite;
}
.bs-top { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 11.5px; color: ${t.textSecondary}; }
.bs-top strong { color: ${t.textPrimary}; }
.bs-body { display: flex; align-items: center; gap: 12px; }
.bs-thumb { width: 56px; height: 52px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; padding: 8px; display: flex; flex-direction: column; gap: 6px; flex-shrink: 0; }
.bs-thumb span { height: 4px; border-radius: 99px; background: ${t.textSecondary}; opacity: 0.6; }
.bs-thumb span:first-child { width: 65%; }
.bs-body h4 { margin: 0 0 4px; font-size: 13.5px; }
.bs-body p { margin: 0; font-size: 12px; color: ${t.textSecondary}; }
.bs-foot { padding: 9px 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; justify-content: space-between; font-size: 12px; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;
    }

    case 'bonus-liquid-gift': {
      const blur = { subtle: '12px', medium: '18px', strong: '24px' }[intensity];
      return `<!-- Caixa de Brinde Interativa (Liquid Glass Gift Box) -->
<section class="bonus-glass-box" id="giftBox">
  <button type="button" class="gift-trigger" id="giftTrigger" aria-expanded="false">
    <span class="gift-ico">🎁</span>
    <span><strong>Abrir caixa de brinde</strong><small>Toque para revelar sua recompensa</small></span>
    <span class="gift-sign">+</span>
  </button>
  <div class="gift-drawer"><div class="gift-inner">
    <div class="gift-reward">
      <div><small>Exclusivo · Valor R$ 197</small><strong>Pack 40+ Blocos de Conversão</strong></div>
      <button type="button" class="gift-claim" id="giftClaim">Resgatar agora</button>
    </div>
  </div></div>
</section>

<style>
.bonus-glass-box { max-width: 440px; border-radius: 20px; background: ${t.isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.12)'}; backdrop-filter: blur(${blur}) saturate(190%); border: 1px solid ${t.isLight ? '#fff' : 'rgba(255,255,255,0.24)'}; color: ${t.textPrimary}; overflow: hidden; }
.gift-trigger { width: 100%; padding: 14px 16px; border: none; background: transparent; color: inherit; display: flex; align-items: center; gap: 12px; text-align: left; cursor: pointer; }
.gift-trigger:focus-visible { outline: 2px solid ${t.textPrimary}; outline-offset: -3px; }
.gift-trigger strong { display: block; font-size: 13.5px; }
.gift-trigger small { font-size: 11.5px; color: ${t.textSecondary}; }
.gift-sign { margin-left: auto; font-size: 18px; }
.gift-drawer { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 0.36s cubic-bezier(0.34,1.56,0.64,1), opacity 0.24s ease; }
.is-open .gift-drawer { grid-template-rows: 1fr; opacity: 1; }
.gift-inner { overflow: hidden; min-height: 0; }
.gift-reward { margin: 0 14px 14px; padding: 12px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.gift-reward small { display: block; font-size: 10.5px; color: ${t.textSecondary}; }
.gift-claim { padding: 8px 13px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 11.5px; font-weight: 600; cursor: pointer; }
</style>

<script>
const box = document.getElementById('giftBox');
const trig = document.getElementById('giftTrigger');
trig?.addEventListener('click', () => {
  const open = box.classList.toggle('is-open');
  trig.setAttribute('aria-expanded', String(open));
  trig.querySelector('.gift-sign').textContent = open ? '−' : '+';
});
document.getElementById('giftClaim')?.addEventListener('click', function () { this.textContent = 'Resgatado ✓'; });
</script>`;
    }

    case 'bonus-milestone-tier':
      return `<!-- Desbloqueio Progressivo por Nível -->
<section class="milestone-card" id="milestoneCard">
  <div class="ms-tabs">
    <button type="button" class="ms-tab" data-tier="0">Plano Mensal · 1 Brinde</button>
    <button type="button" class="ms-tab active" data-tier="1">Plano Anual · 3 Brindes + VIP</button>
  </div>
  <div class="ms-grid">
    <div class="ms-item is-lit" data-min="0"><span>✓</span><strong>Checklist de UI</strong><small>PDF · Grátis</small></div>
    <div class="ms-item is-lit" data-min="1"><span>✓</span><strong>Templates Notion</strong><small>Workspace</small></div>
    <div class="ms-item is-lit" data-min="1"><span>✓</span><strong>Acesso VIP</strong><small>Comunidade</small></div>
  </div>
</section>

<style>
.milestone-card { max-width: 460px; padding: 14px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 12px; }
.ms-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 3px; border-radius: 10px; background: ${t.surface2}; }
.ms-tab { padding: 7px 8px; border: none; border-radius: 8px; background: transparent; color: ${t.textSecondary}; font-size: 11px; cursor: pointer; }
.ms-tab.active { background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; }
.ms-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.ms-item { padding: 10px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 2px; opacity: 0.45; transition: all 0.25s ease; }
.ms-item.is-lit { opacity: 1; background: ${t.compBg}; border-color: ${t.textPrimary}; }
.ms-item strong { font-size: 11.5px; }
.ms-item small { font-size: 10.5px; color: ${t.textSecondary}; }
@media (max-width: 480px) { .ms-tabs, .ms-grid { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('#milestoneCard .ms-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tier = Number(btn.dataset.tier || 0);
    document.querySelectorAll('#milestoneCard .ms-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('#milestoneCard .ms-item').forEach((card) => {
      const unlocked = tier >= Number(card.dataset.min || 0);
      card.classList.toggle('is-lit', unlocked);
      card.querySelector('span').textContent = unlocked ? '✓' : '•';
    });
  });
});
</script>`;

    case 'bonus-lead-magnet':
      return `<!-- Vitrine de Lead Magnet com Captura Rápida -->
<section class="lead-card">
  <div class="lead-meta"><span>Acesso Gratuito · Guia + Template</span><span>Notion + PDF</span></div>
  <h4>Guia de Micro-Interações de Alta Conversão</h4>
  <ul>
    <li>Checklist de 18 pontos para checkout sem atrito</li>
    <li>Regras prontas de contraste Escuro &amp; Claro</li>
    <li>Modelos editáveis com exemplos reais</li>
  </ul>
  <form class="lead-form" id="leadForm">
    <input type="email" required placeholder="seu@email.com" aria-label="Seu e-mail" />
    <button type="submit">Receber grátis</button>
  </form>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.lead-card { max-width: 440px; padding: 16px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; }
.lead-meta { display: flex; justify-content: space-between; font-size: 11px; color: ${t.textSecondary}; }
.lead-card h4 { margin: 0; font-size: 15px; }
.lead-card ul { margin: 0; padding-left: 16px; font-size: 12px; color: ${t.textSecondary}; display: flex; flex-direction: column; gap: 4px; }
.lead-form { position: relative; display: flex; gap: 6px; padding: 4px 4px 4px 12px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; isolation: isolate; }
.lead-form:focus-within { border-color: transparent; }
.lead-form:focus-within::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${config.speed ?? '3.4s'} linear infinite;
}
.lead-form input { flex: 1; min-width: 0; border: none; background: transparent; color: ${t.textPrimary}; font-size: 12.5px; outline: none; }
.lead-form button { padding: 8px 14px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 11.5px; font-weight: 600; cursor: pointer; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
document.getElementById('leadForm')?.addEventListener('submit', function (e) {
  e.preventDefault();
  const btn = this.querySelector('button');
  if (btn) btn.textContent = 'Enviado ✓';
});
</script>`;

    case 'bonus-scratch-card':
      return `<!-- Raspadinha Acetinada Digital (HiDPI Canvas + Touch + Auto-Reveal · ${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<div class="scratch-box-wrap">
  <div class="scratch-header-row">
    <div class="scratch-title-meta">
      <span>Raspadinha Acetinada</span>
      <span class="scratch-progress-pill" id="scratchProgressLabel">0% raspado</span>
    </div>
    <button type="button" class="scratch-reset-btn" id="resetScratchBtn">Resetar camada</button>
  </div>

  <section class="scratch-stage" id="scratchStage" aria-label="Cartão raspadinha interativo">
    <div class="scratch-prize">
      <span class="scratch-prize-tag">Prêmio desbloqueado</span>
      <strong>+30 dias grátis · Pack VIP</strong>
      <button type="button" class="scratch-coupon-btn" id="copyCouponBtn" title="Copiar cupom">
        <span>Cupom: VIP30</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
      </button>
    </div>

    <canvas id="scratchCanvas" width="720" height="304"></canvas>
  </section>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }

.scratch-box-wrap {
  max-width: 440px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-family: inherit;
  color: ${t.textPrimary};
}
.scratch-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.scratch-title-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 500;
  color: ${t.textSecondary};
}
.scratch-progress-pill {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 11px;
  padding: 3px 9px;
  border-radius: 999px;
  background: ${t.surface2};
  border: 1px solid ${t.borderBase};
  color: ${t.textPrimary};
  transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}
.scratch-progress-pill.done {
  background: rgba(34, 197, 94, 0.16);
  border-color: rgba(34, 197, 94, 0.38);
  color: #22c55e;
}
.scratch-reset-btn {
  font-family: inherit;
  font-size: 11.5px;
  color: ${t.textSecondary};
  background: ${t.surface2};
  border: 1px solid ${t.borderBase};
  border-radius: 8px;
  padding: 5px 10px;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease;
}
.scratch-reset-btn:hover { color: ${t.textPrimary}; border-color: ${t.borderStrong}; }

.scratch-stage {
  position: relative;
  width: 100%;
  height: 152px;
  border-radius: 16px;
  overflow: hidden;
  background: ${t.isLight ? 'radial-gradient(circle at 50% 0%, #ffffff, #f0f0f5 78%)' : 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.12), #141417 75%)'};
  border: 1px solid ${t.borderStrong};
  color: ${t.textPrimary};
  isolation: isolate;
  transition: box-shadow 0.35s ease, border-color 0.35s ease;
}
.scratch-stage.is-revealed {
  border-color: transparent;
  box-shadow: 0 14px 32px -12px rgba(0, 0, 0, ${t.isLight ? '0.18' : '0.8'});
}
.scratch-stage.is-revealed::before {
  content: "";
  position: absolute;
  inset: -1.5px;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--angulo-reflexo),
    ${t.borderBase} 0%,
    ${t.borderBase} 74%,
    ${t.peak} 88%,
    ${t.borderBase} 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: girar-reflexo ${speed} linear infinite;
}

.scratch-prize {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  padding: 14px;
}
.scratch-prize-tag {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #22c55e;
  background: rgba(34, 197, 94, 0.14);
  border: 1px solid rgba(34, 197, 94, 0.3);
  padding: 2px 9px;
  border-radius: 999px;
}
.scratch-prize strong { font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
.scratch-coupon-btn {
  margin-top: 2px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 11.5px;
  font-weight: 500;
  color: ${t.textPrimary};
  background: ${t.surface2};
  border: 1px dashed ${t.borderStrong};
  border-radius: 8px;
  padding: 5px 11px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.15s ease;
}
.scratch-coupon-btn:hover { transform: translateY(-1px); }

#scratchCanvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
  touch-action: none;
  transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}
#scratchCanvas:active { cursor: grabbing; }
</style>

<script>
(() => {
  const canvas = document.getElementById('scratchCanvas');
  const stage = document.getElementById('scratchStage');
  const progressLabel = document.getElementById('scratchProgressLabel');
  const resetBtn = document.getElementById('resetScratchBtn');
  const copyCouponBtn = document.getElementById('copyCouponBtn');
  const ctx = canvas?.getContext('2d', { willReadFrequently: true });
  if (!canvas || !ctx) return;

  let isRevealed = false;
  let strokeCounter = 0;

  function initScratchLayer() {
    isRevealed = false;
    strokeCounter = 0;
    canvas.style.opacity = '1';
    canvas.style.pointerEvents = 'auto';
    stage?.classList.remove('is-revealed');
    if (progressLabel) {
      progressLabel.textContent = '0% raspado';
      progressLabel.classList.remove('done');
    }

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '${t.isLight ? '#e2e2e8' : '#1f1f25'}');
    grad.addColorStop(0.28, '${t.isLight ? '#ededf2' : '#2d2d36'}');
    grad.addColorStop(0.5, '${t.isLight ? '#f6f6fa' : '#3b3b46'}');
    grad.addColorStop(0.72, '${t.isLight ? '#e6e6ec' : '#2a2a32'}');
    grad.addColorStop(1, '${t.isLight ? '#dcdce4' : '#1c1c21'}');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '${t.isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.04)'}';
    ctx.lineWidth = 1;
    for (let i = -canvas.height; i < canvas.width + canvas.height; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - canvas.height * 0.45, canvas.height);
      ctx.stroke();
    }

    ctx.strokeStyle = '${t.isLight ? 'rgba(24, 24, 27, 0.14)' : 'rgba(255, 255, 255, 0.14)'}';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    ctx.fillStyle = '${t.textPrimary}';
    ctx.font = '600 24px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Raspe aqui para revelar seu bônus', canvas.width / 2, canvas.height / 2 - 14);

    ctx.fillStyle = '${t.textSecondary}';
    ctx.font = '500 17px Inter, sans-serif';
    ctx.fillText('Deslize com o mouse ou o dedo', canvas.width / 2, canvas.height / 2 + 20);
  }

  function evaluateProgress() {
    if (isRevealed) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    let sampled = 0;
    for (let i = 3; i < pixels.length; i += 32) {
      sampled++;
      if (pixels[i] < 128) transparent++;
    }
    const percent = Math.min(100, Math.round((transparent / sampled) * 100));
    if (progressLabel) progressLabel.textContent = percent + '% raspado';

    if (percent >= 50) {
      isRevealed = true;
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';
      stage?.classList.add('is-revealed');
      if (progressLabel) {
        progressLabel.textContent = '100% · Revelado!';
        progressLabel.classList.add('done');
      }
    }
  }

  let isDrawing = false;
  let lastPoint = null;

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function scratchTo(point) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 54;
    ctx.beginPath();
    if (lastPoint) {
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    } else {
      ctx.arc(point.x, point.y, 27, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPoint = point;
    strokeCounter++;
    if (strokeCounter % 6 === 0) evaluateProgress();
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDrawing = true;
    lastPoint = null;
    canvas.setPointerCapture(e.pointerId);
    scratchTo(getCanvasCoords(e));
  });
  canvas.addEventListener('pointermove', (e) => {
    if (isDrawing) scratchTo(getCanvasCoords(e));
  });
  ['pointerup', 'pointercancel'].forEach((evt) => {
    canvas.addEventListener(evt, () => {
      if (!isDrawing) return;
      isDrawing = false;
      lastPoint = null;
      evaluateProgress();
    });
  });

  resetBtn?.addEventListener('click', initScratchLayer);
  copyCouponBtn?.addEventListener('click', function () {
    const code = (this.querySelector('span')?.textContent || 'VIP30').replace(/^Cupom:\\s*/i, '');
    navigator.clipboard?.writeText(code);
    const label = this.querySelector('span');
    if (label) {
      const prev = label.textContent;
      label.textContent = 'Cupom ' + code + ' copiado!';
      setTimeout(() => { label.textContent = prev; }, 1800);
    }
  });

  initScratchLayer();
})();
</script>`;

    case 'bonus-bento-grid': {
      const peak = { subtle: '0.45', medium: '0.85', strong: '1' }[intensity];
      const rgb = t.isLight ? '24,24,27' : '255,255,255';
      return `<!-- Grade Bento de Pacote de Bônus -->
<section class="bonus-bento">
  <article class="bb-hero">
    <small>Bônus Principal · R$ 297</small>
    <strong>Biblioteca Master + Kits Editáveis</strong>
    <p>Acesso vitalício aos modelos prontos para landing pages e SaaS.</p>
  </article>
  <article class="bb-sub"><small>Bônus 02 · R$ 120</small><strong>Checklist de Velocidade</strong></article>
  <article class="bb-sub"><small>Bônus 03 · R$ 80</small><strong>Grupo de Atualizações</strong></article>
  <footer class="bb-foot"><span>Economia combinada</span><strong>R$ 497 inclusos grátis</strong></footer>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.bonus-bento { max-width: 460px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; color: ${t.textPrimary}; }
.bb-hero, .bb-sub { position: relative; padding: 14px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 4px; }
.bb-hero { grid-column: span 2; border-color: transparent; isolation: isolate; }
.bb-hero::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 72%, rgba(${rgb},${peak}) 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo 4.2s linear infinite;
}
.bb-foot { grid-column: span 2; padding: 10px 13px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; justify-content: space-between; font-size: 12px; }
.bb-hero small, .bb-sub small, .bb-hero p { margin: 0; font-size: 11px; color: ${t.textSecondary}; }
@media (max-width: 440px) { .bonus-bento { grid-template-columns: 1fr; } .bb-hero, .bb-foot { grid-column: span 1; } }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;
    }

    case 'bonus-mystery-cards':
      return `<!-- Seletor de Carta Misteriosa (3D Flip) -->
<section class="mystery-row" id="mysteryRow">
  <button type="button" class="m-card" data-reward="+15 Templates"><span class="m-in"><span class="m-f">✦<small>Carta 01</small></span><span class="m-b"><strong>+15 Templates</strong></span></span></button>
  <button type="button" class="m-card" data-reward="Consultoria 30m"><span class="m-in"><span class="m-f">✦<small>Carta 02</small></span><span class="m-b"><strong>Consultoria 30m</strong></span></span></button>
  <button type="button" class="m-card" data-reward="Acesso Vitalício"><span class="m-in"><span class="m-f">✦<small>Carta 03</small></span><span class="m-b"><strong>Acesso Vitalício</strong></span></span></button>
</section>

<style>
.mystery-row { max-width: 440px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; perspective: 900px; }
.m-card { height: 112px; border: none; background: transparent; padding: 0; cursor: pointer; }
.m-in { display: block; width: 100%; height: 100%; position: relative; transform-style: preserve-3d; transition: transform 0.6s cubic-bezier(0.34,1.56,0.64,1); }
.m-card.is-flipped .m-in { transform: rotateY(180deg); }
.m-f, .m-b { position: absolute; inset: 0; border-radius: 14px; backface-visibility: hidden; display: grid; place-content: center; text-align: center; gap: 4px; }
.m-f { background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; }
.m-f small { font-size: 11px; color: ${t.textSecondary}; }
.m-b { transform: rotateY(180deg); background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 12px; padding: 8px; }
</style>

<script>
document.querySelectorAll('#mysteryRow .m-card').forEach((card) => {
  card.addEventListener('click', () => card.classList.toggle('is-flipped'));
});
</script>`;

    case 'bonus-cart-threshold': {
      const blur = { subtle: '12px', medium: '18px', strong: '24px' }[intensity];
      return `<!-- Barra de Meta para Brinde no Pedido (Liquid Glass) -->
<section class="cart-gift-bar" id="cartGiftBar">
  <div class="cg-top"><span id="cgText">Faltam R$ 20 para liberar um brinde extra</span><strong id="cgPct">78%</strong></div>
  <div class="cg-track"><div class="cg-fill" id="cgFill"></div></div>
  <div class="cg-bot"><small>Brinde: Pack de Ícones Lineares</small><button type="button" id="cgToggle">Simular +R$ 20</button></div>
</section>

<style>
.cart-gift-bar { max-width: 440px; padding: 14px 16px; border-radius: 18px; background: ${t.isLight ? 'rgba(255,255,255,0.86)' : 'rgba(255,255,255,0.12)'}; backdrop-filter: blur(${blur}); border: 1px solid ${t.isLight ? '#fff' : 'rgba(255,255,255,0.24)'}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; }
.cg-top, .cg-bot { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
.cg-track { height: 6px; border-radius: 99px; background: ${t.surface2}; overflow: hidden; }
.cg-fill { width: 100%; height: 100%; background: ${t.textPrimary}; transform: scaleX(0.78); transform-origin: left; transition: transform 0.4s ease; }
.cart-gift-bar.is-ok .cg-fill { transform: scaleX(1); }
#cgToggle { padding: 6px 11px; border-radius: 999px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font-size: 11px; cursor: pointer; }
</style>

<script>
document.getElementById('cgToggle')?.addEventListener('click', function () {
  const bar = document.getElementById('cartGiftBar');
  const ok = bar.classList.toggle('is-ok');
  document.getElementById('cgText').textContent = ok ? 'Brinde liberado automaticamente!' : 'Faltam R$ 20 para liberar um brinde extra';
  document.getElementById('cgPct').textContent = ok ? '100%' : '78%';
  this.textContent = ok ? 'Voltar etapa' : 'Simular +R$ 20';
});
</script>`;
    }

    case 'bonus-vip-pass':
      return `<!-- Passe VIP de Resgate (Apple Wallet Tilt) -->
<article class="vip-pass" id="vipPass">
  <div class="vp-head"><strong>Passe VIP · Edição Exclusiva</strong><span>Válido hoje</span></div>
  <p>Acesso antecipado + bônus duplo aplicado no resumo do pedido.</p>
  <div class="vp-foot"><code>VIP-GIFT-25</code><button type="button" id="vpCopy">Copiar código</button></div>
</article>

<style>
.vip-pass { --rx: 0deg; --ry: 0deg; max-width: 380px; padding: 16px; border-radius: 20px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; transform: perspective(750px) rotateX(var(--rx)) rotateY(var(--ry)); transition: transform 0.18s ease; touch-action: none; }
.vp-head, .vp-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
.vip-pass p { margin: 0; font-size: 12px; color: ${t.textSecondary}; }
.vp-foot { padding-top: 10px; border-top: 1px dashed ${t.borderStrong}; }
.vp-foot code { padding: 5px 10px; border-radius: 8px; background: ${t.surface2}; font-weight: 600; }
.vp-foot button { padding: 7px 13px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 11.5px; font-weight: 600; cursor: pointer; }
</style>

<script>
const pass = document.getElementById('vipPass');
pass?.addEventListener('pointermove', (e) => {
  const r = pass.getBoundingClientRect();
  pass.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -12).toFixed(2) + 'deg');
  pass.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + 'deg');
});
pass?.addEventListener('pointerleave', () => { pass.style.setProperty('--rx', '0deg'); pass.style.setProperty('--ry', '0deg'); });
document.getElementById('vpCopy')?.addEventListener('click', function () {
  navigator.clipboard?.writeText('VIP-GIFT-25');
  this.textContent = 'Copiado ✓';
});
</script>`;

    case 'bonus-kinetic-rail':
      return `<!-- Trilho Horizontal de Brindes Inclusos -->
<section class="bonus-rail-wrap">
  <div class="br-head"><span>04 brindes inclusos</span><div><button type="button" id="brPrev">‹</button><button type="button" id="brNext">›</button></div></div>
  <div class="br-track" id="brTrack">
    <div class="br-card active"><span>01 · PDF</span><strong>Guia de Conversão</strong><small>Valor: R$ 97</small></div>
    <div class="br-card"><span>02 · Notion</span><strong>Sistema de Lançamento</strong><small>Valor: R$ 147</small></div>
    <div class="br-card"><span>03 · Vídeo</span><strong>Workshop Prático 45m</strong><small>Valor: R$ 197</small></div>
    <div class="br-card"><span>04 · Acesso</span><strong>Clube de Templates</strong><small>Valor: R$ 240</small></div>
  </div>
</section>

<style>
.bonus-rail-wrap { max-width: 480px; display: flex; flex-direction: column; gap: 8px; color: ${t.textPrimary}; }
.br-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: ${t.textSecondary}; }
.br-head button { width: 28px; height: 28px; margin-left: 4px; border-radius: 8px; border: 1px solid ${t.borderBase}; background: ${t.compBg}; color: ${t.textPrimary}; cursor: pointer; }
.br-track { display: flex; gap: 10px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.br-card { flex: 0 0 180px; scroll-snap-align: start; padding: 13px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 5px; }
.br-card.active { border-color: ${t.textPrimary}; }
.br-card span, .br-card small { font-size: 11px; color: ${t.textSecondary}; }
</style>

<script>
const track = document.getElementById('brTrack');
document.getElementById('brPrev')?.addEventListener('click', () => track?.scrollBy({ left: -190, behavior: 'smooth' }));
document.getElementById('brNext')?.addEventListener('click', () => track?.scrollBy({ left: 190, behavior: 'smooth' }));
</script>`;

    case 'testi-reels-proof':
      return `<!-- Carrossel de Vídeos Verticais 9:16 (Reels Proof) -->
<section class="tm-reels-rail" aria-label="Depoimentos em vídeo">
  <article class="tm-reel is-active" data-duration="18">
    <div class="tm-reel-media"></div>
    <div class="tm-reel-top">
      <button type="button" class="tm-glass-btn tm-play-btn" aria-label="Reproduzir ou pausar">❚❚</button>
      <button type="button" class="tm-glass-btn tm-mute-btn" aria-label="Ativar ou silenciar áudio">Mudo</button>
    </div>
    <div class="tm-reel-foot">
      <strong>Mateus Costa</strong>
      <span>Product Lead · Vértice</span>
      <div class="tm-progress"><i style="width: 35%"></i></div>
    </div>
  </article>
  <article class="tm-reel" data-duration="22">
    <div class="tm-reel-media alt-2"></div>
    <div class="tm-reel-top">
      <button type="button" class="tm-glass-btn tm-play-btn" aria-label="Reproduzir vídeo">▶</button>
    </div>
    <div class="tm-reel-foot">
      <strong>Camila Duarte</strong>
      <span>CEO · PayFlux</span>
      <div class="tm-progress"><i style="width: 0%"></i></div>
    </div>
  </article>
  <article class="tm-reel" data-duration="15">
    <div class="tm-reel-media alt-3"></div>
    <div class="tm-reel-top">
      <button type="button" class="tm-glass-btn tm-play-btn" aria-label="Reproduzir vídeo">▶</button>
    </div>
    <div class="tm-reel-foot">
      <strong>Rafael Moraes</strong>
      <span>Creative Dir. · Koda</span>
      <div class="tm-progress"><i style="width: 0%"></i></div>
    </div>
  </article>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.tm-reels-rail { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; max-width: 560px; }
@media (max-width: 560px) { .tm-reels-rail { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; } .tm-reel { flex: 0 0 165px; scroll-snap-align: start; } }
.tm-reel { position: relative; aspect-ratio: 9 / 16; border-radius: 16px; overflow: hidden; background: ${t.compBg}; border: 1px solid ${t.borderBase}; isolation: isolate; cursor: pointer; }
.tm-reel.is-active::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; z-index: 3; }
.tm-reel-media { position: absolute; inset: 0; background: linear-gradient(160deg, #27272a 0%, #09090b 100%); }
.tm-reel-media.alt-2 { background: linear-gradient(160deg, #3f3f46 0%, #18181b 100%); }
.tm-reel-media.alt-3 { background: linear-gradient(160deg, #1e293b 0%, #09090b 100%); }
.tm-reel-top { position: relative; z-index: 2; display: flex; justify-content: space-between; padding: 9px; }
.tm-glass-btn { padding: 4px 9px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.28); background: rgba(15,15,18,0.55); backdrop-filter: blur(12px); color: #fff; font-size: 11px; cursor: pointer; }
.tm-reel-foot { position: absolute; inset: auto 0 0; z-index: 2; padding: 10px; background: linear-gradient(180deg, transparent, rgba(0,0,0,0.85)); color: #fff; display: flex; flex-direction: column; gap: 2px; }
.tm-reel-foot strong { font-size: 12px; }
.tm-reel-foot span { font-size: 10.5px; opacity: 0.78; }
.tm-progress { margin-top: 6px; height: 2px; background: rgba(255,255,255,0.28); border-radius: 999px; overflow: hidden; }
.tm-progress i { display: block; height: 100%; background: #fff; transition: width 0.3s linear; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
document.querySelectorAll('.tm-reel').forEach((card) => {
  card.querySelector('.tm-play-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.querySelectorAll('.tm-reel').forEach((el) => el.classList.remove('is-active'));
    card.classList.add('is-active');
  });
  card.querySelector('.tm-mute-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    btn.textContent = btn.textContent === 'Mudo' ? 'Som' : 'Mudo';
  });
});
</script>`;

    case 'testi-dual-proof':
      return `<!-- Card Híbrido Vídeo + Print de Resultado (Dual Proof) -->
<section class="tm-dual-card">
  <div class="tm-dual-v">
    <button type="button" class="tm-glass-btn" id="dpPlay">▶ Vídeo</button>
    <div><strong>Camila Duarte</strong><span>PayFlux · 0:18</span></div>
  </div>
  <button type="button" class="tm-dual-r" id="dpZoom">
    <span class="tm-glass-btn">Ampliar print</span>
    <div><strong>+148% aprovação</strong><span>Painel auditado em 30 dias</span></div>
  </button>
</section>

<style>
.tm-dual-card { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; max-width: 520px; padding: 10px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; }
@media (max-width: 480px) { .tm-dual-card { grid-template-columns: 1fr; } }
.tm-dual-v, .tm-dual-r { min-height: 180px; padding: 12px; border-radius: 12px; background: linear-gradient(160deg, #27272a, #09090b); color: #fff; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; }
.tm-dual-r { cursor: zoom-in; background: linear-gradient(160deg, #111827, #09090b); }
.tm-dual-v strong, .tm-dual-r strong { display: block; font-size: 13px; }
.tm-dual-v span, .tm-dual-r span { font-size: 11px; opacity: 0.78; }
.tm-glass-btn { padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.25); background: rgba(15,15,18,0.6); color: #fff; font-size: 11px; cursor: pointer; }
</style>`;

    case 'testi-bw-portrait':
      return `<!-- Card Editorial com Retrato P&B Dinâmico -->
<article class="tm-bw-card" tabindex="0">
  <div class="tm-bw-avatar" aria-hidden="true">RM</div>
  <div class="tm-bw-body">
    <blockquote>“Silêncio visual e alto contraste fizeram nossa página parecer um editorial impresso de alta precisão.”</blockquote>
    <strong>Rafael Moraes · Diretor Criativo na Koda</strong>
  </div>
</article>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.tm-bw-card { position: relative; max-width: 480px; display: grid; grid-template-columns: 96px 1fr; gap: 14px; padding: 14px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; isolation: isolate; cursor: pointer; }
.tm-bw-card::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; }
.tm-bw-avatar { border-radius: 12px; background: linear-gradient(135deg, #52525b, #18181b); color: #fff; display: grid; place-items: center; font-weight: 700; filter: grayscale(100%); transition: filter 0.4s ease; }
.tm-bw-card:hover .tm-bw-avatar { filter: grayscale(0%); background: linear-gradient(135deg, #2563eb, #0f172a); }
.tm-bw-body blockquote { margin: 0 0 8px; font-size: 13px; line-height: 1.48; color: ${t.textSecondary}; transition: color 0.3s ease; }
.tm-bw-card:hover .tm-bw-body blockquote { color: ${t.textPrimary}; }
.tm-bw-body strong { font-size: 11.5px; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'testi-before-after':
      return `<!-- Comparador Visual Antes & Depois com Depoimento -->
<section class="tm-ba-card">
  <div class="tm-ba-box">
    <div class="tm-ba-after">Depois</div>
    <div class="tm-ba-before" id="baBefore">Antes</div>
    <div class="tm-ba-line" id="baLine"></div>
  </div>
  <input type="range" id="baRange" min="10" max="90" value="50" aria-label="Comparar antes e depois" />
  <p>“Saímos de 2,1% para 5,2% de conversão na primeira semana.” — <strong>Camila Duarte</strong></p>
</section>

<style>
.tm-ba-card { max-width: 460px; padding: 12px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 8px; }
.tm-ba-box { position: relative; height: 150px; border-radius: 12px; overflow: hidden; }
.tm-ba-after, .tm-ba-before { position: absolute; inset: 0; padding: 10px; font-size: 11px; font-weight: 600; color: #fff; }
.tm-ba-after { background: linear-gradient(135deg, #0f172a, #1e293b); text-align: right; }
.tm-ba-before { background: linear-gradient(135deg, #3f3f46, #27272a); clip-path: inset(0 50% 0 0); }
.tm-ba-line { position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; background: #fff; }
.tm-ba-card p { margin: 0; font-size: 12px; color: ${t.textSecondary}; }
</style>

<script>
const baRange = document.getElementById('baRange');
baRange?.addEventListener('input', (e) => {
  const v = e.target.value;
  document.getElementById('baBefore').style.clipPath = \`inset(0 \${100 - v}% 0 0)\`;
  document.getElementById('baLine').style.left = v + '%';
});
</script>`;

    case 'testi-screenshot-proof':
      return `<!-- Galeria de Prints Verificados (Screenshot Proof) -->
<section class="tm-screen-card">
  <div class="tm-screen-top">
    <span>✓ Feedback Verificado</span>
    <button type="button" id="blurToggle">Mostrar dados</button>
  </div>
  <div class="tm-screen-msg">
    <strong>Camila Duarte</strong> · <span id="privEmail" class="is-blurred">camila@payflux.com.br</span>
    <p>“Fechamos o mês com +48% de conversão no checkout novo.”</p>
  </div>
</section>

<style>
.tm-screen-card { max-width: 440px; padding: 14px; border-radius: 18px; background: ${t.isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.06)'}; backdrop-filter: blur(16px); border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; }
.tm-screen-top { display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; }
.tm-screen-top button { padding: 4px 9px; border-radius: 999px; border: 1px solid ${t.borderBase}; background: ${t.compBg}; color: ${t.textSecondary}; cursor: pointer; font-size: 11px; }
.tm-screen-msg { padding: 12px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; font-size: 12px; }
.tm-screen-msg p { margin: 6px 0 0; color: ${t.textSecondary}; }
.is-blurred { filter: blur(4px); }
</style>

<script>
document.getElementById('blurToggle')?.addEventListener('click', (e) => {
  const target = document.getElementById('privEmail');
  const blurred = target?.classList.toggle('is-blurred');
  e.currentTarget.textContent = blurred ? 'Mostrar dados' : 'Proteger dados';
});
</script>`;

    case 'testi-cinema-pip':
      return `<!-- Mini-Player Picture-in-Picture (Cinema Modal) -->
<section class="tm-pip-card">
  <div>
    <strong>Como a Vértice escalou 3,4x</strong>
    <p>Mateus Costa mostra os bastidores da página em produção.</p>
  </div>
  <button type="button" id="openCinema">▶ Modo Cinema</button>
</section>

<style>
.tm-pip-card { max-width: 440px; padding: 14px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.tm-pip-card strong { display: block; font-size: 13.5px; }
.tm-pip-card p { margin: 4px 0 0; font-size: 12px; color: ${t.textSecondary}; }
#openCinema { padding: 8px 14px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
</style>`;

    case 'testi-evolution-timeline':
      return `<!-- Timeline Visual de Evolução do Cliente -->
<section class="tm-evo-card">
  <div class="tm-evo-tabs">
    <button type="button" class="tm-evo-btn" data-kpi="1,8% conv." data-text="Diagnóstico inicial da página antiga.">Dia 01</button>
    <button type="button" class="tm-evo-btn" data-kpi="3,6% conv." data-text="Inserção de provas visuais e vídeos curtos.">Dia 30</button>
    <button type="button" class="tm-evo-btn is-active" data-kpi="5,2% conv." data-text="Escala consolidada com +188% acumulado.">Dia 90</button>
  </div>
  <div class="tm-evo-out">
    <strong id="evoKpi">5,2% conv.</strong>
    <p id="evoText">Escala consolidada com +188% acumulado.</p>
  </div>
</section>

<style>
.tm-evo-card { max-width: 460px; padding: 14px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; }
.tm-evo-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.tm-evo-btn { padding: 7px; border-radius: 10px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; font-size: 12px; cursor: pointer; }
.tm-evo-btn.is-active { background: ${t.textPrimary}; color: ${t.pageBg}; border-color: ${t.textPrimary}; font-weight: 600; }
.tm-evo-out { padding: 12px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.tm-evo-out strong { font-size: 16px; }
.tm-evo-out p { margin: 4px 0 0; font-size: 12px; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('.tm-evo-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tm-evo-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    document.getElementById('evoKpi').textContent = btn.dataset.kpi || '';
    document.getElementById('evoText').textContent = btn.dataset.text || '';
  });
});
</script>`;

    case 'wa-specular-pill':
      return `<!-- Pílula Esmeralda com Reflexo Especular -->
<a class="wa-specular-pill" href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20falar%20no%20WhatsApp." target="_blank" rel="noopener">
  ${waGleamIcon(18)}
  <span>Falar no WhatsApp</span>
</a>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-specular-pill {
  position: relative; display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 12px 22px;
  border-radius: ${config.radius ?? '999px'}; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff;
  font-family: inherit; font-size: 14px; font-weight: 700; text-decoration: none; isolation: isolate; overflow: hidden;
  box-shadow: 0 10px 26px rgba(22, 163, 74, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.32);
  transition: transform 0.18s ease, box-shadow 0.2s ease, filter 0.2s ease;
}
.wa-specular-pill::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.95) 22%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0.22) 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
  animation: girar-reflexo ${speed} linear infinite;
}
.wa-specular-pill::after {
  content: ""; position: absolute; top: 0; left: -45%; width: 38%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent);
  transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none;
}
.wa-specular-pill:hover { filter: brightness(1.06); box-shadow: 0 14px 30px rgba(22, 163, 74, 0.44), inset 0 1px 0 rgba(255,255,255,0.42); transform: translateY(-1px); }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(280%) skewX(-20deg); } }
${WA_GLEAM_CSS}
</style>`;

    case 'wa-liquid-response': {
      const blur = { subtle: '10px', medium: '16px', strong: '24px' }[intensity];
      return `<!-- Cápsula Liquid Glass com Tempo de Resposta -->
<a class="wa-liquid-capsule" href="https://wa.me/5511999998888" target="_blank" rel="noopener">
  <span class="wa-liquid-left">
    <span class="wa-liquid-icon-badge">${waGleamIcon(16, '#ffffff')}</span>
    <span><strong>Atendimento WhatsApp</strong><small><i class="wa-dot"></i> Online agora</small></span>
  </span>
  <span class="wa-eta">~2 min</span>
</a>

<style>
.wa-liquid-capsule {
  display: inline-flex; align-items: center; gap: 16px; padding: 9px 15px; border-radius: 999px;
  background: ${t.isLight ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.08)'};
  backdrop-filter: blur(${blur}) saturate(180%); -webkit-backdrop-filter: blur(${blur}) saturate(180%);
  border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; text-decoration: none;
}
.wa-liquid-left { display: inline-flex; align-items: center; gap: 10px; }
.wa-liquid-icon-badge {
  width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0;
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 55%, #15803d 100%);
  box-shadow: 0 4px 12px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.32);
}
.wa-liquid-left strong { display: block; font-size: 13px; }
.wa-liquid-left small { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: ${t.textSecondary}; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-eta { padding: 4px 10px; border-radius: 999px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: #ffffff; font-size: 11px; font-weight: 700; }
${WA_GLEAM_CSS}
</style>`;
    }

    case 'wa-concierge-widget':
      return `<!-- Widget Flutuante Expansível (Concierge Bubble) -->
<div class="wa-widget">
  <div class="wa-panel" id="waPanel" hidden>
    <div class="wa-panel-head"><strong>Camila · Especialista</strong><button type="button" id="waClose">✕</button></div>
    <p>Olá! Escolha um assunto para iniciar no WhatsApp:</p>
    <a href="https://wa.me/5511999998888?text=Quero%20ver%20planos" target="_blank" rel="noopener">Ver planos disponíveis</a>
    <a href="https://wa.me/5511999998888?text=Falar%20com%20vendas" target="_blank" rel="noopener">Falar com vendas agora</a>
  </div>
  <button type="button" class="wa-fab" id="waFab" aria-label="Abrir WhatsApp">
    ${waGleamIcon(22, '#ffffff')}
  </button>
</div>

<style>
.wa-widget { position: fixed; right: 20px; bottom: 20px; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; z-index: 60; }
.wa-panel { width: 280px; padding: 14px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 8px; }
.wa-panel-head { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; }
.wa-panel-head button { background: none; border: none; color: ${t.textSecondary}; cursor: pointer; }
.wa-panel p { margin: 0; font-size: 12px; color: ${t.textSecondary}; }
.wa-panel a { padding: 8px 10px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; text-decoration: none; font-size: 12px; }
.wa-fab { width: 50px; height: 50px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.28); background: linear-gradient(135deg, #22c55e 0%, #16a34a 55%, #15803d 100%); color: #ffffff; box-shadow: 0 12px 26px rgba(22,163,74,0.38), inset 0 1px 0 rgba(255,255,255,0.32); display: grid; place-items: center; cursor: pointer; transition: transform 0.18s ease, filter 0.18s ease; }
.wa-fab:hover { transform: translateY(-2px) scale(1.03); filter: brightness(1.06); }
${WA_GLEAM_CSS}
</style>

<script>
const p = document.getElementById('waPanel');
document.getElementById('waFab')?.addEventListener('click', () => { if (p) p.hidden = !p.hidden; });
document.getElementById('waClose')?.addEventListener('click', () => { if (p) p.hidden = true; });
</script>`;

    case 'wa-topic-router':
      return `<!-- CTA com Pré-Qualificação por Assunto -->
<section class="wa-router">
  <div class="wa-tabs">
    <button type="button" class="wa-tab is-active" data-label="Orçamento" data-msg="Olá! Gostaria de solicitar um orçamento.">Orçamento</button>
    <button type="button" class="wa-tab" data-label="Dúvidas" data-msg="Olá! Tenho algumas dúvidas sobre os planos.">Dúvidas</button>
    <button type="button" class="wa-tab" data-label="Suporte" data-msg="Olá! Preciso de suporte técnico.">Suporte</button>
  </div>
  <p class="wa-preview" id="waPreview">“Olá! Gostaria de solicitar um orçamento.”</p>
  <a id="waLink" class="wa-cta" href="https://wa.me/5511999998888?text=Ol%C3%A1!%20Gostaria%20de%20solicitar%20um%20or%C3%A7amento." target="_blank" rel="noopener">
    ${waGleamIcon(17)}
    <span id="waCtaText">Iniciar sobre Orçamento</span>
  </a>
</section>

<style>
.wa-router { max-width: 420px; padding: 14px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; }
.wa-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.wa-tab { padding: 7px; border-radius: 999px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; font-size: 12px; cursor: pointer; }
.wa-tab.is-active { border-color: rgba(37,211,102,0.75); color: ${t.textPrimary}; font-weight: 600; }
.wa-preview { margin: 0; padding: 10px; border-radius: 12px; background: ${t.surface2}; font-size: 12px; color: ${t.textSecondary}; }
.wa-cta { position: relative; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.22); background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; box-shadow: 0 8px 20px rgba(22,163,74,0.3), inset 0 1px 0 rgba(255,255,255,0.28); transition: transform 0.16s ease, filter 0.16s ease; }
.wa-cta:hover { transform: translateY(-1px); filter: brightness(1.06); }
${WA_GLEAM_CSS}
</style>

<script>
document.querySelectorAll('.wa-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.wa-tab').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const msg = btn.dataset.msg || '';
    document.getElementById('waPreview').textContent = '“' + msg + '”';
    document.getElementById('waCtaText').textContent = 'Iniciar sobre ' + (btn.dataset.label || '');
    document.getElementById('waLink').href = 'https://wa.me/5511999998888?text=' + encodeURIComponent(msg);
  });
});
</script>`;

    case 'wa-quick-chat-bar':
      return `<!-- Input de Mensagem Direta (Quick Chat Bar) -->
<form class="wa-chatbar" id="waQuickForm">
  <input type="text" id="waQuickInput" placeholder="Escreva sua dúvida para o WhatsApp..." value="Olá, quero saber mais sobre o plano Pro." />
  <button type="submit">
    ${waGleamIcon(17)}
    <span>Enviar</span>
  </button>
</form>

<style>
.wa-chatbar { max-width: 440px; display: flex; align-items: center; gap: 8px; padding: 5px 5px 5px 14px; border-radius: 999px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; }
.wa-chatbar input { flex: 1; min-width: 0; border: none; background: transparent; color: ${t.textPrimary}; font-size: 13px; outline: none; }
.wa-chatbar button { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.22); background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; font-weight: 700; font-size: 12.5px; cursor: pointer; box-shadow: 0 6px 16px rgba(22,163,74,0.28), inset 0 1px 0 rgba(255,255,255,0.28); transition: transform 0.16s ease, filter 0.16s ease; }
.wa-chatbar button:hover { transform: translateY(-1px); filter: brightness(1.06); }
${WA_GLEAM_CSS}
</style>

<script>
document.getElementById('waQuickForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = document.getElementById('waQuickInput').value.trim();
  window.open('https://wa.me/5511999998888?text=' + encodeURIComponent(text), '_blank', 'noopener');
});
</script>`;

    case 'wa-vip-banner':
      return `<!-- Faixa Horizontal de Atendimento Direto -->
<section class="wa-vip-banner">
  <div class="wa-vip-left">
    <div class="wa-stack"><span>CA</span><span>RM</span><span>MC</span></div>
    <div><strong>Fale direto com nossa equipe</strong><span>Consultores reais online sem robôs</span></div>
  </div>
  <a class="wa-vip-cta" href="https://wa.me/5511999998888" target="_blank" rel="noopener">
    ${waGleamIcon(16)}
    <span>Chamar agora</span>
  </a>
</section>

<style>
.wa-vip-banner { max-width: 620px; padding: 14px 16px; border-radius: 18px; background: ${t.isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.07)'}; backdrop-filter: blur(16px); border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.wa-vip-left { display: flex; align-items: center; gap: 12px; }
.wa-stack { display: flex; }
.wa-stack span { width: 28px; height: 28px; border-radius: 50%; background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; display: grid; place-items: center; font-size: 10px; font-weight: 700; }
.wa-stack span + span { margin-left: -8px; }
.wa-vip-left strong { display: block; font-size: 13px; }
.wa-vip-left > div > span { font-size: 11.5px; color: ${t.textSecondary}; }
.wa-vip-cta { display: inline-flex; align-items: center; gap: 7px; min-height: 40px; padding: 8px 16px; border-radius: 999px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); border: 1px solid rgba(255,255,255,0.24); color: #ffffff; text-decoration: none; font-size: 12.5px; font-weight: 700; box-shadow: 0 8px 20px rgba(22,163,74,0.3), inset 0 1px 0 rgba(255,255,255,0.28); transition: transform 0.16s ease, filter 0.16s ease; }
.wa-vip-cta:hover { transform: translateY(-1px); filter: brightness(1.06); }
${WA_GLEAM_CSS}
</style>`;

    case 'wa-diagnostic-funnel':
      return `<!-- Card de Diagnóstico Rápido (2-Step WhatsApp Funnel) -->
<section class="wa-funnel">
  <div class="wa-group"><span>1. Foco principal</span><div class="wa-chips" id="fNeed"><button type="button" class="is-active">Checkout</button><button type="button">Escala</button><button type="button">Design</button></div></div>
  <div class="wa-group"><span>2. Perfil</span><div class="wa-chips" id="fProf"><button type="button">Iniciante</button><button type="button" class="is-active">Crescimento</button><button type="button">Enterprise</button></div></div>
  <a id="fCta" class="wa-cta" href="https://wa.me/5511999998888?text=Ol%C3%A1!%20Preciso%20de%20apoio%20em%20Checkout%20(Crescimento)." target="_blank" rel="noopener">
    ${waGleamIcon(17)}
    <span>Enviar diagnóstico no WhatsApp</span>
  </a>
</section>

<style>
.wa-funnel { max-width: 420px; padding: 14px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 10px; }
.wa-group span { display: block; font-size: 11px; color: ${t.textSecondary}; margin-bottom: 5px; }
.wa-chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.wa-chips button { padding: 7px; border-radius: 9px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; font-size: 11.5px; cursor: pointer; }
.wa-chips button.is-active { border-color: rgba(37,211,102,0.75); color: ${t.textPrimary}; font-weight: 600; }
.wa-cta { position: relative; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.22); background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; box-shadow: 0 8px 20px rgba(22,163,74,0.3), inset 0 1px 0 rgba(255,255,255,0.28); transition: transform 0.16s ease, filter 0.16s ease; }
.wa-cta:hover { transform: translateY(-1px); filter: brightness(1.06); }
${WA_GLEAM_CSS}
</style>

<script>
const updateFunnel = () => {
  const need = document.querySelector('#fNeed .is-active')?.textContent || 'Checkout';
  const prof = document.querySelector('#fProf .is-active')?.textContent || 'Crescimento';
  document.getElementById('fCta').href = 'https://wa.me/5511999998888?text=' + encodeURIComponent(\`Olá! Preciso de apoio em \${need} (\${prof}).\`);
};
document.querySelectorAll('.wa-chips').forEach((g) => {
  g.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    g.querySelectorAll('button').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    updateFunnel();
  }));
});
</script>`;

    case 'wa-split-status':
      return `<!-- Botão Split com Horário e Status -->
<div class="wa-split-pill">
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="wa-split-main">
    ${waGleamIcon(17)}
    <span>Abrir WhatsApp</span>
  </a>
  <span class="wa-split-sep"></span>
  <span class="wa-split-meta"><i class="wa-dot"></i> Seg–Sex · 09h–18h</span>
</div>

<style>
.wa-split-pill { display: inline-flex; align-items: center; border-radius: 999px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; overflow: hidden; }
.wa-split-main { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 16px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; transition: filter 0.16s ease; }
.wa-split-main:hover { filter: brightness(1.06); }
.wa-split-sep { width: 1px; height: 22px; background: ${t.borderStrong}; }
.wa-split-meta { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; font-size: 11.5px; color: ${t.textSecondary}; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
${WA_GLEAM_CSS}
</style>`;

    case 'wa-sticky-mobile-bar':
      return `<!-- Barra Fixa Inferior Mobile (Thumb-Zone Sticky Bar) -->
<div class="wa-sticky-bar">
  <div><strong>Dúvidas sobre o pedido?</strong><span>Resposta média em 2 min</span></div>
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener">
    ${waGleamIcon(16)}
    <span>Chamar</span>
  </a>
</div>

<style>
.wa-sticky-bar { position: fixed; left: 12px; right: 12px; bottom: 12px; max-width: 560px; margin: 0 auto; padding: 10px 14px; border-radius: 16px; background: ${t.isLight ? 'rgba(255,255,255,0.88)' : 'rgba(20,20,24,0.88)'}; backdrop-filter: blur(16px); border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; align-items: center; justify-content: space-between; gap: 12px; z-index: 60; }
.wa-sticky-bar strong { display: block; font-size: 12.5px; }
.wa-sticky-bar span { font-size: 11px; color: ${t.textSecondary}; }
.wa-sticky-bar a { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 12px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); border: 1px solid rgba(255,255,255,0.24); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; box-shadow: 0 8px 20px rgba(22,163,74,0.32), inset 0 1px 0 rgba(255,255,255,0.28); }
${WA_GLEAM_CSS}
</style>`;

    case 'wa-dual-copy':
      return `<!-- CTA Duplo: Abrir WhatsApp ou Copiar Número -->
<div class="wa-dual">
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="wa-dual-main">
    ${waGleamIcon(17)}
    <span>Conversar no WhatsApp</span>
  </a>
  <button type="button" id="waCopyNum" class="wa-dual-copy">(11) 99999-8888</button>
</div>

<style>
.wa-dual { display: inline-flex; flex-wrap: wrap; gap: 8px; }
.wa-dual-main, .wa-dual-copy { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 8px 16px; border-radius: 12px; font-size: 13px; cursor: pointer; }
.wa-dual-main { background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); border: 1px solid rgba(255,255,255,0.24); color: #ffffff; text-decoration: none; font-weight: 700; box-shadow: 0 8px 20px rgba(22,163,74,0.3), inset 0 1px 0 rgba(255,255,255,0.28); }
.wa-dual-copy { background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; }
${WA_GLEAM_CSS}
</style>

<script>
document.getElementById('waCopyNum')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  await navigator.clipboard.writeText('+55 (11) 99999-8888');
  btn.textContent = '✓ Copiado';
  setTimeout(() => (btn.textContent = '(11) 99999-8888'), 1800);
});
</script>`;

    case 'wa-offer-matte-pill':
      return `<!-- Card de Fechamento Fosco com Botão 1 (Pílula Reflexo Esmeralda) (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="wa-offer-card is-matte">
  <div class="wa-offer-status"><span class="wa-dot"></span> Atendimento imediato online</div>
  <h3 class="wa-offer-title">Estruture sua oferta hoje <span>com acompanhamento direto.</span></h3>
  <p class="wa-offer-desc">Chame nossa equipe agora e garanta <strong>bônus de diagnóstico + checklist de conversão</strong> sem custo adicional.</p>

  <div class="wa-offer-pillars">
    <div><strong>Resposta ~2 min</strong><span>Atendimento humano</span></div>
    <div><strong>Bônus incluso</strong><span>Diagnóstico gratuito</span></div>
    <div><strong>Sem compromisso</strong><span>Plano sob medida</span></div>
  </div>

  <a class="wa-specular-pill" href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20falar%20no%20WhatsApp." target="_blank" rel="noopener">
    ${waGleamIcon(18)}
    <span>Falar no WhatsApp</span>
  </a>

  <div class="wa-offer-timer-row">
    <span>Bônus válido pelos próximos</span>
    <strong class="wa-offer-timer" data-wa-countdown="892">00:14:52</strong>
  </div>
  <p class="wa-offer-avail">3 vagas disponíveis hoje · Resposta média em 2 min</p>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-offer-card.is-matte { position: relative; max-width: 560px; padding: 24px 20px; border-radius: 20px; background: ${t.isLight ? 'linear-gradient(155deg,#fff,#f6f6f9)' : 'linear-gradient(155deg,#16161c,#0e0e12)'}; color: ${t.textPrimary}; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; isolation: isolate; font-family: inherit; }
.wa-offer-card.is-matte::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 68%, rgba(37,211,102,.72) 84%, ${t.peak} 92%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-offer-status { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; background: rgba(37,211,102,.09); border: 1px solid rgba(37,211,102,.25); font-size: 11px; font-weight: 600; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; box-shadow: 0 0 8px #25D366; }
.wa-offer-title { margin: 0; font-size: 20px; line-height: 1.25; font-weight: 700; }
.wa-offer-title span { color: ${t.textSecondary}; font-weight: 500; }
.wa-offer-desc { margin: 0; font-size: 13px; line-height: 1.5; color: ${t.textSecondary}; max-width: 44ch; }
.wa-offer-desc strong { color: ${t.textPrimary}; }
.wa-offer-pillars { width: 100%; display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
.wa-offer-pillars div { padding: 10px 8px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 2px; }
.wa-offer-pillars strong { font-size: 11.5px; }
.wa-offer-pillars span { font-size: 10.5px; color: ${t.textSecondary}; }
.wa-specular-pill { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-height: 44px; padding: 11px 22px; border-radius: ${config.radius ?? '999px'}; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; font-size: 13.5px; font-weight: 700; text-decoration: none; isolation: isolate; overflow: hidden; box-shadow: 0 10px 26px rgba(22,163,74,.34), inset 0 1px 0 rgba(255,255,255,.32); transition: transform .18s ease, box-shadow .2s ease, filter .2s ease; }
.wa-specular-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.22) 0%, rgba(255,255,255,.95) 22%, rgba(255,255,255,.18) 55%, rgba(255,255,255,.22) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-specular-pill::after { content: ""; position: absolute; top: 0; left: -45%; width: 38%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.wa-specular-pill:hover { filter: brightness(1.06); box-shadow: 0 14px 30px rgba(22,163,74,.44), inset 0 1px 0 rgba(255,255,255,.42); transform: translateY(-1px); }
.wa-offer-timer-row { display: inline-flex; align-items: center; gap: 8px; font-size: 11.5px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
.wa-offer-timer { padding: 3px 8px; border-radius: 7px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; }
.wa-offer-avail { margin: 0; font-size: 11px; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(280%) skewX(-20deg); } }
${WA_GLEAM_CSS}
@media (max-width: 600px) { .wa-offer-pillars { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('[data-wa-countdown]').forEach((el) => {
  let s = parseInt(el.getAttribute('data-wa-countdown') || '892', 10);
  setInterval(() => {
    s = s > 1 ? s - 1 : 892;
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    el.textContent = h + ':' + m + ':' + sec;
  }, 1000);
});
</script>`;

    case 'wa-offer-liquid-magnetic':
      return `<!-- Card Liquid Glass com Botão 2 (Atração Magnética) (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="wa-offer-card is-liquid-glass">
  <div class="wa-offer-status"><span class="wa-dot"></span> Consultor VIP disponível</div>
  <h3 class="wa-offer-title">Atendimento exclusivo <span>com condição especial ativa.</span></h3>
  <p class="wa-offer-desc">Inicie a conversa agora e receba <strong>auditoria personalizada + bônus de implementação</strong> em até 48h.</p>

  <div class="wa-offer-pillars">
    <div><strong>Resposta ~2 min</strong><span>Atendimento humano</span></div>
    <div><strong>Bônus incluso</strong><span>Diagnóstico gratuito</span></div>
    <div><strong>Sem compromisso</strong><span>Plano sob medida</span></div>
  </div>

  <button class="btn-magnetic" type="button" data-wa-href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20aproveitar%20a%20condi%C3%A7%C3%A3o%20especial%20no%20WhatsApp."><span>${waGleamIcon(18)} <span>Falar no WhatsApp Agora</span></span></button>

  <div class="wa-offer-timer-row">
    <span>Condição encerra em</span>
    <strong class="wa-offer-timer" data-wa-countdown="892">00:14:52</strong>
  </div>
  <p class="wa-offer-avail">Atendimento direto sem robôs · Seg–Sex 09h às 19h</p>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-offer-card.is-liquid-glass { position: relative; max-width: 560px; padding: 24px 20px; border-radius: 20px; background: ${t.isLight ? 'linear-gradient(135deg,rgba(255,255,255,.9),rgba(255,255,255,.68))' : 'linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.03))'}; backdrop-filter: blur(20px) saturate(155%); -webkit-backdrop-filter: blur(20px) saturate(155%); color: ${t.textPrimary}; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; isolation: isolate; font-family: inherit; }
.wa-offer-card.is-liquid-glass::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 68%, rgba(37,211,102,.68) 82%, ${t.peak} 92%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo 3.8s linear infinite; }
.wa-offer-status { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; background: rgba(37,211,102,.09); border: 1px solid rgba(37,211,102,.25); font-size: 11px; font-weight: 600; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-offer-title { margin: 0; font-size: 20px; line-height: 1.25; font-weight: 700; }
.wa-offer-title span { color: ${t.textSecondary}; font-weight: 500; }
.wa-offer-desc { margin: 0; font-size: 13px; line-height: 1.5; color: ${t.textSecondary}; max-width: 44ch; }
.wa-offer-pillars { width: 100%; display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
.wa-offer-pillars div { padding: 10px 8px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 2px; }
.wa-offer-pillars strong { font-size: 11.5px; }
.wa-offer-pillars span { font-size: 10.5px; color: ${t.textSecondary}; }
.btn-magnetic { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 14px 28px; font-family: inherit; font-size: 14.5px; font-weight: 700; color: #ffffff; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); border: none; border-radius: ${config.radius ?? '999px'}; cursor: pointer; overflow: hidden; isolation: isolate; box-shadow: 0 12px 28px rgba(22,163,74,.38), inset 0 1px 0 rgba(255,255,255,.34); transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, filter 0.2s ease; }
.btn-magnetic:hover { filter: brightness(1.06); box-shadow: 0 16px 34px rgba(22,163,74,.48), inset 0 1px 0 rgba(255,255,255,.45); }
.btn-magnetic::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.25) 0%, rgba(255,255,255,.95) 25%, rgba(255,255,255,.15) 55%, rgba(255,255,255,.25) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.btn-magnetic::after { content: ""; position: absolute; top: 0; left: -40%; width: 38%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.32), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.btn-magnetic > span { display: inline-flex; align-items: center; gap: 8px; transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); pointer-events: none; }
.wa-offer-timer-row { display: inline-flex; align-items: center; gap: 8px; font-size: 11.5px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
.wa-offer-timer { padding: 3px 8px; border-radius: 7px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; }
.wa-offer-avail { margin: 0; font-size: 11px; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(260%) skewX(-20deg); } }
${WA_GLEAM_CSS}
@media (max-width: 600px) { .wa-offer-pillars { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('.btn-magnetic').forEach((btn) => {
  const factor = ${intensity === 'strong' ? 0.38 : intensity === 'subtle' ? 0.16 : 0.26};
  const label = btn.querySelector('span');
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * factor;
    const y = (e.clientY - r.top - r.height / 2) * factor;
    btn.style.transform = \`translate3d(\${x}px, \${y}px, 0)\`;
    if (label) label.style.transform = \`translate3d(\${x * 0.4}px, \${y * 0.4}px, 0)\`;
  });
  btn.addEventListener('pointerleave', () => {
    btn.style.transform = '';
    if (label) label.style.transform = '';
  });
  btn.addEventListener('click', () => {
    const url = btn.getAttribute('data-wa-href');
    if (url) window.open(url, '_blank', 'noopener');
  });
});
document.querySelectorAll('[data-wa-countdown]').forEach((el) => {
  let s = parseInt(el.getAttribute('data-wa-countdown') || '892', 10);
  setInterval(() => {
    s = s > 1 ? s - 1 : 892;
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    el.textContent = h + ':' + m + ':' + sec;
  }, 1000);
});
</script>`;

    case 'wa-offer-split-bonus':
      return `<!-- Seção Split Oferta + Bônus WhatsApp (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="wa-split-offer">
  <div class="wa-split-left">
    <div class="wa-offer-status"><span class="wa-dot"></span> Lote promocional aberto</div>
    <h3 class="wa-offer-title">Oferta completa <span>+ pacote bônus imediato.</span></h3>
    <p class="wa-offer-desc">Ao confirmar pelo WhatsApp hoje você desbloqueia entregáveis extras sem pagar nada além.</p>
    <ul class="wa-bonus-list">
      <li>✓ Auditoria técnica de funil &amp; velocidade</li>
      <li>✓ Kit de scripts prontos para fechamento</li>
    </ul>
  </div>
  <div class="wa-split-right">
    <div class="wa-timer-box"><small>Expira em</small><strong data-wa-countdown="892">00:14:52</strong></div>
    <div class="wa-offer-pillars">
      <div><strong>Resposta ~2 min</strong><span>Humano</span></div>
      <div><strong>Bônus</strong><span>Incluso</span></div>
      <div><strong>7 dias</strong><span>Garantia</span></div>
    </div>
    <a class="wa-specular-pill" href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20garantir%20a%20oferta%20com%20b%C3%B4nus." target="_blank" rel="noopener">
      ${waGleamIcon(18)}
      <span>Resgatar Oferta no WhatsApp</span>
    </a>
    <p class="wa-offer-avail">Últimos 4 bônus desta semana</p>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-split-offer { max-width: 780px; display: grid; grid-template-columns: 1.05fr .95fr; gap: 14px; font-family: inherit; color: ${t.textPrimary}; }
.wa-split-left { border-radius: 18px; padding: 20px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 10px; }
.wa-split-right { border-radius: 18px; padding: 20px; background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
.wa-offer-status { display: inline-flex; width: fit-content; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; background: rgba(37,211,102,.09); border: 1px solid rgba(37,211,102,.25); font-size: 11px; font-weight: 600; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-offer-title { margin: 0; font-size: 19px; line-height: 1.25; }
.wa-offer-title span { color: ${t.textSecondary}; font-weight: 500; }
.wa-offer-desc { margin: 0; font-size: 13px; color: ${t.textSecondary}; }
.wa-bonus-list { list-style: none; margin: auto 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; }
.wa-timer-box { font-variant-numeric: tabular-nums; display: flex; flex-direction: column; gap: 4px; }
.wa-timer-box small { font-size: 11px; color: ${t.textSecondary}; }
.wa-timer-box strong { padding: 4px 10px; border-radius: 8px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; }
.wa-offer-pillars { width: 100%; display: grid; grid-template-columns: repeat(3,1fr); gap: 6px; }
.wa-offer-pillars div { padding: 8px 6px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; }
.wa-offer-pillars strong { font-size: 11px; }
.wa-offer-pillars span { font-size: 10px; color: ${t.textSecondary}; }
.wa-specular-pill { position: relative; width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 10px 18px; border-radius: 999px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; isolation: isolate; overflow: hidden; box-shadow: 0 10px 26px rgba(22,163,74,.34), inset 0 1px 0 rgba(255,255,255,.32); transition: transform .18s ease, filter .18s ease; }
.wa-specular-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.22) 0%, rgba(255,255,255,.95) 22%, rgba(255,255,255,.18) 55%, rgba(255,255,255,.22) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-specular-pill::after { content: ""; position: absolute; top: 0; left: -45%; width: 38%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.wa-specular-pill:hover { filter: brightness(1.06); transform: translateY(-1px); }
.wa-offer-avail { margin: 0; font-size: 11px; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(280%) skewX(-20deg); } }
${WA_GLEAM_CSS}
@media (max-width: 680px) { .wa-split-offer { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('[data-wa-countdown]').forEach((el) => {
  let s = parseInt(el.getAttribute('data-wa-countdown') || '892', 10);
  setInterval(() => {
    s = s > 1 ? s - 1 : 892;
    el.textContent = [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(n => String(n).padStart(2,'0')).join(':');
  }, 1000);
});
</script>`;

    case 'wa-offer-project-qualifier':
      return `<!-- Card com Seletor de Projeto (Pré-Qualificação) (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="wa-offer-card is-matte">
  <div class="wa-offer-status"><span class="wa-dot"></span> Pré-qualificação instantânea</div>
  <h3 class="wa-offer-title">Escolha seu foco <span>para falar com o especialista certo.</span></h3>
  <p class="wa-offer-desc">Selecione abaixo e o WhatsApp abrirá com seu contexto + <strong>diagnóstico bônus</strong> já preenchidos.</p>
  <div class="wa-offer-pillars">
    <div><strong>Resposta ~2 min</strong><span>Humano</span></div>
    <div><strong>Bônus incluso</strong><span>Diagnóstico</span></div>
    <div><strong>Sem compromisso</strong><span>Sob medida</span></div>
  </div>
  <div class="wa-proj-pills" id="waProjPills">
    <button type="button" class="is-active" data-msg="Olá! Quero orçamento para Landing Page com bônus.">Landing Page</button>
    <button type="button" data-msg="Olá! Quero escalar meu E-commerce pelo WhatsApp.">E-commerce</button>
    <button type="button" data-msg="Olá! Tenho interesse em Funil VIP com diagnóstico.">Funil VIP</button>
    <button type="button" data-msg="Olá! Quero estruturar meu SaaS / App.">SaaS / App</button>
  </div>
  <a id="waProjCta" class="wa-specular-pill" href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20or%C3%A7amento%20para%20Landing%20Page%20com%20b%C3%B4nus." target="_blank" rel="noopener">
    ${waGleamIcon(18)}
    <span>Iniciar · Landing Page</span>
  </a>
  <div class="wa-offer-timer-row"><span>Prioridade na fila:</span><strong data-wa-countdown="892">00:14:52</strong></div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-offer-card { max-width: 560px; padding: 24px 20px; border-radius: 20px; background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; font-family: inherit; }
.wa-offer-status { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; background: rgba(37,211,102,.09); border: 1px solid rgba(37,211,102,.25); font-size: 11px; font-weight: 600; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-offer-title { margin: 0; font-size: 19px; }
.wa-offer-title span { color: ${t.textSecondary}; font-weight: 500; }
.wa-offer-desc { margin: 0; font-size: 13px; color: ${t.textSecondary}; }
.wa-offer-pillars { width: 100%; display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
.wa-offer-pillars div { padding: 9px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; }
.wa-offer-pillars strong { font-size: 11.5px; }
.wa-offer-pillars span { font-size: 10.5px; color: ${t.textSecondary}; }
.wa-proj-pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.wa-proj-pills button { padding: 6px 12px; border-radius: 999px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; font-size: 12px; cursor: pointer; }
.wa-proj-pills button.is-active { border-color: rgba(37,211,102,.65); color: ${t.textPrimary}; font-weight: 600; }
.wa-specular-pill { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 11px 22px; border-radius: 999px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; text-decoration: none; font-size: 13.5px; font-weight: 700; isolation: isolate; overflow: hidden; box-shadow: 0 10px 26px rgba(22,163,74,.34), inset 0 1px 0 rgba(255,255,255,.32); transition: transform .18s ease, filter .18s ease; }
.wa-specular-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.22) 0%, rgba(255,255,255,.95) 22%, rgba(255,255,255,.18) 55%, rgba(255,255,255,.22) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-specular-pill::after { content: ""; position: absolute; top: 0; left: -45%; width: 38%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.wa-specular-pill:hover { filter: brightness(1.06); transform: translateY(-1px); }
.wa-offer-timer-row { display: inline-flex; gap: 8px; font-size: 11.5px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(280%) skewX(-20deg); } }
${WA_GLEAM_CSS}
@media (max-width: 600px) { .wa-offer-pillars { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('#waProjPills button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#waProjPills button').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const cta = document.getElementById('waProjCta');
    cta.href = 'https://wa.me/5511999998888?text=' + encodeURIComponent(btn.getAttribute('data-msg'));
    cta.querySelector('span').textContent = 'Iniciar · ' + btn.textContent;
  });
});
document.querySelectorAll('[data-wa-countdown]').forEach((el) => {
  let s = parseInt(el.getAttribute('data-wa-countdown') || '892', 10);
  setInterval(() => {
    s = s > 1 ? s - 1 : 892;
    el.textContent = [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(n => String(n).padStart(2,'0')).join(':');
  }, 1000);
});
</script>`;

    case 'wa-offer-last-call':
      return `<!-- Banner Horizontal de Última Chamada WhatsApp (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="wa-lastcall">
  <div class="wa-lc-top">
    <span class="wa-offer-status"><i class="wa-dot"></i> Última chamada da página</span>
    <span class="wa-lc-timer">Encerra em <strong data-wa-countdown="892">00:14:52</strong></span>
  </div>
  <div class="wa-lc-body">
    <div>
      <h3>Ainda com dúvida? <span>Resolva em 2 minutos no WhatsApp.</span></h3>
      <p>Converse sem compromisso e assegure o <strong>bônus de implantação prioritária</strong>.</p>
    </div>
    <a class="wa-specular-pill" href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Tenho%20uma%20d%C3%BAvida%20antes%20de%20fechar." target="_blank" rel="noopener">
      ${waGleamIcon(18)}
      <span>Tirar Dúvida Agora</span>
    </a>
  </div>
  <div class="wa-lc-foot">
    <span>✓ Resposta ~2 min · ✓ Bônus incluso · ✓ Sem compromisso</span>
    <span>Disponível agora · Atendimento humano</span>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-lastcall { max-width: 820px; padding: 20px 22px; border-radius: 18px; background: ${t.isLight ? 'rgba(255,255,255,.88)' : 'rgba(255,255,255,.07)'}; backdrop-filter: blur(18px); border: 1.5px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 14px; font-family: inherit; }
.wa-lc-top, .wa-lc-body, .wa-lc-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
.wa-offer-status { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; background: rgba(37,211,102,.09); border: 1px solid rgba(37,211,102,.25); font-size: 11px; font-weight: 600; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-lc-timer { font-size: 11.5px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
.wa-lc-timer strong { padding: 3px 8px; border-radius: 7px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; }
.wa-lc-body h3 { margin: 0 0 4px; font-size: 19px; }
.wa-lc-body h3 span { color: ${t.textSecondary}; font-weight: 500; }
.wa-lc-body p { margin: 0; font-size: 13px; color: ${t.textSecondary}; }
.wa-specular-pill { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 11px 22px; border-radius: 999px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; text-decoration: none; font-size: 13.5px; font-weight: 700; isolation: isolate; overflow: hidden; box-shadow: 0 10px 26px rgba(22,163,74,.34), inset 0 1px 0 rgba(255,255,255,.32); transition: transform .18s ease, filter .18s ease; }
.wa-specular-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.22) 0%, rgba(255,255,255,.95) 22%, rgba(255,255,255,.18) 55%, rgba(255,255,255,.22) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-specular-pill::after { content: ""; position: absolute; top: 0; left: -45%; width: 38%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.wa-specular-pill:hover { filter: brightness(1.06); transform: translateY(-1px); }
.wa-lc-foot { padding-top: 12px; border-top: 1px solid ${t.borderBase}; font-size: 11.5px; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(280%) skewX(-20deg); } }
${WA_GLEAM_CSS}
</style>

<script>
document.querySelectorAll('[data-wa-countdown]').forEach((el) => {
  let s = parseInt(el.getAttribute('data-wa-countdown') || '892', 10);
  setInterval(() => {
    s = s > 1 ? s - 1 : 892;
    el.textContent = [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(n => String(n).padStart(2,'0')).join(':');
  }, 1000);
});
</script>`;

    case 'wa-offer-dual-schedule':
      return `<!-- Card Dual Action: WhatsApp ou Agenda (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="wa-offer-card">
  <div class="wa-offer-status"><span class="wa-dot"></span> Atendimento imediato ou agendado</div>
  <h3 class="wa-offer-title">Escolha como prefere <span>dar o próximo passo hoje.</span></h3>
  <p class="wa-offer-desc">Fale agora pelo WhatsApp ou agende 15 min na agenda com <strong>plano de ação bônus incluso</strong>.</p>
  <div class="wa-offer-pillars">
    <div><strong>Resposta ~2 min</strong><span>Humano</span></div>
    <div><strong>Bônus incluso</strong><span>Diagnóstico</span></div>
    <div><strong>Sem compromisso</strong><span>Sob medida</span></div>
  </div>
  <div class="wa-dual-actions">
    <a class="wa-specular-pill" href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Prefiro%20atendimento%20agora%20pelo%20WhatsApp." target="_blank" rel="noopener">
      ${waGleamIcon(18)}
      <span>Falar Agora no WhatsApp</span>
    </a>
    <a class="wa-schedule-btn" href="#agenda">Agendar 15 min</a>
  </div>
  <div class="wa-offer-timer-row"><span>Bônus válido por:</span><strong data-wa-countdown="892">00:14:52</strong></div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-offer-card { max-width: 560px; padding: 24px 20px; border-radius: 20px; background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; font-family: inherit; }
.wa-offer-status { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; background: rgba(37,211,102,.09); border: 1px solid rgba(37,211,102,.25); font-size: 11px; font-weight: 600; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-offer-title { margin: 0; font-size: 19px; }
.wa-offer-title span { color: ${t.textSecondary}; font-weight: 500; }
.wa-offer-desc { margin: 0; font-size: 13px; color: ${t.textSecondary}; }
.wa-offer-pillars { width: 100%; display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
.wa-offer-pillars div { padding: 9px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; }
.wa-offer-pillars strong { font-size: 11.5px; }
.wa-offer-pillars span { font-size: 10.5px; color: ${t.textSecondary}; }
.wa-dual-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.wa-specular-pill, .wa-schedule-btn { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 10px 18px; border-radius: 999px; text-decoration: none; font-size: 13px; font-weight: 700; }
.wa-specular-pill { position: relative; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; isolation: isolate; overflow: hidden; box-shadow: 0 10px 26px rgba(22,163,74,.34), inset 0 1px 0 rgba(255,255,255,.32); transition: transform .18s ease, filter .18s ease; }
.wa-specular-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.22) 0%, rgba(255,255,255,.95) 22%, rgba(255,255,255,.18) 55%, rgba(255,255,255,.22) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-specular-pill::after { content: ""; position: absolute; top: 0; left: -45%; width: 38%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.wa-specular-pill:hover { filter: brightness(1.06); transform: translateY(-1px); }
.wa-schedule-btn { background: transparent; border: 1px solid ${t.borderStrong}; color: ${t.textSecondary}; font-weight: 600; }
.wa-offer-timer-row { display: inline-flex; gap: 8px; font-size: 11.5px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(280%) skewX(-20deg); } }
${WA_GLEAM_CSS}
@media (max-width: 600px) { .wa-offer-pillars { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('[data-wa-countdown]').forEach((el) => {
  let s = parseInt(el.getAttribute('data-wa-countdown') || '892', 10);
  setInterval(() => {
    s = s > 1 ? s - 1 : 892;
    el.textContent = [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(n => String(n).padStart(2,'0')).join(':');
  }, 1000);
});
</script>`;

    case 'wa-offer-sticky-offer':
      return `<!-- Barra Fixa Inferior Mobile (Thumb-Zone Offer) (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<div class="wa-sticky-offer">
  <div>
    <strong><i class="wa-dot"></i> Oferta c/ Bônus <span data-wa-countdown="892">00:14:52</span></strong>
    <span>3 vagas hoje · Resposta em ~2 min</span>
  </div>
  <a href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20garantir%20a%20oferta%20pelo%20celular." target="_blank" rel="noopener">
    ${waGleamIcon(16)}
    <span>Garantir</span>
  </a>
</div>

<style>
.wa-sticky-offer { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); max-width: 560px; margin: 0 auto; padding: 10px 14px; border-radius: 16px; background: ${t.isLight ? 'rgba(255,255,255,0.9)' : 'rgba(20,20,24,0.88)'}; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; align-items: center; justify-content: space-between; gap: 12px; z-index: 60; font-family: inherit; }
.wa-sticky-offer strong { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; }
.wa-sticky-offer strong span { padding: 2px 6px; border-radius: 6px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; font-size: 11px; font-variant-numeric: tabular-nums; }
.wa-sticky-offer > div > span { display: block; font-size: 11px; color: ${t.textSecondary}; }
.wa-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-sticky-offer a { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 12px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); border: 1px solid rgba(255,255,255,.24); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; flex-shrink: 0; box-shadow: 0 8px 20px rgba(22,163,74,.32), inset 0 1px 0 rgba(255,255,255,.28); }
${WA_GLEAM_CSS}
</style>

<script>
document.querySelectorAll('[data-wa-countdown]').forEach((el) => {
  let s = parseInt(el.getAttribute('data-wa-countdown') || '892', 10);
  setInterval(() => {
    s = s > 1 ? s - 1 : 892;
    el.textContent = [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(n => String(n).padStart(2,'0')).join(':');
  }, 1000);
});
</script>`;

    case 'ilus-smartphone-links':
      return `<!-- Ilustração Dinâmica: Smartphone Pro Titânio 3D -->
<div class="il-canvas il-3d-scene" data-tilt="16">
  <div class="il-3d-float">
    <div class="il-3d-tilt">
      <div class="il-phone-3d">
        <div class="il-phone-screen">
          <div class="il-3d-glare"></div>
          <div class="il-phone-island"><i></i></div>
          <div class="il-phone-orb"></div>
          <span class="il-line w1"></span>
          <span class="il-line w2"></span>
          <div class="il-phone-links">
            <button type="button" class="il-link is-active"><i></i><span></span></button>
            <button type="button" class="il-link"><i></i><span></span></button>
            <button type="button" class="il-link"><i></i><span></span></button>
          </div>
          <span class="il-phone-home"></span>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
.il-canvas { min-height: 396px; padding: 26px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; perspective: 1000px; overflow: hidden; }
.il-3d-float { transform-style: preserve-3d; animation: ilFloat3D 5.8s ease-in-out infinite; }
.il-3d-scene.is-interacting .il-3d-float { animation-play-state: paused; }
.il-3d-tilt { transform-style: preserve-3d; transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
.il-phone-3d { width: 186px; padding: 5px; border-radius: 34px; background: linear-gradient(145deg, ${t.borderStrong}, ${t.borderBase}); box-shadow: 0 18px 34px rgba(0,0,0,0.35); }
.il-phone-screen { position: relative; min-height: 326px; padding: 13px 13px 11px; border-radius: 29px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; align-items: center; gap: 11px; overflow: hidden; }
.il-3d-glare { position: absolute; inset: 0; background: radial-gradient(200px circle at var(--gx, 50%) var(--gy, 35%), rgba(255,255,255,0.18), transparent 68%); pointer-events: none; }
.il-phone-island { width: 56px; height: 14px; border-radius: 999px; background: #09090b; display: flex; align-items: center; justify-content: flex-end; padding-right: 5px; }
.il-phone-island i { width: 5px; height: 5px; border-radius: 50%; background: #71717a; }
.il-phone-orb { width: 46px; height: 46px; margin-top: 6px; border-radius: 50%; background: linear-gradient(135deg, ${t.textPrimary}, ${t.textSecondary}); }
.il-line { height: 5px; border-radius: 999px; background: ${t.textPrimary}; opacity: 0.72; }
.il-line.w1 { width: 88px; } .il-line.w2 { width: 64px; opacity: 0.38; }
.il-phone-links { width: 100%; display: flex; flex-direction: column; gap: 8px; margin-top: 6px; }
.il-link { width: 100%; height: 32px; padding: 0 10px; border-radius: 10px; border: 1px solid ${t.borderBase}; background: ${t.compBg}; display: flex; align-items: center; gap: 8px; cursor: pointer; }
.il-link.is-active { border-color: ${t.textPrimary}; }
.il-link i { width: 7px; height: 7px; border-radius: 50%; background: ${t.borderStrong}; }
.il-link.is-active i { background: #25D366; }
.il-link span { height: 4.5px; flex: 1; border-radius: 999px; background: ${t.borderStrong}; }
.il-phone-home { width: 58px; height: 3.5px; margin-top: auto; border-radius: 999px; background: ${t.borderStrong}; }
@keyframes ilFloat3D { 0%, 100% { transform: translate3d(0, -4px, 0) rotateX(3.5deg) rotateY(-4.5deg); } 50% { transform: translate3d(0, 5px, 6px) rotateX(-3deg) rotateY(4.5deg); } }
</style>

<script>
document.querySelectorAll('.il-3d-scene').forEach((scene) => {
  const max = Number(scene.dataset.tilt || 14);
  const tilt = scene.querySelector('.il-3d-tilt');
  scene.addEventListener('pointermove', (e) => {
    scene.classList.add('is-interacting');
    const r = scene.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    scene.style.setProperty('--gx', ((nx + 1) * 50) + '%');
    scene.style.setProperty('--gy', ((ny + 1) * 50) + '%');
    tilt.style.transform = \`rotateX(\${(-ny * max).toFixed(2)}deg) rotateY(\${(nx * max).toFixed(2)}deg) translateZ(12px)\`;
  });
  scene.addEventListener('pointerleave', () => {
    scene.classList.remove('is-interacting');
    tilt.style.transform = '';
  });
});
document.querySelectorAll('.il-link').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('.il-link').forEach((b) => b.classList.remove('is-active'));
  btn.classList.add('is-active');
}));
</script>`;

    case 'ilus-macbook-3d':
      return `<!-- Ilustração Dinâmica: MacBook Studio 3D Flutuante -->
<div class="il-canvas il-3d-scene" data-tilt="13">
  <div class="il-3d-float">
    <div class="il-3d-tilt il-mac">
      <div class="il-mb-lid">
        <div class="il-mb-screen">
          <div class="il-3d-glare"></div>
          <div class="il-mb-bars">
            <span style="height:42%"></span><span style="height:68%"></span><span style="height:54%"></span>
            <span style="height:86%"></span><span style="height:72%"></span><span class="focal" style="height:95%"></span>
          </div>
        </div>
      </div>
      <div class="il-mb-hinge"></div>
      <div class="il-mb-deck">
        <div class="il-mb-keys"><span></span><span></span><span></span><span></span></div>
        <div class="il-mb-trackpad"></div>
      </div>
    </div>
  </div>
</div>

<style>
.il-canvas { min-height: 396px; padding: 28px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; perspective: 1000px; overflow: hidden; }
.il-3d-float { transform-style: preserve-3d; animation: ilFloat3D 5.8s ease-in-out infinite; }
.il-3d-scene.is-interacting .il-3d-float { animation-play-state: paused; }
.il-3d-tilt { transform-style: preserve-3d; transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1); display: flex; flex-direction: column; align-items: center; }
.il-mb-lid { width: 274px; padding: 7px; border-radius: 14px 14px 4px 4px; background: #09090b; border: 1.5px solid ${t.borderStrong}; transform: translateZ(6px); }
.il-mb-screen { position: relative; min-height: 164px; padding: 14px; border-radius: 7px; background: ${t.surface2}; display: flex; align-items: flex-end; overflow: hidden; }
.il-3d-glare { position: absolute; inset: 0; background: radial-gradient(220px circle at var(--gx, 50%) var(--gy, 35%), rgba(255,255,255,0.18), transparent 68%); pointer-events: none; }
.il-mb-bars { width: 100%; height: 92px; display: grid; grid-template-columns: repeat(6, 1fr); align-items: end; gap: 6px; }
.il-mb-bars span { border-radius: 3px 3px 0 0; background: ${t.borderStrong}; }
.il-mb-bars span.focal { background: ${t.textPrimary}; }
.il-mb-hinge { width: 216px; height: 4px; background: #27272a; border-radius: 1px; }
.il-mb-deck { width: 274px; height: 68px; padding: 7px 22px 6px; border-radius: 4px 4px 12px 12px; background: linear-gradient(180deg, #a1a1aa, #52525b); transform-origin: top center; transform: rotateX(68deg); display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 4px; }
.il-mb-keys { width: 100%; display: flex; flex-direction: column; gap: 3px; }
.il-mb-keys span { display: block; height: 4px; border-radius: 1.5px; background: rgba(9,9,11,0.58); }
.il-mb-trackpad { width: 78px; height: 15px; border-radius: 4px; background: rgba(255,255,255,0.14); border: 1px solid rgba(0,0,0,0.25); }
@keyframes ilFloat3D { 0%, 100% { transform: translate3d(0, -4px, 0) rotateX(3.5deg) rotateY(-4.5deg); } 50% { transform: translate3d(0, 5px, 6px) rotateX(-3deg) rotateY(4.5deg); } }
</style>

<script>
document.querySelectorAll('.il-3d-scene').forEach((scene) => {
  const max = Number(scene.dataset.tilt || 13);
  const tilt = scene.querySelector('.il-3d-tilt');
  scene.addEventListener('pointermove', (e) => {
    scene.classList.add('is-interacting');
    const r = scene.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    scene.style.setProperty('--gx', ((nx + 1) * 50) + '%');
    scene.style.setProperty('--gy', ((ny + 1) * 50) + '%');
    tilt.style.transform = \`rotateX(\${(-ny * max).toFixed(2)}deg) rotateY(\${(nx * max).toFixed(2)}deg) translateZ(12px)\`;
  });
  scene.addEventListener('pointerleave', () => {
    scene.classList.remove('is-interacting');
    tilt.style.transform = '';
  });
});
</script>`;

    case 'ilus-credit-card-3d':
      return `<!-- Ilustração Dinâmica: Cartão Black Titânio 3D -->
<div class="il-canvas il-3d-scene" data-tilt="18">
  <div class="il-3d-float">
    <div class="il-3d-tilt">
      <div class="il-cc-flipper" id="ilCardFlip">
        <div class="il-cc-face il-cc-front">
          <div class="il-3d-glare"></div>
          <div class="il-cc-top"><span class="il-cc-emv"></span><span class="il-cc-tier">BLACK TITANIUM</span></div>
          <div class="il-cc-num">•••• •••• •••• 4829</div>
        </div>
        <div class="il-cc-face il-cc-back">
          <div class="il-cc-mag"></div>
          <div class="il-cc-cvv">CVV 842</div>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
.il-canvas { padding: 30px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; perspective: 1000px; overflow: hidden; }
.il-3d-float { transform-style: preserve-3d; animation: ilFloat3D 5.8s ease-in-out infinite; }
.il-3d-scene.is-interacting .il-3d-float { animation-play-state: paused; }
.il-3d-tilt { transform-style: preserve-3d; transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
.il-cc-flipper { position: relative; width: 244px; height: 148px; transform-style: preserve-3d; transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1); cursor: pointer; }
.il-cc-flipper.is-flipped { transform: rotateY(180deg); }
.il-cc-face { position: absolute; inset: 0; padding: 16px; border-radius: 16px; backface-visibility: hidden; background: ${t.isLight ? 'linear-gradient(135deg,#ffffff,#e4e4e7)' : 'linear-gradient(135deg,#27272c,#111114)'}; border: 1.5px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
.il-cc-back { transform: rotateY(180deg); padding: 18px 0; }
.il-3d-glare { position: absolute; inset: 0; background: radial-gradient(220px circle at var(--gx, 50%) var(--gy, 35%), rgba(255,255,255,0.22), transparent 68%); pointer-events: none; }
.il-cc-top { display: flex; align-items: center; justify-content: space-between; }
.il-cc-emv { width: 30px; height: 22px; border-radius: 5px; background: linear-gradient(135deg, #edd8a8, #b89552); }
.il-cc-tier { font-size: 9.5px; font-weight: 700; letter-spacing: 0.14em; opacity: 0.7; }
.il-cc-num { font-family: monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; }
.il-cc-mag { height: 28px; background: #09090b; }
.il-cc-cvv { align-self: flex-end; margin: 0 16px; padding: 4px 8px; border-radius: 5px; background: ${t.surface2}; font-family: monospace; font-size: 11px; }
@keyframes ilFloat3D { 0%, 100% { transform: translate3d(0, -4px, 0) rotateX(3.5deg) rotateY(-4.5deg); } 50% { transform: translate3d(0, 5px, 6px) rotateX(-3deg) rotateY(4.5deg); } }
</style>

<script>
document.querySelectorAll('.il-3d-scene').forEach((scene) => {
  const max = Number(scene.dataset.tilt || 18);
  const tilt = scene.querySelector('.il-3d-tilt');
  scene.addEventListener('pointermove', (e) => {
    scene.classList.add('is-interacting');
    const r = scene.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    scene.style.setProperty('--gx', ((nx + 1) * 50) + '%');
    scene.style.setProperty('--gy', ((ny + 1) * 50) + '%');
    tilt.style.transform = \`rotateX(\${(-ny * max).toFixed(2)}deg) rotateY(\${(nx * max).toFixed(2)}deg) translateZ(12px)\`;
  });
  scene.addEventListener('pointerleave', () => {
    scene.classList.remove('is-interacting');
    tilt.style.transform = '';
  });
});
document.getElementById('ilCardFlip')?.addEventListener('click', (e) => e.currentTarget.classList.toggle('is-flipped'));
</script>`;

    case 'ilus-voucher-3d':
      return `<!-- Ilustração Dinâmica: Voucher VIP Ouro 3D -->
<div class="il-canvas il-3d-scene" data-tilt="17">
  <div class="il-3d-float">
    <div class="il-3d-tilt">
      <div class="il-voucher" id="ilVoucher">
        <div class="il-gold-sheen"></div>
        <div class="il-3d-glare"></div>
        <div class="il-v-main">
          <span>VOUCHER EXCLUSIVO</span>
          <strong>30% OFF</strong>
          <code id="ilVoucherCode">STUDIO30</code>
        </div>
        <div class="il-v-perf"></div>
        <div class="il-v-stub"><span>VIP</span></div>
      </div>
    </div>
  </div>
</div>

<style>
.il-canvas { padding: 30px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; perspective: 1000px; overflow: hidden; }
.il-3d-float { transform-style: preserve-3d; animation: ilFloat3D 5.8s ease-in-out infinite; }
.il-3d-scene.is-interacting .il-3d-float { animation-play-state: paused; }
.il-3d-tilt { transform-style: preserve-3d; transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
.il-voucher { position: relative; width: 266px; height: 124px; border-radius: 18px; background: linear-gradient(135deg, #f8e5b4 0%, #d8b163 26%, #b38634 52%, #ead08d 76%, #9e7326 100%); border: 1.5px solid #fff3cf; box-shadow: inset 0 1.5px 1px rgba(255,249,224,0.85), 0 20px 38px rgba(0,0,0,0.45); color: #171003; display: grid; grid-template-columns: 1fr 1px 66px; cursor: pointer; overflow: hidden; }
.il-gold-sheen { position: absolute; top: -20%; bottom: -20%; left: 0; width: 68px; background: linear-gradient(90deg, transparent, rgba(255,252,240,0.68), transparent); transform: translate3d(-110px,0,0) skewX(-24deg); animation: ilGoldSweep 3.8s cubic-bezier(0.25, 1, 0.5, 1) infinite; pointer-events: none; }
.il-3d-glare { position: absolute; inset: 0; background: radial-gradient(220px circle at var(--gx, 50%) var(--gy, 35%), rgba(255,250,230,0.34), transparent 68%); pointer-events: none; }
.il-v-main { position: relative; z-index: 2; padding: 15px 18px; display: flex; flex-direction: column; justify-content: space-between; }
.il-v-main span { font-size: 9.5px; letter-spacing: 0.14em; color: rgba(34,22,4,0.74); font-weight: 800; }
.il-v-main strong { font-size: 27px; letter-spacing: -0.04em; line-height: 1; font-weight: 800; }
.il-v-main code { align-self: flex-start; padding: 3.5px 9px; border-radius: 6px; background: #1a1204; color: #f7e4b2; font-size: 10.5px; font-weight: 700; }
.il-v-perf { margin: 11px 0; border-left: 1.5px dashed rgba(34,22,4,0.34); }
.il-v-stub { display: grid; place-items: center; }
.il-v-stub span { padding: 2px 7px; border-radius: 5px; background: #1a1204; color: #f4dc9e; font-size: 9.5px; font-weight: 800; letter-spacing: 0.14em; }
@keyframes ilGoldSweep { 0% { transform: translate3d(-120px,0,0) skewX(-24deg); } 55%, 100% { transform: translate3d(340px,0,0) skewX(-24deg); } }
@keyframes ilFloat3D { 0%, 100% { transform: translate3d(0, -4px, 0) rotateX(3.5deg) rotateY(-4.5deg); } 50% { transform: translate3d(0, 5px, 6px) rotateX(-3deg) rotateY(4.5deg); } }
</style>

<script>
document.querySelectorAll('.il-3d-scene').forEach((scene) => {
  const max = Number(scene.dataset.tilt || 17);
  const tilt = scene.querySelector('.il-3d-tilt');
  scene.addEventListener('pointermove', (e) => {
    scene.classList.add('is-interacting');
    const r = scene.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    scene.style.setProperty('--gx', ((nx + 1) * 50) + '%');
    scene.style.setProperty('--gy', ((ny + 1) * 50) + '%');
    tilt.style.transform = \`rotateX(\${(-ny * max).toFixed(2)}deg) rotateY(\${(nx * max).toFixed(2)}deg) translateZ(12px)\`;
  });
  scene.addEventListener('pointerleave', () => {
    scene.classList.remove('is-interacting');
    tilt.style.transform = '';
  });
});
document.getElementById('ilVoucher')?.addEventListener('click', () => {
  navigator.clipboard?.writeText('STUDIO30');
  const el = document.getElementById('ilVoucherCode');
  el.textContent = '✓ COPIADO';
  setTimeout(() => (el.textContent = 'STUDIO30'), 1800);
});
</script>`;

    case 'ilus-metrics-dashboard':
      return `<!-- Ilustração Dinâmica: Dashboard de Métricas 3D -->
<div class="il-canvas">
  <div class="il-win">
    <div class="il-bars">
      <span style="height:38%"></span><span style="height:62%"></span><span style="height:48%"></span>
      <span style="height:82%"></span><span style="height:66%"></span><span class="focal" style="height:94%"></span>
    </div>
    <svg viewBox="0 0 220 56" width="100%" height="52" fill="none">
      <path d="M8 46 C 48 44, 68 24, 108 28 C 142 32, 168 12, 212 10" stroke="${t.textPrimary}" stroke-width="2" />
      <circle r="4" fill="#ffffff" stroke="#25D366" stroke-width="1.5"><animateMotion dur="3s" repeatCount="indefinite" path="M8 46 C 48 44, 68 24, 108 28 C 142 32, 168 12, 212 10" /></circle>
    </svg>
  </div>
</div>

<style>
.il-canvas { padding: 20px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-win { width: 280px; padding: 14px; border-radius: 14px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 10px; }
.il-bars { height: 64px; display: grid; grid-template-columns: repeat(6, 1fr); align-items: end; gap: 6px; }
.il-bars span { border-radius: 6px 6px 2px 2px; background: ${t.borderStrong}; transform-origin: bottom; animation: ilBar 2.6s ease-in-out infinite alternate; }
.il-bars span.focal { background: linear-gradient(180deg, ${t.textPrimary}, ${t.textSecondary}); }
@keyframes ilBar { from { transform: scaleY(0.55); } to { transform: scaleY(1); } }
</style>`;

    case 'ilus-automation-pipeline':
      return `<!-- Ilustração Dinâmica: Pipeline de Automação -->
<div class="il-canvas">
  <div class="il-pipe">
    <div class="il-track"><i></i></div>
    <button type="button" class="il-node is-active"></button>
    <button type="button" class="il-node"></button>
    <button type="button" class="il-node"></button>
  </div>
</div>

<style>
.il-canvas { padding: 24px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-pipe { position: relative; width: 280px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.il-track { position: absolute; left: 16%; right: 16%; top: 50%; height: 1.5px; background: ${t.borderStrong}; overflow: hidden; }
.il-track i { display: block; width: 42px; height: 100%; background: linear-gradient(90deg, transparent, ${t.peak}, transparent); animation: ilFlow 2.4s linear infinite; }
.il-node { position: relative; z-index: 1; height: 52px; border-radius: 12px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; cursor: pointer; }
.il-node.is-active { border-color: ${t.textPrimary}; }
@keyframes ilFlow { from { transform: translateX(-42px); } to { transform: translateX(220px); } }
</style>

<script>
document.querySelectorAll('.il-node').forEach((n) => n.addEventListener('click', () => {
  document.querySelectorAll('.il-node').forEach((x) => x.classList.remove('is-active'));
  n.classList.add('is-active');
}));
</script>`;

    case 'ilus-fast-payment':
      return `<!-- Ilustração Dinâmica: Pagamento & Aprovação Rápida -->
<div class="il-canvas">
  <div class="il-pay">
    <div class="il-card"></div>
    <div class="il-reader"><span class="il-ring">✓</span></div>
  </div>
</div>

<style>
.il-canvas { padding: 24px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-pay { width: 240px; display: flex; align-items: center; justify-content: space-between; }
.il-card { width: 100px; height: 62px; border-radius: 12px; background: ${t.surface2}; border: 1.5px solid ${t.borderStrong}; animation: ilGlide 3.2s ease-in-out infinite; }
.il-reader { width: 100px; height: 100px; border-radius: 20px; background: rgba(255,255,255,0.08); backdrop-filter: blur(12px); border: 1px solid ${t.borderStrong}; display: grid; place-items: center; }
.il-ring { width: 34px; height: 34px; border-radius: 50%; border: 1.5px solid #25D366; color: #25D366; display: grid; place-items: center; font-weight: 700; }
@keyframes ilGlide { 0%, 100% { transform: translateX(0); opacity: 1; } 50% { transform: translateX(64px) scale(0.9); opacity: 0.35; } }
</style>`;

    case 'ilus-prompt-to-ui':
      return `<!-- Ilustração Dinâmica: Prompt-to-UI (IA em Ação) -->
<div class="il-canvas">
  <div class="il-prompt-wrap">
    <div class="il-gen-box"></div>
    <button type="button" id="ilReplay" class="il-prompt-bar">Gerar interface ↑</button>
  </div>
</div>

<style>
.il-canvas { padding: 22px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-prompt-wrap { width: 260px; display: flex; flex-direction: column; gap: 10px; }
.il-gen-box { height: 74px; border-radius: 12px; background: ${t.surface2}; border: 1.5px solid ${t.textPrimary}; animation: ilSpawn 0.55s cubic-bezier(0.34, 1.56, 0.64, 1); }
.il-prompt-bar { height: 34px; border-radius: 999px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font-size: 12px; cursor: pointer; }
@keyframes ilSpawn { from { opacity: 0; transform: translateY(14px) scale(0.9); } to { opacity: 1; transform: translateY(0) scale(1); } }
</style>`;

    case 'ilus-alert-stack':
      return `<!-- Ilustração Dinâmica: Pilha Dinâmica de Alertas -->
<div class="il-canvas">
  <div class="il-stack" id="ilStack">
    <div class="il-scard pos-0"></div>
    <div class="il-scard pos-1"></div>
    <div class="il-scard pos-2"></div>
  </div>
</div>

<style>
.il-canvas { padding: 24px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-stack { position: relative; width: 240px; height: 110px; cursor: pointer; }
.il-scard { position: absolute; inset: 20px 0 auto; height: 52px; border-radius: 13px; background: ${t.surface2}; border: 1.5px solid ${t.borderStrong}; transition: transform 0.4s ease, opacity 0.4s ease; }
.il-scard.pos-0 { transform: translateY(12px); z-index: 3; border-color: ${t.textPrimary}; }
.il-scard.pos-1 { transform: translateY(-4px) scale(0.93); opacity: 0.7; z-index: 2; }
.il-scard.pos-2 { transform: translateY(-18px) scale(0.86); opacity: 0.4; z-index: 1; }
</style>`;

    case 'ilus-plan-selector':
      return `<!-- Ilustração Dinâmica: Seletor Esquematizado de Planos -->
<div class="il-canvas">
  <div class="il-plans">
    <button type="button" class="il-col"></button>
    <button type="button" class="il-col is-active"></button>
    <button type="button" class="il-col"></button>
  </div>
</div>

<style>
.il-canvas { padding: 22px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-plans { width: 270px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.il-col { height: 96px; border-radius: 12px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; cursor: pointer; transition: transform 0.25s ease, border-color 0.25s ease; }
.il-col.is-active { transform: translateY(-4px); border-color: ${t.textPrimary}; }
</style>

<script>
document.querySelectorAll('.il-col').forEach((c) => c.addEventListener('click', () => {
  document.querySelectorAll('.il-col').forEach((x) => x.classList.remove('is-active'));
  c.classList.add('is-active');
}));
</script>`;

    case 'ilus-multi-screen':
      return `<!-- Ilustração Dinâmica: Ecossistema Multi-Tela (Web + App) -->
<div class="il-canvas">
  <div class="il-eco">
    <div class="il-desk"></div>
    <span class="il-part"></span>
    <div class="il-mob"></div>
  </div>
</div>

<style>
.il-canvas { padding: 22px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-eco { position: relative; width: 270px; display: flex; align-items: center; justify-content: space-between; }
.il-desk { width: 175px; height: 112px; border-radius: 13px; background: ${t.surface2}; border: 1.5px solid ${t.borderStrong}; }
.il-mob { width: 68px; height: 116px; border-radius: 14px; background: ${t.surface2}; border: 1.5px solid ${t.textPrimary}; }
.il-part { width: 7px; height: 7px; border-radius: 50%; background: #25D366; animation: ilJump 2.2s linear infinite; }
@keyframes ilJump { from { transform: translateX(-16px); opacity: 0; } 50% { opacity: 1; } to { transform: translateX(16px); opacity: 0; } }
</style>`;

    case 'ilus-timeline-layers':
      return `<!-- Ilustração Dinâmica: Timeline de Edição & Camadas -->
<div class="il-canvas">
  <div class="il-tl">
    <span class="il-head"></span>
    <div class="il-row"><i style="width:58%;margin-left:8%"></i></div>
    <div class="il-row"><i class="grad" style="width:46%;margin-left:28%"></i></div>
    <div class="il-row"><i style="width:52%;margin-left:18%"></i></div>
  </div>
</div>

<style>
.il-canvas { padding: 22px; border-radius: 16px; background: ${t.compBg}; background-image: radial-gradient(circle, ${t.borderBase} 1px, transparent 1px); background-size: 16px 16px; display: grid; place-items: center; }
.il-tl { position: relative; width: 270px; padding: 12px; border-radius: 14px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 8px; }
.il-head { position: absolute; top: 6px; bottom: 6px; left: 16%; width: 1.5px; background: ${t.textPrimary}; animation: ilSweep 4s ease-in-out infinite alternate; }
.il-row { height: 20px; border-radius: 7px; background: ${t.compBg}; display: flex; align-items: center; padding: 3px; }
.il-row i { height: 100%; border-radius: 5px; background: ${t.borderStrong}; }
.il-row i.grad { background: linear-gradient(90deg, ${t.textPrimary}, ${t.textSecondary}); }
@keyframes ilSweep { from { transform: translateX(0); } to { transform: translateX(170px); } }
</style>`;

    case 'footer-floating-island':
      return `<!-- Footer Cápsula Flutuante (Liquid Glass) -->
<div class="ft-island-wrap">
  <footer class="ft-island">
    <div class="ft-brand"><strong>Kinetica</strong> <span>· © 2026</span></div>
    <nav class="ft-nav">
      <a href="#produto">Produto</a>
      <a href="#recursos">Recursos</a>
      <a href="#planos">Planos</a>
      <a href="#contato">Contato</a>
    </nav>
    <button type="button" class="ft-top-btn" id="ftBackToTop">Voltar ao topo ↑</button>
  </footer>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.ft-island-wrap { padding: 16px; }
.ft-island { position: relative; max-width: 1120px; margin: 0 auto; padding: 14px 20px; border-radius: 22px; background: ${t.compBg}; backdrop-filter: blur(18px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; isolation: isolate; }
.ft-island::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.peak} 38%, ${t.borderStrong} 75%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girarReflexo ${speed} linear infinite; }
.ft-brand { color: ${t.textPrimary}; font-size: 14px; } .ft-brand span { color: ${t.textSecondary}; font-size: 12px; }
.ft-nav { display: flex; flex-wrap: wrap; gap: 18px; }
.ft-nav a { color: ${t.textSecondary}; text-decoration: none; font-size: 13px; }
.ft-nav a:hover { color: ${t.textPrimary}; }
.ft-top-btn { padding: 8px 14px; border-radius: 999px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font-size: 12px; font-weight: 500; cursor: pointer; }
@keyframes girarReflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
document.getElementById('ftBackToTop')?.addEventListener('click', (e) => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const btn = e.currentTarget;
  btn.textContent = 'Topo ✓';
  setTimeout(() => (btn.textContent = 'Voltar ao topo ↑'), 1600);
});
</script>`;

    case 'footer-brand-watermark':
      return `<!-- Footer Tipografia Gigante (Brand Watermark) -->
<footer class="ft-watermark">
  <div class="ft-wm-top">
    <div>
      <strong class="ft-wm-brand">Kinetica Studio</strong>
      <p class="ft-wm-desc">Arquitetura visual minimalista para produtos digitais de alta conversão.</p>
    </div>
    <div class="ft-wm-right">
      <nav class="ft-wm-links">
        <a href="#plataforma">Plataforma</a><a href="#estudio">Estúdio</a><a href="#privacidade">Privacidade</a><a href="#termos">Termos</a>
      </nav>
      <span class="ft-wm-copy">© 2026 Kinetica. Todos os direitos reservados.</span>
    </div>
  </div>
  <div class="ft-wm-wordmark" aria-hidden="true">KINETICA</div>
</footer>

<style>
.ft-watermark { padding: 28px 24px 10px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 22px; overflow: hidden; }
.ft-wm-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 18px; }
.ft-wm-brand { color: ${t.textPrimary}; font-size: 14px; }
.ft-wm-desc { margin: 6px 0 0; font-size: 12.5px; color: ${t.textSecondary}; max-width: 320px; }
.ft-wm-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.ft-wm-links { display: flex; flex-wrap: wrap; gap: 16px; }
.ft-wm-links a { font-size: 13px; color: ${t.textSecondary}; text-decoration: none; }
.ft-wm-copy { font-size: 12px; color: ${t.textSecondary}; }
.ft-wm-wordmark { text-align: center; font-size: clamp(2.8rem, 9vw, 5.8rem); font-weight: 800; line-height: 0.86; letter-spacing: -0.055em; background: linear-gradient(180deg, ${t.borderStrong}, transparent); -webkit-background-clip: text; background-clip: text; color: transparent; }
@media (max-width: 680px) { .ft-wm-right { align-items: flex-start; } }
</style>`;

    case 'footer-split-cta':
      return `<!-- Footer Split com Pré-CTA de Conversão -->
<footer class="ft-split">
  <div class="ft-split-cta">
    <div>
      <h3>Pronto para elevar a conversão do seu projeto?</h3>
      <p>Implante blocos modulares com contraste calibrado e código limpo.</p>
    </div>
    <button type="button" class="ft-cta-btn">Começar agora →</button>
  </div>
  <div class="ft-split-body">
    <div>
      <strong class="ft-brand">Kinetica</strong>
      <p class="ft-addr">Av. Paulista, 1420 · São Paulo, SP</p>
    </div>
    <div class="ft-cols">
      <div><h4>Produto</h4><a href="#recursos">Recursos</a><a href="#planos">Planos</a></div>
      <div><h4>Legal</h4><a href="#privacidade">Privacidade</a><a href="#termos">Termos</a></div>
    </div>
  </div>
</footer>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.ft-split { border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; overflow: hidden; }
.ft-split-cta { padding: 22px 24px; background: ${t.surface2}; border-bottom: 1px solid ${t.borderBase}; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
.ft-split-cta h3 { margin: 0; font-size: 16px; color: ${t.textPrimary}; }
.ft-split-cta p { margin: 4px 0 0; font-size: 12.5px; color: ${t.textSecondary}; }
.ft-cta-btn { position: relative; padding: 10px 20px; border-radius: 999px; background: ${t.compBg}; color: ${t.textPrimary}; border: none; font-size: 13px; font-weight: 600; cursor: pointer; isolation: isolate; }
.ft-cta-btn::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.peak} 45%, ${t.borderStrong} 80%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girarReflexo ${speed} linear infinite; }
.ft-split-body { padding: 20px 24px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 24px; }
.ft-brand { color: ${t.textPrimary}; } .ft-addr { margin: 6px 0 0; font-size: 12px; color: ${t.textSecondary}; }
.ft-cols { display: flex; gap: 32px; }
.ft-cols h4 { margin: 0 0 8px; font-size: 12px; color: ${t.textSecondary}; }
.ft-cols a { display: block; padding: 3px 0; font-size: 13px; color: ${t.textPrimary}; text-decoration: none; }
@keyframes girarReflexo { to { --angulo-reflexo: 360deg; } }
</style>`;

    case 'footer-bento-grid':
      return `<!-- Footer Bento Grid Modular -->
<footer class="ft-bento">
  <div class="ft-bento-card lead">
    <strong>Kinetica Systems</strong>
    <p>Componentes modulares foscas com clareza tipográfica e desempenho em tempo real.</p>
    <button type="button" class="ft-copy-email" data-email="contato@kinetica.studio">contato@kinetica.studio</button>
  </div>
  <div class="ft-bento-card">
    <h4>Navegação</h4>
    <div class="ft-bento-links"><a href="#bib">Biblioteca</a><a href="#precos">Preços</a><a href="#guias">Guias</a><a href="#suporte">Suporte</a></div>
  </div>
  <div class="ft-bento-card">
    <h4>Disponibilidade</h4>
    <strong class="ft-hours">Seg a Sex · 09h às 18h BRT</strong>
    <span class="ft-sub">Resposta média em 2h úteis</span>
  </div>
  <div class="ft-bento-card legal">
    <span>© 2026 Kinetica Studio</span>
    <div><a href="#privacidade">Privacidade</a> · <a href="#termos">Termos</a></div>
  </div>
</footer>

<style>
.ft-bento { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 10px; }
.ft-bento-card { padding: 16px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 8px; color: ${t.textPrimary}; }
.ft-bento-card p, .ft-sub { margin: 0; font-size: 12.5px; color: ${t.textSecondary}; }
.ft-bento-card h4 { margin: 0; font-size: 11.5px; color: ${t.textSecondary}; }
.ft-copy-email { align-self: flex-start; margin-top: auto; padding: 6px 12px; border-radius: 8px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font-size: 12px; cursor: pointer; }
.ft-bento-links { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.ft-bento-links a { font-size: 12.5px; color: ${t.textSecondary}; text-decoration: none; }
.ft-bento-card.legal { grid-column: 1 / -1; flex-direction: row; justify-content: space-between; font-size: 12px; color: ${t.textSecondary}; }
.ft-bento-card.legal a { color: ${t.textPrimary}; text-decoration: none; }
@media (max-width: 720px) { .ft-bento { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelector('.ft-copy-email')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const email = btn.dataset.email;
  await navigator.clipboard.writeText(email);
  btn.textContent = '✓ Copiado';
  setTimeout(() => (btn.textContent = email), 1800);
});
</script>`;

    case 'footer-minimal-bar':
      return `<!-- Footer 1 Linha (Minimal Conversion Bar) -->
<footer class="ft-minimal">
  <div class="ft-minimal-left"><strong>Kinetica</strong> <span>· Checkout protegido</span></div>
  <nav class="ft-minimal-links">
    <a href="#privacidade">Privacidade</a><a href="#termos">Termos</a><a href="#reembolso">Reembolso</a><a href="#suporte">Suporte</a>
  </nav>
  <span class="ft-minimal-copy">© 2026 Todos os direitos reservados</span>
</footer>

<style>
.ft-minimal { padding: 14px 18px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.ft-minimal-left { font-size: 13.5px; color: ${t.textPrimary}; } .ft-minimal-left span { font-size: 12px; color: ${t.textSecondary}; }
.ft-minimal-links { display: flex; flex-wrap: wrap; gap: 16px; }
.ft-minimal-links a { font-size: 12.5px; color: ${t.textSecondary}; text-decoration: none; }
.ft-minimal-links a:hover { color: ${t.textPrimary}; }
.ft-minimal-copy { font-size: 12px; color: ${t.textSecondary}; }
</style>`;

    case 'footer-newsletter-glass':
      return `<!-- Footer com Newsletter Liquid Glass -->
<footer class="ft-newsletter">
  <div class="ft-nl-left">
    <strong>Kinetica</strong>
    <p>Atualizações quinzenais sobre design de interface, conversão e componentes prontos.</p>
    <div class="ft-nl-links">
      <a href="#componentes">Componentes</a><a href="#precos">Preços</a><a href="#privacidade">Privacidade</a>
    </div>
  </div>
  <div class="ft-nl-glass">
    <h4>Receba novos layouts antes do lançamento</h4>
    <form id="ftNlForm" novalidate>
      <input type="email" id="ftNlEmail" placeholder="voce@suaempresa.com" required />
      <button type="submit">Inscrever</button>
    </form>
    <p id="ftNlMsg" class="ft-nl-msg">Sem spam. Cancele com 1 clique.</p>
  </div>
</footer>

<style>
.ft-newsletter { padding: 22px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: grid; grid-template-columns: 1fr 1fr; gap: 22px; align-items: center; }
.ft-nl-left strong { color: ${t.textPrimary}; }
.ft-nl-left p { margin: 8px 0 12px; font-size: 12.5px; color: ${t.textSecondary}; }
.ft-nl-links { display: flex; gap: 14px; } .ft-nl-links a { font-size: 12.5px; color: ${t.textSecondary}; text-decoration: none; }
.ft-nl-glass { padding: 18px; border-radius: 18px; background: ${t.surface2}; border: 1.5px solid ${t.borderStrong}; backdrop-filter: blur(18px); }
.ft-nl-glass h4 { margin: 0 0 10px; font-size: 14px; color: ${t.textPrimary}; }
#ftNlForm { display: flex; gap: 8px; }
#ftNlEmail { flex: 1; min-width: 0; padding: 9px 12px; border-radius: 10px; border: 1px solid ${t.borderStrong}; background: ${t.compBg}; color: ${t.textPrimary}; }
#ftNlForm button { padding: 9px 16px; border-radius: 10px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; cursor: pointer; }
.ft-nl-msg { margin: 8px 0 0; font-size: 11.5px; color: ${t.textSecondary}; }
@media (max-width: 720px) { .ft-newsletter { grid-template-columns: 1fr; } #ftNlForm { flex-direction: column; } }
</style>

<script>
document.getElementById('ftNlForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('ftNlEmail');
  const msg = document.getElementById('ftNlMsg');
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(input.value.trim())) {
    msg.textContent = 'Informe um e-mail válido.';
    msg.style.color = '#ef4444';
    return;
  }
  msg.textContent = '✓ Inscrição confirmada para ' + input.value.trim();
  msg.style.color = '#25D366';
});
</script>`;

    case 'footer-live-status':
      return `<!-- Footer com Status Operacional & Horário -->
<footer class="ft-status-footer">
  <div class="ft-status-top">
    <div class="ft-status-badge"><span class="ft-dot"></span> Todos os sistemas operacionais</div>
    <span id="ftLiveClock" class="ft-clock">--:--:--</span>
  </div>
  <div class="ft-status-bottom">
    <nav class="ft-status-nav">
      <a href="#api">API Status</a><a href="#docs">Documentação</a><a href="#privacidade">Privacidade</a>
    </nav>
    <span class="ft-copy">© 2026 Kinetica · Latência média 18ms</span>
  </div>
</footer>

<style>
.ft-status-footer { padding: 18px 20px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 14px; }
.ft-status-top, .ft-status-bottom { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.ft-status-top { padding-bottom: 14px; border-bottom: 1px solid ${t.borderBase}; }
.ft-status-badge { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 12px; color: ${t.textPrimary}; }
.ft-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; box-shadow: 0 0 8px rgba(37,211,102,0.75); animation: ftPulse 2s infinite; }
.ft-clock { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; color: ${t.textPrimary}; }
.ft-status-nav { display: flex; gap: 16px; } .ft-status-nav a { font-size: 12.5px; color: ${t.textSecondary}; text-decoration: none; }
.ft-copy { font-size: 12px; color: ${t.textSecondary}; }
@keyframes ftPulse { 50% { opacity: 0.6; transform: scale(1.2); } }
</style>

<script>
const clockEl = document.getElementById('ftLiveClock');
const tick = () => {
  if (clockEl) clockEl.textContent = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()) + ' BRT';
};
tick();
setInterval(tick, 1000);
</script>`;

    case 'footer-mobile-accordion':
      return `<!-- Footer Responsivo com Acordeão Mobile -->
<footer class="ft-accordion">
  <div class="ft-acc-col is-open">
    <button type="button" class="ft-acc-trigger" aria-expanded="true"><span>Produto</span><i>−</i></button>
    <h4 class="ft-acc-title">Produto</h4>
    <div class="ft-acc-list"><a href="#visao">Visão Geral</a><a href="#componentes">Componentes</a><a href="#changelog">Changelog</a></div>
  </div>
  <div class="ft-acc-col">
    <button type="button" class="ft-acc-trigger" aria-expanded="false"><span>Recursos</span><i>+</i></button>
    <h4 class="ft-acc-title">Recursos</h4>
    <div class="ft-acc-list"><a href="#docs">Documentação</a><a href="#guias">Guias de UI</a><a href="#suporte">Suporte</a></div>
  </div>
  <div class="ft-acc-col">
    <button type="button" class="ft-acc-trigger" aria-expanded="false"><span>Empresa</span><i>+</i></button>
    <h4 class="ft-acc-title">Empresa</h4>
    <div class="ft-acc-list"><a href="#sobre">Sobre</a><a href="#privacidade">Privacidade</a><a href="#termos">Termos</a></div>
  </div>
</footer>

<style>
.ft-accordion { padding: 20px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.ft-acc-trigger { display: none; width: 100%; padding: 12px 0; border: none; background: transparent; color: ${t.textPrimary}; font-weight: 600; justify-content: space-between; cursor: pointer; }
.ft-acc-title { margin: 0 0 8px; font-size: 12px; color: ${t.textSecondary}; }
.ft-acc-list { display: flex; flex-direction: column; gap: 6px; }
.ft-acc-list a { font-size: 13px; color: ${t.textPrimary}; text-decoration: none; }
@media (max-width: 720px) {
  .ft-accordion { grid-template-columns: 1fr; gap: 0; }
  .ft-acc-col { border-top: 1px solid ${t.borderBase}; }
  .ft-acc-col:first-child { border-top: none; }
  .ft-acc-title { display: none; }
  .ft-acc-trigger { display: flex; }
  .ft-acc-list { display: none; padding-bottom: 12px; }
  .ft-acc-col.is-open .ft-acc-list { display: flex; }
}
</style>

<script>
document.querySelectorAll('.ft-acc-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const col = btn.closest('.ft-acc-col');
    const open = col.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('i').textContent = open ? '−' : '+';
  });
});
</script>`;

    case 'footer-social-dock':
      return `<!-- Footer com Dock Social Interativo (Liquid Glass) -->
<footer class="ft-dock-footer">
  <div class="ft-dock" role="navigation" aria-label="Redes sociais">
    <a href="#x" class="ft-dock-btn" data-label="X / Twitter" aria-label="X / Twitter">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4l11.733 16h4.267l-11.733 -16z M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </a>
    <a href="#ig" class="ft-dock-btn" data-label="Instagram" aria-label="Instagram">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8a4 4 0 0 1 4 -4h8a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4z M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M16.5 7.5v.01" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </a>
    <a href="#gh" class="ft-dock-btn" data-label="GitHub" aria-label="GitHub">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </a>
    <a href="#in" class="ft-dock-btn" data-label="LinkedIn" aria-label="LinkedIn">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M8 11l0 5 M8 8l0 .01 M12 16l0 -5 M16 16v-3a2 2 0 0 0 -4 0" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </a>
  </div>
  <span class="ft-dock-copy">© 2026 Kinetica Studio</span>
</footer>

<style>
.ft-dock-footer { padding: 22px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.ft-dock { display: inline-flex; gap: 8px; padding: 8px 10px; border-radius: 999px; background: ${t.surface2}; border: 1.5px solid ${t.borderStrong}; backdrop-filter: blur(18px); }
.ft-dock-btn { position: relative; width: 40px; height: 40px; border-radius: 999px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; display: grid; place-items: center; text-decoration: none; transition: transform 0.28s cubic-bezier(0.34,1.56,0.64,1), border-color 0.2s ease; }
.ft-dock-btn:hover, .ft-dock-btn:focus-visible { transform: translateY(-6px) scale(1.12); border-color: ${t.textPrimary}; }
.ft-dock-btn::after { content: attr(data-label); position: absolute; bottom: calc(100% + 8px); padding: 4px 8px; border-radius: 6px; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 11px; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 0.18s ease; }
.ft-dock-btn:hover::after, .ft-dock-btn:focus-visible::after { opacity: 1; }
.ft-dock-copy { font-size: 12px; color: ${t.textSecondary}; }
</style>`;

    case 'footer-sticky-reveal':
      return `<!-- Footer Cortina Revelada (Sticky Reveal) -->
<div class="ft-sticky-viewport">
  <main class="ft-sticky-curtain">
    <h3>Conteúdo Principal</h3>
    <p>Role para baixo para revelar o rodapé fixo ancorado na base.</p>
  </main>
  <footer class="ft-sticky-under">
    <strong>Kinetica Studio</strong>
    <span>© 2026 · Todos os direitos reservados</span>
  </footer>
</div>

<style>
.ft-sticky-viewport { height: 280px; overflow-y: auto; border-radius: 16px; border: 1px solid ${t.borderStrong}; background: ${t.pageBg}; }
.ft-sticky-curtain { position: relative; z-index: 2; min-height: 230px; padding: 24px; background: ${t.compBg}; border-bottom: 1px solid ${t.borderStrong}; box-shadow: 0 18px 34px rgba(0,0,0,0.35); color: ${t.textPrimary}; }
.ft-sticky-curtain p { font-size: 13px; color: ${t.textSecondary}; }
.ft-sticky-under { position: sticky; bottom: 0; z-index: 1; padding: 24px; background: ${t.surface2}; display: flex; justify-content: space-between; align-items: center; color: ${t.textPrimary}; font-size: 12.5px; }
</style>`;

    case 'cmp-asymmetric-official':
      return `<!-- Comparador Assimétrico: Mercado Comum vs. Padrão Oficial (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-asym-grid" aria-label="Comparativo">
  <article class="cmp-card cmp-neutral">
    <header class="cmp-head">
      <span class="cmp-kicker">Abordagem tradicional</span>
      <h3>Mercado Comum</h3>
    </header>
    <ul class="cmp-list">
      <li><span class="cmp-ico is-x" aria-hidden="true">×</span><span>Estruturas genéricas com código pesado e lento</span></li>
      <li><span class="cmp-ico is-x" aria-hidden="true">×</span><span>Dependência de dezenas de plugins desconexos</span></li>
      <li><span class="cmp-ico is-x" aria-hidden="true">×</span><span>Falta de contraste e quebras no mobile touch</span></li>
      <li><span class="cmp-ico is-x" aria-hidden="true">×</span><span>Suporte lento apenas por fila de tickets</span></li>
    </ul>
  </article>

  <article class="cmp-card cmp-official">
    <span class="cmp-tag">PADRÃO OFICIAL</span>
    <header class="cmp-head">
      <span class="cmp-kicker">Experiência calibrada</span>
      <h3>Arquitetura Oficial</h3>
    </header>
    <ul class="cmp-list">
      <li><span class="cmp-ico is-ok" aria-hidden="true">✓</span><div><strong>Arquitetura em GPU 60fps</strong><p>Animações isoladas em transform e opacity sem travamentos.</p></div></li>
      <li><span class="cmp-ico is-ok" aria-hidden="true">✓</span><div><strong>Acabamento Liquid Glass Dual-Theme</strong><p>Adaptação automática entre Escuro Fosco e Claro Cerâmica.</p></div></li>
      <li><span class="cmp-ico is-ok" aria-hidden="true">✓</span><div><strong>Responsividade Touch-First</strong><p>Alvos táteis calibrados e áreas seguras nativas para iOS e Android.</p></div></li>
      <li><span class="cmp-ico is-ok" aria-hidden="true">✓</span><div><strong>Código Limpo Copiável</strong><p>HTML, CSS e JS independentes prontos para produção imediata.</p></div></li>
    </ul>
  </article>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.cmp-asym-grid { width: 100%; max-width: 880px; display: grid; grid-template-columns: 0.94fr 1.06fr; gap: 14px; font-family: inherit; }
.cmp-card { position: relative; border-radius: 18px; padding: 22px; color: ${t.textPrimary}; }
.cmp-neutral { background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.cmp-official { background: ${t.isLight ? 'linear-gradient(155deg,#fff,#f7f7fa)' : 'linear-gradient(155deg,#16161c,#0d0d11)'}; isolation: isolate; }
.cmp-official::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.peak} 28%, ${t.borderStrong} 56%, ${t.peak} 82%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.cmp-tag { position: absolute; top: 16px; right: 16px; padding: 4px 9px; border-radius: 999px; font-size: 9.5px; font-weight: 700; letter-spacing: .06em; background: ${t.textPrimary}; color: ${t.pageBg}; }
.cmp-head { margin-bottom: 14px; }
.cmp-kicker { display: block; font-size: 11px; color: ${t.textSecondary}; margin-bottom: 3px; }
.cmp-head h3 { margin: 0; font-size: 17px; font-weight: 650; }
.cmp-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 11px; }
.cmp-list li { display: flex; align-items: flex-start; gap: 10px; font-size: 13px; line-height: 1.45; color: ${t.textSecondary}; }
.cmp-list strong { display: block; color: ${t.textPrimary}; font-weight: 600; }
.cmp-list p { margin: 2px 0 0; font-size: 12px; color: ${t.textSecondary}; }
.cmp-ico { width: 20px; height: 20px; border-radius: 999px; display: grid; place-items: center; flex-shrink: 0; font-size: 11px; font-weight: 700; }
.cmp-ico.is-x { background: ${t.isLight ? 'rgba(24,24,27,.05)' : 'rgba(255,255,255,.06)'}; border: 1px solid ${t.borderStrong}; color: ${t.textSecondary}; }
.cmp-ico.is-ok { background: ${t.isLight ? '#18181b' : 'rgba(255,255,255,.14)'}; border: 1px solid ${t.isLight ? '#18181b' : 'rgba(255,255,255,.35)'}; color: #fff; box-shadow: ${t.isLight ? '0 3px 10px rgba(0,0,0,.16)' : '0 0 12px rgba(255,255,255,.16)'}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@media (max-width: 720px) { .cmp-asym-grid { grid-template-columns: 1fr; } }
</style>`;

    case 'cmp-vs-capsule':
      return `<!-- Cápsula "VS" Central com Filete de Luz (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-vs-shell" aria-label="Comparativo linha a linha">
  <div class="cmp-vs-head">
    <span>Modelo Convencional</span>
    <span class="is-right">Padrão Oficial</span>
  </div>
  <div class="cmp-vs-body">
    <div class="cmp-vs-axis" aria-hidden="true"><span class="cmp-vs-line"></span><span class="cmp-vs-badge">VS</span></div>
    <div class="cmp-vs-row">
      <div class="cmp-vs-cell"><span class="cmp-ico is-x">×</span><div><small>Velocidade de Entrega</small><p>Semanas montando estilos e corrigindo regressões visuais</p></div></div>
      <div class="cmp-vs-cell is-right"><span class="cmp-ico is-ok">✓</span><div><small>Velocidade de Entrega</small><p>Implementação imediata em blocos modulares validados</p></div></div>
    </div>
    <div class="cmp-vs-row">
      <div class="cmp-vs-cell"><span class="cmp-ico is-x">×</span><div><small>Consistência Visual</small><p>Bordas irregulares e mistura de estilos sem hierarquia</p></div></div>
      <div class="cmp-vs-cell is-right"><span class="cmp-ico is-ok">✓</span><div><small>Consistência Visual</small><p>Sistema unificado com feixe de 1.5px e contraste AA</p></div></div>
    </div>
    <div class="cmp-vs-row">
      <div class="cmp-vs-cell"><span class="cmp-ico is-x">×</span><div><small>Conversão Mobile</small><p>Botões comprimidos e tabelas que vazam na horizontal</p></div></div>
      <div class="cmp-vs-cell is-right"><span class="cmp-ico is-ok">✓</span><div><small>Conversão Mobile</small><p>Fluxo fluido adaptado ao alcance natural do polegar</p></div></div>
    </div>
  </div>
</section>

<style>
.cmp-vs-shell { width: 100%; max-width: 880px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; overflow: hidden; font-family: inherit; }
.cmp-vs-head { display: flex; justify-content: space-between; padding: 13px 20px; background: ${t.surface2}; border-bottom: 1px solid ${t.borderBase}; font-size: 13px; font-weight: 650; color: ${t.textSecondary}; }
.cmp-vs-head .is-right { color: ${t.textPrimary}; }
.cmp-vs-body { position: relative; }
.cmp-vs-axis { position: absolute; inset: 0 auto 0 50%; transform: translateX(-50%); display: grid; place-items: center; pointer-events: none; z-index: 2; }
.cmp-vs-line { position: absolute; top: 0; bottom: 0; width: 1px; background: linear-gradient(to bottom, transparent, ${t.peak} 50%, transparent); }
.cmp-vs-badge { width: 38px; height: 38px; border-radius: 999px; display: grid; place-items: center; font-size: 11px; font-weight: 700; color: ${t.textPrimary}; background: ${t.isLight ? 'rgba(255,255,255,.88)' : 'rgba(24,24,30,.82)'}; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border: 1.5px solid ${t.borderStrong}; }
.cmp-vs-row { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid ${t.borderBase}; }
.cmp-vs-row:last-child { border-bottom: none; }
.cmp-vs-cell { display: flex; gap: 10px; padding: 14px 28px 14px 18px; }
.cmp-vs-cell.is-right { padding: 14px 18px 14px 30px; }
.cmp-vs-cell small { display: block; font-size: 11px; color: ${t.textSecondary}; margin-bottom: 2px; }
.cmp-vs-cell p { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.45; }
.cmp-vs-cell.is-right p { color: ${t.textPrimary}; font-weight: 500; }
.cmp-ico { width: 20px; height: 20px; border-radius: 999px; display: grid; place-items: center; flex-shrink: 0; font-size: 11px; font-weight: 700; }
.cmp-ico.is-x { background: ${t.isLight ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.06)'}; border: 1px solid ${t.borderStrong}; color: ${t.textSecondary}; }
.cmp-ico.is-ok { background: ${t.isLight ? '#18181b' : 'rgba(255,255,255,.14)'}; border: 1px solid ${t.isLight ? '#18181b' : 'rgba(255,255,255,.35)'}; color: #fff; }
@media (max-width: 720px) { .cmp-vs-axis { display: none; } .cmp-vs-row { grid-template-columns: 1fr; } .cmp-vs-cell, .cmp-vs-cell.is-right { padding: 12px 16px; } }
</style>`;

    case 'cmp-mobile-switcher':
      return `<!-- Comparador Interativo com Alternador Mobile (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-switch-root" data-active="official">
  <div class="cmp-pill-switch" role="tablist" aria-label="Alternar comparação">
    <span class="cmp-pill-ind" aria-hidden="true"></span>
    <button type="button" role="tab" aria-selected="false" data-target="common">Mercado Comum</button>
    <button type="button" role="tab" aria-selected="true" class="is-active" data-target="official">Nossa Metodologia</button>
  </div>

  <div class="cmp-switch-grid">
    <article class="cmp-card cmp-neutral" data-panel="common">
      <h3>Mercado Comum</h3>
      <ul class="cmp-list">
        <li><span class="cmp-ico is-x">×</span><span>Estruturas genéricas com código pesado</span></li>
        <li><span class="cmp-ico is-x">×</span><span>Plugins desconexos e lentidão no celular</span></li>
        <li><span class="cmp-ico is-x">×</span><span>Baixo contraste nos temas claro e escuro</span></li>
      </ul>
    </article>

    <article class="cmp-card cmp-official is-shown" data-panel="official">
      <h3>Nossa Metodologia</h3>
      <ul class="cmp-list">
        <li><span class="cmp-ico is-ok">✓</span><span>Animações suaves em GPU a 60fps</span></li>
        <li><span class="cmp-ico is-ok">✓</span><span>Acabamento Liquid Glass + borda de 1.5px</span></li>
        <li><span class="cmp-ico is-ok">✓</span><span>Experiência tátil calibrada para mobile</span></li>
      </ul>
    </article>
  </div>
</section>

<style>
.cmp-switch-root { width: 100%; max-width: 880px; font-family: inherit; }
.cmp-pill-switch { position: relative; display: none; grid-template-columns: 1fr 1fr; padding: 4px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; max-width: 340px; margin: 0 auto 14px; }
.cmp-pill-ind { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc(50% - 4px); border-radius: 999px; background: ${t.textPrimary}; transition: transform .24s cubic-bezier(.16,1,.3,1); }
.cmp-switch-root[data-active="official"] .cmp-pill-ind { transform: translate3d(100%,0,0); }
.cmp-pill-switch button { position: relative; z-index: 1; border: none; background: transparent; padding: 8px 10px; font-family: inherit; font-size: 12px; font-weight: 600; color: ${t.textSecondary}; cursor: pointer; }
.cmp-pill-switch button.is-active { color: ${t.pageBg}; }
.cmp-switch-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.cmp-card { border-radius: 18px; padding: 20px; }
.cmp-neutral { background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.cmp-official { background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; }
.cmp-card h3 { margin: 0 0 12px; font-size: 16px; color: ${t.textPrimary}; }
.cmp-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.cmp-list li { display: flex; align-items: flex-start; gap: 9px; font-size: 13px; color: ${t.textSecondary}; }
.cmp-official .cmp-list li { color: ${t.textPrimary}; }
.cmp-ico { width: 20px; height: 20px; border-radius: 999px; display: grid; place-items: center; flex-shrink: 0; font-size: 11px; font-weight: 700; }
.cmp-ico.is-x { background: ${t.isLight ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.06)'}; border: 1px solid ${t.borderStrong}; }
.cmp-ico.is-ok { background: ${t.isLight ? '#18181b' : 'rgba(255,255,255,.14)'}; border: 1px solid ${t.isLight ? '#18181b' : 'rgba(255,255,255,.35)'}; color: #fff; }
@media (max-width: 720px) {
  .cmp-pill-switch { display: grid; }
  .cmp-switch-grid { grid-template-columns: 1fr; }
  .cmp-switch-root[data-active="common"] [data-panel="official"],
  .cmp-switch-root[data-active="official"] [data-panel="common"] { display: none; }
}
</style>

<script>
document.querySelectorAll('.cmp-switch-root').forEach((root) => {
  const tabs = root.querySelectorAll('[role="tab"]');
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      root.setAttribute('data-active', target);
      tabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
    });
  });
});
</script>`;

    case 'cmp-cost-xray':
      return `<!-- Raio-X de Custo & Eficiência (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-xray-root">
  <div class="cmp-xray-bar" role="group" aria-label="Porte da operação">
    <button type="button" data-tier="solo">Solo</button>
    <button type="button" class="is-active" data-tier="equipe">Equipe</button>
    <button type="button" data-tier="escala">Escala</button>
  </div>
  <div class="cmp-xray-grid">
    <article class="cmp-card cmp-neutral">
      <div class="cmp-top"><div><small>Antes · Gasto pulverizado</small><h3>Abordagem Tradicional</h3></div><span class="cmp-badge" id="xray-legacy-time">18h/sem gastas</span></div>
      <div class="cmp-rows">
        <div><span>Licenças fragmentadas</span><strong id="xray-r1">R$ 2.650/mês</strong></div>
        <div><span>Horas de design e QA</span><strong id="xray-r2">18h / sem</strong></div>
        <div><span>Perda em conversão mobile</span><strong id="xray-r3">R$ 2.200/mês</strong></div>
      </div>
      <div class="cmp-total is-muted"><span>Custo total mensal</span><strong id="xray-legacy-total">R$ 4.850/mês</strong></div>
    </article>

    <article class="cmp-card cmp-official">
      <div class="cmp-top"><div><small>Depois · Retorno unificado</small><h3>Solução Oficial</h3></div><span class="cmp-badge is-accent" id="xray-saving">81% de economia</span></div>
      <div class="cmp-rows">
        <div><span>Plataforma + Biblioteca</span><strong>Incluso</strong></div>
        <div><span>Operação semanal</span><strong id="xray-off-time">1h30/sem</strong></div>
        <div><span>Performance mobile</span><strong>Otimizado</strong></div>
      </div>
      <div class="cmp-total"><span>Investimento único</span><strong id="xray-off-cost">R$ 890/mês</strong></div>
    </article>
  </div>
</section>

<style>
.cmp-xray-root { width: 100%; max-width: 880px; font-family: inherit; font-variant-numeric: tabular-nums; }
.cmp-xray-bar { display: inline-flex; padding: 3px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; margin-bottom: 12px; gap: 2px; }
.cmp-xray-bar button { border: none; background: transparent; color: ${t.textSecondary}; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
.cmp-xray-bar button.is-active { background: ${t.compBgHover}; color: ${t.textPrimary}; font-weight: 600; }
.cmp-xray-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.cmp-card { border-radius: 18px; padding: 20px; display: flex; flex-direction: column; }
.cmp-neutral { background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.cmp-official { background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; }
.cmp-top { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.cmp-top small { display: block; font-size: 11px; color: ${t.textSecondary}; }
.cmp-top h3 { margin: 2px 0 0; font-size: 16px; color: ${t.textPrimary}; }
.cmp-badge { padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; height: fit-content; }
.cmp-badge.is-accent { background: ${t.textPrimary}; color: ${t.pageBg}; border-color: ${t.textPrimary}; }
.cmp-rows { display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; font-size: 13px; }
.cmp-rows div { display: flex; justify-content: space-between; padding-bottom: 8px; border-bottom: 1px dashed ${t.borderBase}; color: ${t.textSecondary}; }
.cmp-official .cmp-rows strong { color: ${t.textPrimary}; }
.cmp-total { margin-top: auto; padding-top: 12px; border-top: 1px solid ${t.borderBase}; display: flex; justify-content: space-between; align-items: baseline; }
.cmp-total span { font-size: 12px; color: ${t.textSecondary}; }
.cmp-total strong { font-size: 19px; color: ${t.textPrimary}; }
.cmp-total.is-muted strong { color: ${t.textSecondary}; text-decoration: line-through; }
@media (max-width: 720px) { .cmp-xray-grid { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const tiers = {
    solo: { lt: '12h/sem gastas', r1: 'R$ 940/mês', r2: '12h / sem', r3: 'R$ 1.250/mês', tot: 'R$ 2.190/mês', sav: '82% de economia', ot: '45 min/sem', oc: 'R$ 390/mês' },
    equipe: { lt: '18h/sem gastas', r1: 'R$ 2.650/mês', r2: '18h / sem', r3: 'R$ 2.200/mês', tot: 'R$ 4.850/mês', sav: '81% de economia', ot: '1h30/sem', oc: 'R$ 890/mês' },
    escala: { lt: '32h/sem gastas', r1: 'R$ 5.900/mês', r2: '32h / sem', r3: 'R$ 4.400/mês', tot: 'R$ 10.300/mês', sav: '83% de economia', ot: '2h/sem', oc: 'R$ 1.790/mês' }
  };
  document.querySelectorAll('.cmp-xray-bar button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cmp-xray-bar button').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = tiers[btn.getAttribute('data-tier')];
      document.getElementById('xray-legacy-time').textContent = d.lt;
      document.getElementById('xray-r1').textContent = d.r1;
      document.getElementById('xray-r2').textContent = d.r2;
      document.getElementById('xray-r3').textContent = d.r3;
      document.getElementById('xray-legacy-total').textContent = d.tot;
      document.getElementById('xray-saving').textContent = d.sav;
      document.getElementById('xray-off-time').textContent = d.ot;
      document.getElementById('xray-off-cost').textContent = d.oc;
    });
  });
})();
</script>`;

    case 'cmp-three-col-matrix':
      return `<!-- Matriz de 3 Colunas com Coluna Flutuante (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<div class="cmp-matrix-scroll">
  <div class="cmp-matrix-grid">
    <div class="cmp-mh">Critério</div>
    <div class="cmp-mh is-center">Concorrência</div>
    <div class="cmp-mfloat"><span>Recomendado</span><strong>Padrão Oficial</strong></div>

    <div class="cmp-mc is-label">Tempo de setup</div>
    <div class="cmp-mc is-common">× 14 a 21 dias</div>
    <div class="cmp-mc is-off">✓ Menos de 1 hora</div>

    <div class="cmp-mc is-label">Performance (LCP)</div>
    <div class="cmp-mc is-common">× Oscilante (62/100)</div>
    <div class="cmp-mc is-off">✓ 98/100 nativo</div>

    <div class="cmp-mc is-label">Borda Especular 1.5px</div>
    <div class="cmp-mc is-common">× Não incluso</div>
    <div class="cmp-mc is-off is-last">✓ Incluso em GPU</div>
  </div>
</div>

<style>
.cmp-matrix-scroll { width: 100%; max-width: 880px; overflow-x: auto; font-family: inherit; font-variant-numeric: tabular-nums; }
.cmp-matrix-grid { display: grid; grid-template-columns: 1.15fr .9fr 1.15fr; min-width: 520px; }
.cmp-mh { padding: 14px; font-size: 12px; font-weight: 600; color: ${t.textSecondary}; border-bottom: 1px solid ${t.borderBase}; display: flex; align-items: flex-end; }
.cmp-mh.is-center { justify-content: center; }
.cmp-mfloat { padding: 14px; border-radius: 16px 16px 0 0; background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; border-bottom: 1px solid ${t.borderBase}; }
.cmp-mfloat span { display: block; font-size: 11px; color: ${t.textSecondary}; }
.cmp-mfloat strong { font-size: 14px; color: ${t.textPrimary}; }
.cmp-mc { padding: 13px 14px; font-size: 13px; border-bottom: 1px solid ${t.borderBase}; color: ${t.textSecondary}; }
.cmp-mc.is-label { color: ${t.textPrimary}; font-weight: 500; }
.cmp-mc.is-common { text-align: center; }
.cmp-mc.is-off { background: ${t.compBg}; border-left: 1.5px solid ${t.borderStrong}; border-right: 1.5px solid ${t.borderStrong}; color: ${t.textPrimary}; font-weight: 600; }
.cmp-mc.is-off.is-last { border-bottom: 1.5px solid ${t.borderStrong}; border-radius: 0 0 16px 16px; }
</style>`;

    case 'cmp-diy-vs-pro':
      return `<!-- Comparador Fazer Sozinho vs. Especialista (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-diy-root">
  <div class="cmp-diy-tabs" role="group" aria-label="Dimensão comparativa">
    <button type="button" class="is-active" data-dim="geral">Visão Geral</button>
    <button type="button" data-dim="tempo">Tempo</button>
    <button type="button" data-dim="risco">Risco</button>
  </div>
  <div class="cmp-diy-grid">
    <article class="cmp-card cmp-neutral">
      <div class="cmp-top"><h3>Fazer Sozinho</h3><span class="cmp-badge" id="diy-badge">Tentativa &amp; Erro</span></div>
      <ul class="cmp-list" id="diy-list">
        <li><span class="cmp-ico is-x">×</span><span>Curva de aprendizado longa com retrabalho de CSS</span></li>
        <li><span class="cmp-ico is-x">×</span><span>Inconsistência visual entre seções e dispositivos</span></li>
      </ul>
    </article>
    <article class="cmp-card cmp-official">
      <div class="cmp-top"><h3>Com Especialista</h3><span class="cmp-badge is-accent" id="pro-badge">Validado</span></div>
      <ul class="cmp-list" id="pro-list">
        <li><span class="cmp-ico is-ok">✓</span><span>Arquitetura pronta para escalar em produção</span></li>
        <li><span class="cmp-ico is-ok">✓</span><span>Go-live em dias com foco total em conversão</span></li>
      </ul>
    </article>
  </div>
</section>

<style>
.cmp-diy-root { width: 100%; max-width: 880px; font-family: inherit; }
.cmp-diy-tabs { display: inline-flex; padding: 3px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; margin-bottom: 12px; gap: 2px; }
.cmp-diy-tabs button { border: none; background: transparent; color: ${t.textSecondary}; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12px; cursor: pointer; }
.cmp-diy-tabs button.is-active { background: ${t.compBgHover}; color: ${t.textPrimary}; font-weight: 600; }
.cmp-diy-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.cmp-card { border-radius: 18px; padding: 20px; }
.cmp-neutral { background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.cmp-official { background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; }
.cmp-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.cmp-top h3 { margin: 0; font-size: 16px; color: ${t.textPrimary}; }
.cmp-badge { padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; }
.cmp-badge.is-accent { background: ${t.textPrimary}; color: ${t.pageBg}; }
.cmp-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.cmp-list li { display: flex; align-items: flex-start; gap: 9px; font-size: 13px; color: ${t.textSecondary}; }
.cmp-official .cmp-list li { color: ${t.textPrimary}; }
.cmp-ico { width: 20px; height: 20px; border-radius: 999px; display: grid; place-items: center; flex-shrink: 0; font-size: 11px; font-weight: 700; }
.cmp-ico.is-x { background: ${t.isLight ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.06)'}; border: 1px solid ${t.borderStrong}; }
.cmp-ico.is-ok { background: ${t.isLight ? '#18181b' : 'rgba(255,255,255,.14)'}; color: #fff; }
@media (max-width: 720px) { .cmp-diy-grid { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const data = {
    geral: { db: 'Tentativa & Erro', pb: 'Validado', dl: ['Curva longa com retrabalho de CSS', 'Inconsistência visual entre seções'], pl: ['Arquitetura pronta para escalar', 'Go-live em dias com foco em conversão'] },
    tempo: { db: '~90 dias', pb: '~7 dias', dl: ['42h ajustando breakpoints do zero', '19h depurando safari e mobile'], pl: ['Dia 1–2: Tokens e identidade aplicados', 'Dia 6–7: QA e publicação em 60fps'] },
    risco: { db: 'Risco Alto', pb: 'Risco Mitigado', dl: ['Baixo contraste afasta compradores', 'Scripts pesados derrubam FPS mobile'], pl: ['Contraste WCAG AA auditado', 'Animações isoladas em GPU'] }
  };
  document.querySelectorAll('.cmp-diy-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cmp-diy-tabs button').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = data[btn.getAttribute('data-dim')];
      document.getElementById('diy-badge').textContent = d.db;
      document.getElementById('pro-badge').textContent = d.pb;
      document.getElementById('diy-list').innerHTML = d.dl.map((t) => '<li><span class="cmp-ico is-x">×</span><span>' + t + '</span></li>').join('');
      document.getElementById('pro-list').innerHTML = d.pl.map((t) => '<li><span class="cmp-ico is-ok">✓</span><span>' + t + '</span></li>').join('');
    });
  });
})();
</script>`;

    case 'cmp-bento-advantages':
      return `<!-- Composição Bento de Vantagens (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-bento-grid">
  <article class="cmp-bento-main">
    <span class="cmp-tag">INCLUSO NO PADRÃO</span>
    <div>
      <small>Oferta Principal</small>
      <h3>Tudo o que você recebe</h3>
      <ul class="cmp-list">
        <li><span class="cmp-ico is-ok">✓</span><span>Arquitetura GPU 60fps sem dependências</span></li>
        <li><span class="cmp-ico is-ok">✓</span><span>Acabamento Liquid Glass Dual-Theme</span></li>
        <li><span class="cmp-ico is-ok">✓</span><span>Código limpo copiável para qualquer projeto</span></li>
      </ul>
    </div>
    <button type="button" class="cmp-cta">Ativar Padrão Oficial →</button>
  </article>
  <div class="cmp-bento-side">
    <div class="cmp-mini"><span>× Eliminado</span><strong>Sem taxas ocultas</strong><p>Valor transparente sem cobranças extras.</p></div>
    <div class="cmp-mini"><span>× Eliminado</span><strong>Sem contratos presos</strong><p>Controle total sem dependência mensal.</p></div>
    <div class="cmp-mini"><span>× Eliminado</span><strong>Sem setups lentos</strong><p>Copie e publique em minutos.</p></div>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.cmp-bento-grid { width: 100%; max-width: 880px; display: grid; grid-template-columns: 1.15fr .85fr; gap: 14px; font-family: inherit; }
.cmp-bento-main { position: relative; border-radius: 18px; padding: 22px; background: ${t.compBg}; display: flex; flex-direction: column; justify-content: space-between; gap: 16px; isolation: isolate; }
.cmp-bento-main::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.peak} 36%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.cmp-tag { position: absolute; top: 16px; right: 16px; padding: 4px 9px; border-radius: 999px; font-size: 9.5px; font-weight: 700; background: ${t.textPrimary}; color: ${t.pageBg}; }
.cmp-bento-main h3 { margin: 2px 0 12px; font-size: 17px; color: ${t.textPrimary}; }
.cmp-bento-main small { font-size: 11px; color: ${t.textSecondary}; }
.cmp-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; font-size: 13px; color: ${t.textPrimary}; }
.cmp-list li { display: flex; gap: 9px; align-items: center; }
.cmp-ico.is-ok { width: 20px; height: 20px; border-radius: 999px; display: grid; place-items: center; background: ${t.isLight ? '#18181b' : 'rgba(255,255,255,.14)'}; color: #fff; font-size: 11px; flex-shrink: 0; }
.cmp-cta { align-self: flex-start; padding: 10px 18px; border-radius: 999px; border: 1.5px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font-family: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.cmp-bento-side { display: flex; flex-direction: column; gap: 10px; }
.cmp-mini { padding: 14px 16px; border-radius: 14px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.cmp-mini span { display: block; font-size: 11px; color: ${t.textSecondary}; margin-bottom: 2px; }
.cmp-mini strong { display: block; font-size: 13.5px; color: ${t.textPrimary}; }
.cmp-mini p { margin: 2px 0 0; font-size: 12px; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@media (max-width: 720px) { .cmp-bento-grid { grid-template-columns: 1fr; } }
</style>`;

    case 'cmp-parallel-journey':
      return `<!-- Trilha Paralela de Resultados (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-journey">
  <button type="button" class="cmp-jrow is-active" data-step="0">
    <strong>Semana 1</strong>
    <span class="is-x">× Ajustes manuais travados e layout genérico.</span>
    <span class="is-ok">✓ Identidade aplicada e primeira página no ar.</span>
  </button>
  <button type="button" class="cmp-jrow" data-step="1">
    <strong>Mês 1</strong>
    <span class="is-x">× Rejeição alta no mobile por peso de scripts.</span>
    <span class="is-ok">✓ Fluidez 60fps elevando retenção e cliques no CTA.</span>
  </button>
  <button type="button" class="cmp-jrow" data-step="2">
    <strong>Mês 3</strong>
    <span class="is-x">× Retrabalho constante a cada nova campanha.</span>
    <span class="is-ok">✓ Biblioteca modular replicável em minutos.</span>
  </button>
</section>

<style>
.cmp-journey { width: 100%; max-width: 880px; display: flex; flex-direction: column; gap: 8px; font-family: inherit; font-variant-numeric: tabular-nums; }
.cmp-jrow { width: 100%; text-align: left; font-family: inherit; border-radius: 14px; padding: 14px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: grid; grid-template-columns: 88px 1fr 1fr; gap: 12px; align-items: center; cursor: pointer; color: ${t.textSecondary}; font-size: 12.5px; }
.cmp-jrow.is-active { background: ${t.compBg}; border-color: ${t.borderStrong}; }
.cmp-jrow strong { color: ${t.textPrimary}; }
.cmp-jrow .is-ok { color: ${t.textPrimary}; font-weight: 500; }
@media (max-width: 720px) { .cmp-jrow { grid-template-columns: 1fr; gap: 6px; } }
</style>

<script>
document.querySelectorAll('.cmp-jrow').forEach((row) => {
  row.addEventListener('click', () => {
    document.querySelectorAll('.cmp-jrow').forEach((r) => r.classList.remove('is-active'));
    row.classList.add('is-active');
  });
});
</script>`;

    case 'cmp-pre-checkout-compact':
      return `<!-- Bloco Comparativo Compacto Pré-Checkout (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="cmp-compact">
  <div class="cmp-compact-cols">
    <div>
      <small>Continuar como está</small>
      <ul>
        <li>× Páginas genéricas sem confiança visual</li>
        <li>× Perda de leads no carregamento mobile</li>
        <li>× Horas perdidas ajustando código manual</li>
      </ul>
    </div>
    <div class="cmp-cdiv" aria-hidden="true"></div>
    <div class="is-right">
      <small>Desbloquear agora</small>
      <ul>
        <li>✓ Interface Liquid Glass com borda de 1.5px</li>
        <li>✓ Desempenho instantâneo em qualquer tela</li>
        <li>✓ Acesso imediato ao código limpo copiável</li>
      </ul>
    </div>
  </div>
  <div class="cmp-cfoot">
    <span>Decisão imediata · Garantia total de 7 dias</span>
    <button type="button">Garantir Padrão Oficial →</button>
  </div>
</section>

<style>
.cmp-compact { width: 100%; max-width: 820px; border-radius: 18px; padding: 20px; background: ${t.compBg}; border: 1.5px solid ${t.borderStrong}; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); font-family: inherit; }
.cmp-compact-cols { display: grid; grid-template-columns: 1fr 1px 1fr; gap: 18px; }
.cmp-cdiv { width: 1px; background: ${t.borderBase}; }
.cmp-compact small { display: block; font-size: 11px; color: ${t.textSecondary}; margin-bottom: 8px; }
.cmp-compact ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; color: ${t.textSecondary}; }
.cmp-compact .is-right ul { color: ${t.textPrimary}; font-weight: 500; }
.cmp-cfoot { margin-top: 16px; padding-top: 14px; border-top: 1px solid ${t.borderBase}; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; font-size: 12px; color: ${t.textSecondary}; }
.cmp-cfoot button { padding: 10px 18px; border-radius: 999px; border: 1.5px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font-family: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
@media (max-width: 720px) { .cmp-compact-cols { grid-template-columns: 1fr; } .cmp-cdiv { width: 100%; height: 1px; } }
</style>`;

    /* ======================================================================
       NAVEGAÇÃO HÍBRIDA (NAVBAR STICKY DESKTOP + DOCK INFERIOR MOBILE)
       ====================================================================== */
    case 'nav-hybrid-reflexo-dock':
    case 'nav-hybrid-liquid-dock':
    case 'nav-hybrid-editorial-dock':
    case 'nav-hybrid-cta-center-dock': {
      const isLiq = templateKey === 'nav-hybrid-liquid-dock';
      const isEd = templateKey === 'nav-hybrid-editorial-dock';
      const isCenter = templateKey === 'nav-hybrid-cta-center-dock';
      return `<!-- ${isLiq ? 'Navbar Liquid Glass + Dock Mobile' : isEd ? 'Barra Editorial + Dock Compacto Mobile' : isCenter ? 'Navbar Sticky + Dock Mobile c/ CTA Central' : 'Navbar Retrátil (Computador) + Dock Inferior (Celular)'} (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<header class="${isLiq ? 'navbar-liquid' : isEd ? 'navbar-editorial' : 'navbar-reflexo'}" id="navbar">
  <a href="#topo" class="nav-brand">SuaMarca</a>
  <nav class="nav-links">
    <a href="#bento" data-nav="bento">Componentes</a>
    <a href="#oferta" data-nav="oferta">Oferta</a>
    <a href="#depoimentos" data-nav="depoimentos">Provas</a>
  </nav>
  <button class="nav-cta" type="button">Começar</button>
</header>

<div class="mobile-dock-wrapper">
  <nav class="dock-navbar${isLiq ? ' is-liquid' : ''}${isEd ? ' is-editorial' : ''}" id="dockNavbar">
    <a href="#topo" class="dock-item active" data-section="topo" aria-label="Início">Início</a>
    <a href="#bento" class="dock-item" data-section="bento" aria-label="Bento">Bento</a>
    ${isCenter ? '<button class="dock-center-cta" type="button">Começar</button>' : ''}
    <a href="#oferta" class="dock-item" data-section="oferta" aria-label="Oferta">Oferta</a>
    <a href="#depoimentos" class="dock-item" data-section="depoimentos" aria-label="Provas">Provas</a>
    ${!isCenter ? '<span class="dock-divider" aria-hidden="true"></span>\n    <a href="#codigo" class="dock-item" data-section="codigo" aria-label="Código">Código</a>' : ''}
  </nav>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.navbar-reflexo, .navbar-liquid, .navbar-editorial {
  position: sticky; top: 14px; z-index: 60; width: 100%; max-width: 100%; margin: 0 auto;
  display: flex; align-items: center; justify-content: space-between;
  padding: 13px 20px; border-radius: ${isEd ? '14px' : '16px'};
  background: ${isLiq ? (t.isLight ? 'linear-gradient(135deg,rgba(255,255,255,.92),rgba(255,255,255,.7))' : 'linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.04))') : t.compBg};
  backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%);
  border: 1px solid ${t.borderStrong}; isolation: isolate;
  transition: max-width 0.42s cubic-bezier(0.22,1,0.36,1), padding 0.42s cubic-bezier(0.22,1,0.36,1), border-radius 0.42s cubic-bezier(0.22,1,0.36,1);
}
.navbar-reflexo::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 52%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.navbar-reflexo.is-scrolled, .navbar-liquid.is-scrolled { max-width: 580px; padding: 8px 12px 8px 18px; border-radius: 999px; }
.nav-brand { font-weight: 700; font-size: 14.5px; color: ${t.textPrimary}; text-decoration: none; letter-spacing: -0.02em; white-space: nowrap; }
.nav-links { display: flex; align-items: center; gap: 22px; }
.nav-links a { font-size: 13px; color: ${t.textSecondary}; text-decoration: none; transition: color 0.15s ease; }
.nav-links a:hover { color: ${t.textPrimary}; }
.nav-cta { padding: 8px 16px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-family: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.mobile-dock-wrapper { display: none; }
@media (max-width: 760px) {
  .navbar-reflexo, .navbar-liquid, .navbar-editorial { display: none; }
  .mobile-dock-wrapper { position: fixed; left: 0; right: 0; bottom: max(14px, env(safe-area-inset-bottom)); z-index: 80; display: flex; justify-content: center; padding: 0 12px; pointer-events: none; }
  .dock-navbar { pointer-events: auto; display: flex; align-items: center; gap: 3px; padding: 6px; border-radius: ${isEd ? '14px' : '999px'}; background: ${t.isLight ? 'rgba(255,255,255,.92)' : 'rgba(17,17,20,.9)'}; backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%); border: 1px solid ${t.borderStrong}; box-shadow: 0 14px 36px rgba(0,0,0,.35); max-width: calc(100vw - 24px); overflow-x: auto; scrollbar-width: none; }
  .dock-navbar::-webkit-scrollbar { display: none; }
  .dock-item { position: relative; font-size: 12px; font-weight: 500; color: ${t.textSecondary}; text-decoration: none; padding: 8px 12px; border-radius: 999px; white-space: nowrap; flex-shrink: 0; transition: color 0.18s ease, background 0.18s ease; }
  .dock-item.active { color: ${t.textPrimary}; background: ${t.surface2}; }
  .dock-item.active::after { content: ""; position: absolute; bottom: 3px; left: 50%; transform: translateX(-50%); width: 4px; height: 4px; border-radius: 50%; background: ${t.textPrimary}; }
  .dock-divider { width: 1px; height: 18px; background: ${t.borderStrong}; margin: 0 2px; flex-shrink: 0; }
  .dock-center-cta { padding: 8px 14px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-family: inherit; font-size: 12px; font-weight: 600; white-space: nowrap; cursor: pointer; flex-shrink: 0; }
}
</style>

<script>
const navbarEl = document.getElementById('navbar');
const dockLinks = document.querySelectorAll('.dock-item[data-section]');
function syncDockActive() {
  const scrollPos = window.scrollY + 140;
  dockLinks.forEach((link) => {
    const sec = document.getElementById(link.dataset.section);
    if (!sec) return;
    if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
      dockLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    }
  });
}
window.addEventListener('scroll', () => {
  if (navbarEl) navbarEl.classList.toggle('is-scrolled', window.scrollY > 40);
  syncDockActive();
}, { passive: true });
</script>`;
    }

    /* ======================================================================
       HEADLINES HERO COMPLETAS + VARIAÇÕES
       ====================================================================== */
    case 'hl-hero-gradient-reflexo':
      return `<!-- Headline (Hero) com Degradê Sutil + Botão Reflexo (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="hero-headline">
  <h1 class="hero-title">Interfaces escuras com reflexo de precisão</h1>
  <p class="headline-subtitle">Interfaces escuras com acabamento fosco granulado e bordas especulares.</p>
  <a href="#comecar" class="btn-reflexo">
    <span>Explorar plataforma</span>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
    </svg>
  </a>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.hero-headline { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 48px 16px; font-family: inherit; }
.hero-title { margin: 0; font-size: clamp(30px, 5.2vw, 52px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.12; max-width: 780px; background: ${t.isLight ? 'linear-gradient(180deg,#09090b 0%,#27272a 58%,#71717a 100%)' : 'linear-gradient(180deg,#ffffff 0%,#f4f4f5 52%,#a1a1aa 100%)'}; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.headline-subtitle { margin: 0; font-size: 15.5px; color: ${t.textSecondary}; max-width: 600px; line-height: 1.65; }
.btn-reflexo { position: relative; display: inline-flex; align-items: center; gap: 10px; padding: 13px 28px; border-radius: ${radius}; font-family: inherit; font-size: 14px; font-weight: 500; color: ${t.textPrimary}; background: ${t.compBg}; border: none; text-decoration: none; cursor: pointer; isolation: isolate; transition: background 0.25s ease, transform 0.2s ease; }
.btn-reflexo:hover { background: ${t.compBgHover}; transform: translateY(-1px); }
.btn-reflexo::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 52%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
</style>`;

    case 'hl-hero-badge-magnetic':
      return `<!-- Hero com Pílula de Status + Botão Magnético (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="hero-headline">
  <span class="hero-status-pill"><span class="hero-status-dot"></span> Nova geração v3.0 · 60fps GPU</span>
  <h1 class="hero-title">Design silencioso <span>que multiplica conversões.</span></h1>
  <p class="headline-subtitle">Componentes prontos com contraste cirúrgico, resposta imediata no toque e código limpo.</p>
  <a href="#comecar" class="btn-magnetic"><span>Começar gratuitamente →</span></a>
  <small class="hero-micro-note">Sem cartão de crédito · Implantação em 2 minutos</small>
</section>

<style>
.hero-headline { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 48px 16px; font-family: inherit; }
.hero-status-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; font-size: 12px; font-weight: 600; color: ${t.textSecondary}; }
.hero-status-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; }
.hero-title { margin: 0; font-size: clamp(30px, 5vw, 50px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.12; max-width: 780px; color: ${t.textPrimary}; }
.hero-title span { color: ${t.textSecondary}; font-weight: 500; }
.headline-subtitle { margin: 0; font-size: 15.5px; color: ${t.textSecondary}; max-width: 580px; line-height: 1.65; }
.btn-magnetic { padding: 14px 28px; border-radius: ${radius}; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-size: 14.5px; font-weight: 600; text-decoration: none; cursor: pointer; transition: transform 0.35s cubic-bezier(0.22,1,0.36,1); }
.btn-magnetic span { display: inline-block; transition: transform 0.35s cubic-bezier(0.22,1,0.36,1); pointer-events: none; }
.hero-micro-note { font-size: 12px; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('.btn-magnetic').forEach((btn) => {
  const lbl = btn.querySelector('span');
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.25;
    const y = (e.clientY - r.top - r.height / 2) * 0.25;
    btn.style.transform = \`translate3d(\${x}px, \${y}px, 0)\`;
    if (lbl) lbl.style.transform = \`translate3d(\${x * 0.4}px, \${y * 0.4}px, 0)\`;
  });
  btn.addEventListener('pointerleave', () => { btn.style.transform = ''; if (lbl) lbl.style.transform = ''; });
});
</script>`;

    case 'hl-hero-liquid-dual-cta':
      return `<!-- Hero Liquid Glass + Dupla Ação (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="hero-headline">
  <h1 class="hero-title">Arquitetura visual em <span class="hl-glass-chip">Liquid Glass</span> nativo.</h1>
  <p class="headline-subtitle">Camadas ópticas translúcidas com reflexo de borda 1.5px adaptadas aos modos Escuro e Claro.</p>
  <div class="hero-cta-row">
    <a href="#explorar" class="btn-apple-liquid"><span>Ver biblioteca</span></a>
    <a href="#demo" class="btn-sheen"><span>Assistir prévia</span></a>
  </div>
</section>

<style>
.hero-headline { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 48px 16px; font-family: inherit; }
.hero-title { margin: 0; font-size: clamp(28px, 4.8vw, 48px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.24; max-width: 780px; color: ${t.textPrimary}; }
.hl-glass-chip { display: inline-flex; padding: 2px 14px; border-radius: 999px; background: ${t.isLight ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.12)'}; border: 1px solid ${t.borderStrong}; backdrop-filter: blur(14px); }
.headline-subtitle { margin: 0; font-size: 15.5px; color: ${t.textSecondary}; max-width: 580px; line-height: 1.65; }
.hero-cta-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.btn-apple-liquid, .btn-sheen { padding: 13px 26px; border-radius: ${radius}; font-size: 14px; font-weight: 600; text-decoration: none; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; background: ${t.surface2}; }
.btn-apple-liquid { background: ${t.isLight ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.14)'}; backdrop-filter: blur(16px); }
</style>`;

    case 'hl-hero-spotlight-social':
      return `<!-- Hero Spotlight Interativo + Prova Social (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<section class="hero-headline" id="heroSpot">
  <div class="hl-spotlight-wrap"><span class="hl-spotlight-base">Ilumine cada seção da sua oferta.</span><span class="hl-spotlight-lit" aria-hidden="true">Ilumine cada seção da sua oferta.</span></div>
  <p class="headline-subtitle">Mova o cursor sobre o título para revelar o feixe focal com dupla órbita especular no CTA.</p>
  <a href="#assinar" class="btn-dual-beam"><span>Garantir acesso completo</span></a>
  <div class="hero-social-strip">+1.420 times já usam em produção</div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.hero-headline { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 48px 16px; font-family: inherit; }
.hl-spotlight-wrap { --hx: 50%; --hy: 50%; position: relative; font-size: clamp(28px, 5vw, 48px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.16; }
.hl-spotlight-base { color: ${t.textSecondary}; opacity: 0.38; }
.hl-spotlight-lit { position: absolute; inset: 0; color: ${t.textPrimary}; -webkit-mask-image: radial-gradient(110px circle at var(--hx) var(--hy), #000 15%, transparent 80%); mask-image: radial-gradient(110px circle at var(--hx) var(--hy), #000 15%, transparent 80%); pointer-events: none; }
.headline-subtitle { margin: 0; font-size: 15.5px; color: ${t.textSecondary}; max-width: 580px; line-height: 1.65; }
.btn-dual-beam { position: relative; padding: 13px 28px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; text-decoration: none; font-weight: 600; font-size: 14px; isolation: isolate; }
.btn-dual-beam::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), transparent 78%, ${t.peak} 94%, transparent 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; }
.hero-social-strip { font-size: 12.5px; color: ${t.textSecondary}; }
</style>

<script>
const hs = document.getElementById('heroSpot');
const wrap = hs?.querySelector('.hl-spotlight-wrap');
hs?.addEventListener('pointermove', (e) => {
  if (!wrap) return;
  const r = wrap.getBoundingClientRect();
  wrap.style.setProperty('--hx', (e.clientX - r.left) + 'px');
  wrap.style.setProperty('--hy', (e.clientY - r.top) + 'px');
});
</script>`;

    /* ======================================================================
       VARIAÇÕES DE RASPADINHA DIGITAL (CANVAS + TOUCH)
       ====================================================================== */
    case 'bonus-scratch-gold':
    case 'bonus-scratch-liquid':
    case 'bonus-scratch-coupon-bar': {
      const isGoldS = templateKey === 'bonus-scratch-gold';
      const isBarS = templateKey === 'bonus-scratch-coupon-bar';
      const code = isGoldS ? 'OURO30' : isBarS ? 'VIP25' : 'KITPRO';
      const title = isGoldS ? '30% OFF + Consultoria · OURO30' : isBarS ? 'VIP25 · 25% OFF' : 'Acesso Antecipado + Kit Pro';
      return `<!-- Raspadinha Canvas + Touch (${isGoldS ? 'Ouro 24k' : isBarS ? 'Barra Horizontal' : 'Liquid Glass'}) -->
<div class="bonus-scratch-wrap">
  <div class="bonus-scratch-stage${isBarS ? ' is-bar' : ''}">
    <div class="bonus-scratch-prize">
      <span class="scratch-kicker">${isGoldS ? 'Cupom VIP Ouro' : isBarS ? 'Cupom Secreto' : 'Liquid Glass Perk'}</span>
      <strong>${title}</strong>
      <button type="button" class="scratch-claim-btn" onclick="navigator.clipboard?.writeText('${code}');this.textContent='Copiado ✓'">Copiar ${code}</button>
    </div>
    <canvas class="bonus-scratch-canvas" width="360" height="${isBarS ? 64 : 132}"></canvas>
  </div>
</div>

<style>
.bonus-scratch-wrap { width: 100%; max-width: 390px; font-family: inherit; }
.bonus-scratch-stage { position: relative; height: ${isBarS ? '64px' : '132px'}; border-radius: 16px; overflow: hidden; background: ${t.compBg}; border: 1px solid ${isGoldS ? 'rgba(234,179,8,.45)' : t.borderStrong}; }
.bonus-scratch-prize { position: absolute; inset: 0; padding: 12px 16px; display: flex; flex-direction: ${isBarS ? 'row' : 'column'}; align-items: center; justify-content: ${isBarS ? 'space-between' : 'center'}; gap: 6px; text-align: center; }
.scratch-kicker { font-size: 11px; color: ${t.textSecondary}; }
.bonus-scratch-prize strong { font-size: 14.5px; color: ${t.textPrimary}; }
.scratch-claim-btn { padding: 7px 14px; border-radius: 999px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 11.5px; font-weight: 600; cursor: pointer; }
.bonus-scratch-canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; transition: opacity 0.4s ease; }
.bonus-scratch-canvas.is-revealed { opacity: 0; pointer-events: none; }
</style>

<script>
document.querySelectorAll('.bonus-scratch-canvas').forEach((canvas) => {
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  ${isGoldS ? "g.addColorStop(0,'#c79b3b');g.addColorStop(0.5,'#f4d97c');g.addColorStop(1,'#b58425');" : theme === 'light' ? "g.addColorStop(0,'#d4d4d8');g.addColorStop(0.5,'#f4f4f5');g.addColorStop(1,'#c4c4cb');" : "g.addColorStop(0,'#27272e');g.addColorStop(0.5,'#3a3a44');g.addColorStop(1,'#202026');"}
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ${isGoldS ? "'#3a2604'" : theme === 'light' ? "'#27272a'" : "'#e4e4e7'"};
  ctx.font = '600 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Arraste para raspar', canvas.width / 2, canvas.height / 2);
  let down = false, strokes = 0;
  const scratch = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(((cx - r.left) / r.width) * canvas.width, ((cy - r.top) / r.height) * canvas.height, 22, 0, Math.PI * 2); ctx.fill();
    if (++strokes % 6 === 0) {
      const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0; for (let i = 3; i < px.length; i += 32) if (px[i] < 40) cleared++;
      if (cleared / (px.length / 32) > 0.36) canvas.classList.add('is-revealed');
    }
  };
  canvas.addEventListener('pointerdown', (e) => { down = true; canvas.setPointerCapture(e.pointerId); scratch(e.clientX, e.clientY); });
  canvas.addEventListener('pointermove', (e) => { if (down) scratch(e.clientX, e.clientY); });
  canvas.addEventListener('pointerup', () => { down = false; });
});
</script>`;
    }

    case 'bonus-scratch-trio':
      return `<!-- Raspadinha Sorteio 3 Bilhetes (${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<div class="scratch-trio-grid">
  <div class="scratch-cell"><div><strong>15% OFF</strong><code>SORTE15</code></div><canvas class="trio-cv" width="130" height="104"></canvas></div>
  <div class="scratch-cell"><div><strong>+40% VIP</strong><code>PREMIO40</code></div><canvas class="trio-cv" width="130" height="104"></canvas></div>
  <div class="scratch-cell"><div><strong>Bônus Extra</strong><code>KITPRO</code></div><canvas class="trio-cv" width="130" height="104"></canvas></div>
</div>
<style>
.scratch-trio-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; max-width: 420px; font-family: inherit; }
.scratch-cell { position: relative; height: 104px; border-radius: 14px; overflow: hidden; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: grid; place-items: center; text-align: center; }
.scratch-cell strong { display: block; font-size: 13px; color: ${t.textPrimary}; }
.scratch-cell code { font-size: 10px; color: ${t.textSecondary}; }
.trio-cv { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; transition: opacity 0.35s ease; }
.trio-cv.is-revealed { opacity: 0; pointer-events: none; }
</style>
<script>
document.querySelectorAll('.trio-cv').forEach((cv) => {
  const ctx = cv.getContext('2d');
  ctx.fillStyle = ${theme === 'light' ? "'#d4d4d8'" : "'#2d2d35'"}; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = ${theme === 'light' ? "'#27272a'" : "'#e4e4e7'"}; ctx.font = '600 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Raspar', cv.width / 2, cv.height / 2);
  let down = false, s = 0;
  const draw = (cx, cy) => {
    const r = cv.getBoundingClientRect(); ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(((cx - r.left)/r.width)*cv.width, ((cy - r.top)/r.height)*cv.height, 16, 0, Math.PI*2); ctx.fill();
    if (++s % 5 === 0) {
      const px = ctx.getImageData(0,0,cv.width,cv.height).data; let c = 0;
      for (let i = 3; i < px.length; i += 32) if (px[i] < 40) c++;
      if (c / (px.length / 32) > 0.34) cv.classList.add('is-revealed');
    }
  };
  cv.addEventListener('pointerdown', (e) => { down = true; cv.setPointerCapture(e.pointerId); draw(e.clientX, e.clientY); });
  cv.addEventListener('pointermove', (e) => { if (down) draw(e.clientX, e.clientY); });
  cv.addEventListener('pointerup', () => { down = false; });
});
</script>`;

    /* ======================================================================
       VARIAÇÕES CARD LIQUID GLASS WHATSAPP CTA MAGNÉTICO
       ====================================================================== */
    case 'wa-offer-glass-dual-beam':
    case 'wa-offer-glass-concierge':
    case 'wa-offer-glass-benefit-unlock':
    case 'wa-offer-glass-minimal-float': {
      const ctaText =
        templateKey === 'wa-offer-glass-dual-beam'
          ? 'Iniciar atendimento prioritário'
          : templateKey === 'wa-offer-glass-concierge'
          ? 'Chamar Rafael no WhatsApp'
          : templateKey === 'wa-offer-glass-benefit-unlock'
          ? 'Resgatar Bônus no WhatsApp'
          : 'Abrir WhatsApp em 1 Clique';
      return `<!-- Card Liquid Glass WhatsApp (${ctaText}) -->
<section class="wa-offer-card is-liquid-glass">
  <div class="wa-offer-status"><span class="wa-dot"></span> Atendimento imediato online</div>
  <h3 class="wa-offer-title">Atendimento exclusivo <span>com condição especial ativa.</span></h3>
  <p class="wa-offer-desc">Inicie a conversa agora e receba <strong>diagnóstico personalizado + bônus de entrada</strong> sem formulários.</p>
  <button class="btn-magnetic" type="button" data-wa-href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20falar%20no%20WhatsApp."><span>${waGleamIcon(18)} <span>${ctaText}</span></span></button>
  <p class="wa-offer-avail">Resposta média em 2 min · Atendimento direto sem robôs</p>
</section>
<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.wa-offer-card.is-liquid-glass { position: relative; max-width: 560px; padding: 24px 20px; border-radius: 20px; background: ${t.isLight ? 'linear-gradient(135deg,rgba(255,255,255,.9),rgba(255,255,255,.68))' : 'linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.03))'}; backdrop-filter: blur(20px) saturate(155%); color: ${t.textPrimary}; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; isolation: isolate; font-family: inherit; }
.wa-offer-card.is-liquid-glass::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 68%, rgba(37,211,102,.68) 82%, ${t.peak} 92%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-offer-status { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; background: rgba(37,211,102,.09); border: 1px solid rgba(37,211,102,.25); font-size: 11px; font-weight: 600; }
.wa-dot { width: 7px; height: 7px; border-radius: 50%; background: #25D366; }
.wa-offer-title { margin: 0; font-size: 20px; line-height: 1.25; font-weight: 700; }
.wa-offer-title span { color: ${t.textSecondary}; font-weight: 500; }
.wa-offer-desc { margin: 0; font-size: 13px; line-height: 1.5; color: ${t.textSecondary}; max-width: 44ch; }
.btn-magnetic { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 14px 28px; font-family: inherit; font-size: 14.5px; font-weight: 700; color: #ffffff; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); border: none; border-radius: ${radius}; cursor: pointer; overflow: hidden; isolation: isolate; box-shadow: 0 12px 28px rgba(22,163,74,.38), inset 0 1px 0 rgba(255,255,255,.34); transition: transform 0.25s cubic-bezier(0.22,1,0.36,1), filter 0.2s ease, box-shadow 0.2s ease; }
.btn-magnetic:hover { filter: brightness(1.06); box-shadow: 0 16px 34px rgba(22,163,74,.48), inset 0 1px 0 rgba(255,255,255,.45); }
.btn-magnetic::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.25) 0%, rgba(255,255,255,.95) 25%, rgba(255,255,255,.15) 55%, rgba(255,255,255,.25) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.btn-magnetic::after { content: ""; position: absolute; top: 0; left: -40%; width: 38%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.32), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.btn-magnetic > span { display: inline-flex; align-items: center; gap: 8px; pointer-events: none; transition: transform 0.35s cubic-bezier(0.22,1,0.36,1); }
.wa-offer-avail { margin: 0; font-size: 11px; color: ${t.textSecondary}; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 55%, 100% { transform: translateX(260%) skewX(-20deg); } }
${WA_GLEAM_CSS}
</style>
<script>
document.querySelectorAll('.btn-magnetic').forEach((btn) => {
  const lbl = btn.querySelector('span');
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.26;
    const y = (e.clientY - r.top - r.height / 2) * 0.26;
    btn.style.transform = \`translate3d(\${x}px, \${y}px, 0)\`;
    if (lbl) lbl.style.transform = \`translate3d(\${x * 0.4}px, \${y * 0.4}px, 0)\`;
  });
  btn.addEventListener('pointerleave', () => { btn.style.transform = ''; if (lbl) lbl.style.transform = ''; });
  btn.addEventListener('click', () => { const u = btn.getAttribute('data-wa-href'); if (u) window.open(u, '_blank', 'noopener'); });
});
</script>`;
    }

    /* ======================================================================
       GARANTIAS 3D FLUTUANTES (ELEMENTO SOLTO SEM CARD)
       ====================================================================== */
    case 'g7-silver-floating':
    case 'g7-gold-30days': {
      const isGoldG = templateKey === 'g7-gold-30days';
      const labelTxt = isGoldG ? '30 DIAS' : '7 DIAS';
      return `<!-- Garantia ${labelTxt} 3D ${isGoldG ? 'Ouro' : 'Prata'} Flutuante (Elemento Solto sem Card) -->
<section class="g7-floating-unit" aria-label="Garantia incondicional de ${labelTxt.toLowerCase()}">
  <div class="g7-3d-zone" data-g7-zone>
    <div class="g7-levitate-rig">
      <div class="g7-text-3d">
        <span class="g7-layer g7-depth-5" aria-hidden="true">${labelTxt}</span>
        <span class="g7-layer g7-depth-4" aria-hidden="true">${labelTxt}</span>
        <span class="g7-layer g7-depth-3" aria-hidden="true">${labelTxt}</span>
        <span class="g7-layer g7-depth-2" aria-hidden="true">${labelTxt}</span>
        <span class="g7-layer g7-depth-1" aria-hidden="true">${labelTxt}</span>
        <span class="g7-layer g7-face">${labelTxt}</span>
      </div>
    </div>
    <div class="g7-floor-shadow" aria-hidden="true"></div>
  </div>
  <span class="g7-eyebrow">${isGoldG ? 'PROTEÇÃO ESTENDIDA' : 'GARANTIA INCONDICIONAL'}</span>
  <h3 class="g7-title">${isGoldG ? '30 dias para validar na prática' : 'Garantia blindada de 7 dias'}</h3>
  <p class="g7-desc">${isGoldG ? 'Aplique o método completo por um mês inteiro. Se não enxergar retorno claro, reembolsamos sem burocracia.' : 'Teste todo o acesso com risco zero. Se não for o que esperava, devolvemos 100% do seu investimento em até 7 dias.'}</p>
</section>

<style>
@property --g7-sheen-pos { syntax: '<percentage>'; initial-value: -40%; inherits: false; }
@keyframes g7Levitate { 0%, 100% { transform: translateY(0px) rotateX(8deg) rotateY(-6deg); } 50% { transform: translateY(-10px) rotateX(11deg) rotateY(6deg); } }
@keyframes g7ShadowPulse { 0%, 100% { transform: translateX(-50%) scaleX(1) scaleY(1); opacity: 0.45; } 50% { transform: translateX(-50%) scaleX(0.84) scaleY(0.85); opacity: 0.25; } }
@keyframes g7SheenSweep { 0%, 20% { --g7-sheen-pos: -40%; } 65%, 100% { --g7-sheen-pos: 145%; } }
.g7-floating-unit { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 12px 16px; background: transparent; border: none; user-select: none; font-family: inherit; }
.g7-3d-zone { position: relative; perspective: 900px; padding: 8px 24px 28px; touch-action: pan-y; }
.g7-levitate-rig { transform-style: preserve-3d; animation: g7Levitate 5.4s ease-in-out infinite; will-change: transform; }
.g7-text-3d { position: relative; display: inline-block; transform-style: preserve-3d; transition: transform 0.22s cubic-bezier(0.22,1,0.36,1); will-change: transform; }
.g7-layer { font-size: clamp(40px, 7vw, 68px); font-weight: 800; letter-spacing: -0.04em; line-height: 1; white-space: nowrap; display: block; }
.g7-depth-5, .g7-depth-4, .g7-depth-3, .g7-depth-2, .g7-depth-1 { position: absolute; top: 0; left: 0; pointer-events: none; }
.g7-depth-5 { color: ${isGoldG ? '#4a3508' : t.isLight ? '#9ca3af' : '#27272c'}; transform: translateZ(-10px) translateY(5px); }
.g7-depth-4 { color: ${isGoldG ? '#63480d' : t.isLight ? '#a1a1aa' : '#36363e'}; transform: translateZ(-8px) translateY(4px); }
.g7-depth-3 { color: ${isGoldG ? '#7e5d14' : t.isLight ? '#b4b4bd' : '#4a4a55'}; transform: translateZ(-6px) translateY(3px); }
.g7-depth-2 { color: ${isGoldG ? '#9c751d' : t.isLight ? '#c8c8d0' : '#636370'}; transform: translateZ(-4px) translateY(2px); }
.g7-depth-1 { color: ${isGoldG ? '#bc9028' : t.isLight ? '#dcdce2' : '#848494'}; transform: translateZ(-2px) translateY(1px); }
.g7-face { position: relative; transform: translateZ(0px); background: ${isGoldG ? 'linear-gradient(115deg,#9f741c 0%,#eab94b calc(var(--g7-sheen-pos) - 18%),#fff7d6 var(--g7-sheen-pos),#e5b343 calc(var(--g7-sheen-pos) + 18%),#986e17 100%)' : t.isLight ? 'linear-gradient(115deg,#27272a 0%,#52525b calc(var(--g7-sheen-pos) - 18%),#f4f4f5 var(--g7-sheen-pos),#52525b calc(var(--g7-sheen-pos) + 18%),#18181b 100%)' : 'linear-gradient(115deg,#8c8d94 0%,#cbccd3 calc(var(--g7-sheen-pos) - 18%),#ffffff var(--g7-sheen-pos),#d4d5dc calc(var(--g7-sheen-pos) + 18%),#888990 100%)'}; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 1px 0 rgba(255,255,255,.35)) drop-shadow(0 14px 20px rgba(0,0,0,.5)); animation: g7SheenSweep ${speed} ease-in-out infinite; }
.g7-floor-shadow { position: absolute; bottom: 6px; left: 50%; width: 160px; height: 18px; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(0,0,0,${t.isLight ? '.26' : '.72'}) 0%, transparent 72%); filter: blur(5px); animation: g7ShadowPulse 5.4s ease-in-out infinite; pointer-events: none; }
.g7-eyebrow { margin-top: 4px; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: ${t.textSecondary}; }
.g7-title { margin: 6px 0 8px; font-size: 18px; font-weight: 600; color: ${t.textPrimary}; letter-spacing: -0.02em; }
.g7-desc { margin: 0; max-width: 44ch; font-size: 13.5px; line-height: 1.6; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('[data-g7-zone]').forEach((zone) => {
  const txt = zone.querySelector('.g7-text-3d');
  if (!txt) return;
  zone.addEventListener('pointermove', (e) => {
    const r = zone.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    txt.style.transform = \`rotateX(\${(-y * 26).toFixed(2)}deg) rotateY(\${(x * 26).toFixed(2)}deg)\`;
  });
  zone.addEventListener('pointerleave', () => { txt.style.transform = ''; });
});
</script>`;
    }

    case 'g7-liquid-shield':
    case 'g7-14days-titanium':
    case 'g7-instant-refund-coin': {
      const isShield = templateKey === 'g7-liquid-shield';
      const isCoin = templateKey === 'g7-instant-refund-coin';
      return `<!-- Garantia 3D Flutuante (${isShield ? 'Escudo Liquid Glass' : isCoin ? 'Medalhão 3D Giratório' : 'Titânio 14 Dias'}) -->
<section class="g7-floating-unit">
  <div class="g7-3d-zone" data-g7-zone>
    <div class="g7-levitate-rig">
      <div class="g7-emblem-3d" ${isCoin ? 'onclick="this.classList.toggle(\'is-flipped\')" style="cursor:pointer"' : ''}>
        <strong>${isShield ? '✓ 7D' : isCoin ? '100%' : '14 DIAS'}</strong>
        <span>${isShield ? 'RISCO ZERO' : isCoin ? 'REEMBOLSO' : 'GARANTIDO'}</span>
      </div>
    </div>
    <div class="g7-floor-shadow" aria-hidden="true"></div>
  </div>
  <span class="g7-eyebrow">${isShield ? 'SELO LIQUID GLASS 3D' : isCoin ? 'CLIQUE NO MEDALHÃO' : 'GARANTIA TITÂNIO'}</span>
  <h3 class="g7-title">${isShield ? 'Risco zero na sua contratação' : isCoin ? 'Reembolso imediato e transparente' : '14 dias de teste irrestrito'}</h3>
  <p class="g7-desc">${isShield ? 'Compra protegida com reembolso automático em 1 clique dentro do prazo legal.' : isCoin ? 'Devolução integral sem ligações, formulários ou perguntas.' : 'Duas semanas completas para explorar tudo sem nenhum risco financeiro.'}</p>
</section>
<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes g7Levitate { 0%, 100% { transform: translateY(0px) rotateX(8deg) rotateY(-5deg); } 50% { transform: translateY(-10px) rotateX(10deg) rotateY(5deg); } }
.g7-floating-unit { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 12px 16px; font-family: inherit; }
.g7-3d-zone { position: relative; perspective: 900px; padding: 10px 24px 28px; }
.g7-levitate-rig { transform-style: preserve-3d; animation: g7Levitate 5.4s ease-in-out infinite; }
.g7-emblem-3d { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 18px 28px; border-radius: ${isCoin ? '999px' : '22px'}; background: ${isShield ? (t.isLight ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.12)') : t.compBg}; backdrop-filter: blur(18px); color: ${t.textPrimary}; transition: transform 0.35s cubic-bezier(0.22,1,0.36,1); isolation: isolate; }
.g7-emblem-3d.is-flipped { transform: rotateY(360deg); }
.g7-emblem-3d::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.peak} 32%, ${t.borderBase} 65%, ${t.secondary} 85%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; }
.g7-emblem-3d strong { font-size: 28px; font-weight: 800; letter-spacing: -0.04em; }
.g7-emblem-3d span { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; color: ${t.textSecondary}; }
.g7-floor-shadow { position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%); width: 130px; height: 16px; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(0,0,0,.5) 0%, transparent 72%); filter: blur(5px); pointer-events: none; }
.g7-eyebrow { font-size: 11px; font-weight: 600; letter-spacing: 0.14em; color: ${t.textSecondary}; }
.g7-title { margin: 6px 0 8px; font-size: 18px; font-weight: 600; color: ${t.textPrimary}; }
.g7-desc { margin: 0; max-width: 42ch; font-size: 13.5px; color: ${t.textSecondary}; }
</style>
<script>
document.querySelectorAll('[data-g7-zone]').forEach((zone) => {
  const emb = zone.querySelector('.g7-emblem-3d');
  if (!emb) return;
  zone.addEventListener('pointermove', (e) => {
    const r = zone.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    emb.style.transform = \`rotateX(\${(-y * 24).toFixed(2)}deg) rotateY(\${(x * 24).toFixed(2)}deg)\`;
  });
  zone.addEventListener('pointerleave', () => { emb.style.transform = ''; });
});
</script>`;
    }


    /* ========================================================================
       ROLAGEM (12 COMPONENTES)
       ======================================================================== */
    case 'scroll-lenis-smooth': {
      const dur = parseFloat(config.speed ?? '1.4') || 1.4;
      return `<!-- Rolagem Suave com Inércia (Lenis Smooth Scroll) -->
<link rel="stylesheet" href="https://unpkg.com/lenis@1.1.18/dist/lenis.css" />
<script src="https://unpkg.com/lenis@1.1.18/dist/lenis.min.js"></script>

<style>
html.lenis, html.lenis body { height: auto; }
.lenis.lenis-smooth { scroll-behavior: auto !important; }
.lenis.lenis-smooth [data-lenis-prevent] { overscroll-behavior: contain; }
.lenis.lenis-stopped { overflow: hidden; }
</style>

<script>
(() => {
  if (typeof Lenis === 'undefined') return;
  const lenis = new Lenis({
    duration: ${dur},
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5
  });
  window.lenis = lenis;

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          lenis.scrollTo(targetElement, { offset: -60, duration: ${dur} });
        }
      }
    });
  });
})();
</script>`;
    }

    case 'scroll-velocity-glint': {
      const baseDur = parseFloat(config.speed ?? '3.6') || 3.6;
      const sens = intensity === 'strong' ? 0.34 : intensity === 'subtle' ? 0.14 : 0.22;
      return `<!-- Reflexo na Borda Reativo à Velocidade do Scroll (Velocity-Reactive Glint) -->
<div class="velocity-card">
  <span>DÍNAMO ESPECULAR</span>
  <strong>Borda reativa ao ritmo do scroll</strong>
  <p>Quanto mais rápido o usuário rola, mais veloz o feixe luminoso gira.</p>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
:root { --glint-duration: ${baseDur}s; }
.velocity-card {
  position: relative;
  max-width: 360px;
  padding: 20px;
  border-radius: 16px;
  background: ${t.compBg};
  color: ${t.textPrimary};
  display: flex;
  flex-direction: column;
  gap: 6px;
  isolation: isolate;
}
.velocity-card::before {
  content: "";
  position: absolute;
  inset: -1.5px;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--angulo-reflexo),
    ${t.borderBase} 0%,
    ${t.borderBase} 72%,
    ${t.peak} 88%,
    ${t.borderBase} 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: girar-reflexo var(--glint-duration, ${baseDur}s) linear infinite;
}
.velocity-card span { font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.velocity-card p { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.5; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
(() => {
  let targetBoost = 0, currentBoost = 0, lastY = window.scrollY;
  if (typeof window.lenis !== 'undefined') {
    window.lenis.on('scroll', ({ velocity }) => {
      targetBoost = Math.min(8, Math.abs(velocity) * ${sens});
    });
  } else {
    window.addEventListener('scroll', () => {
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      targetBoost = Math.min(8, Math.max(targetBoost, dy * ${sens}));
    }, { passive: true });
  }
  const updateSpecularVelocity = () => {
    currentBoost += (targetBoost - currentBoost) * 0.1;
    targetBoost *= 0.9;
    const dynamicDuration = Math.max(0.85, ${baseDur} / (1 + currentBoost));
    document.documentElement.style.setProperty('--glint-duration', dynamicDuration.toFixed(2) + 's');
    requestAnimationFrame(updateSpecularVelocity);
  };
  requestAnimationFrame(updateSpecularVelocity);
})();
</script>`;
    }

    case 'scroll-specular-progress':
      return `<!-- Barra de Progresso de Leitura Especular (Specular Top Progress) -->
<div class="scroll-specular-bar" aria-hidden="true">
  <span class="scroll-specular-fill" id="scrollSpecularFill"></span>
</div>

<style>
.scroll-specular-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: ${t.borderBase};
  z-index: 90;
  pointer-events: none;
}
.scroll-specular-fill {
  display: block;
  height: 100%;
  width: 100%;
  transform-origin: left center;
  transform: scaleX(0);
  background: linear-gradient(90deg, ${t.secondary} 0%, ${t.peak} 100%);
  box-shadow: 0 0 12px ${t.peak};
  will-change: transform;
}
</style>

<script>
(() => {
  const fill = document.getElementById('scrollSpecularFill');
  if (!fill) return;
  const updateBar = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    fill.style.transform = 'scaleX(' + progress + ')';
  };
  window.addEventListener('scroll', updateBar, { passive: true });
  window.addEventListener('resize', updateBar, { passive: true });
  updateBar();
})();
</script>`;

    case 'scroll-blur-reveal': {
      const blurPx = intensity === 'strong' ? '10px' : intensity === 'subtle' ? '3px' : '6px';
      const dur = config.speed ?? '0.7s';
      return `<!-- Revelação Cinematográfica com Desfoque (Blur-to-Sharp Stagger Reveal) -->
<div class="reveal-grid">
  <div class="reveal-card" data-reveal style="--reveal-delay: 0ms;">Card 01</div>
  <div class="reveal-card" data-reveal style="--reveal-delay: 90ms;">Card 02</div>
  <div class="reveal-card" data-reveal style="--reveal-delay: 180ms;">Card 03</div>
</div>

<style>
.reveal-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.reveal-card { padding: 20px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-weight: 600; }
[data-reveal] {
  opacity: 0;
  transform: translateY(24px) scale(0.985);
  filter: blur(${blurPx});
  transition:
    opacity ${dur} cubic-bezier(0.22, 1, 0.36, 1),
    transform ${dur} cubic-bezier(0.22, 1, 0.36, 1),
    filter ${dur} cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: var(--reveal-delay, 0ms);
  will-change: opacity, transform, filter;
}
[data-reveal].is-visible {
  opacity: 1;
  transform: translateY(0) scale(1);
  filter: blur(0);
}
@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; transform: none; filter: none; transition: none; }
}
</style>

<script>
(() => {
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  targets.forEach((el) => observer.observe(el));
})();
</script>`;
    }

    case 'scroll-horizontal-track':
      return `<!-- Galeria Horizontal Guiada por Rolagem Vertical (Sticky Horizontal Track) -->
<section class="h-scroll-section" id="hScrollSection">
  <div class="h-scroll-sticky">
    <div class="h-scroll-header">
      <span class="section-eyebrow">EXPLORAÇÃO GUIADA</span>
      <h2>Etapas do Ecossistema</h2>
    </div>
    <div class="h-scroll-track" id="hScrollTrack">
      <article class="h-scroll-card">
        <span>01</span>
        <h3>Tokens Calibrados</h3>
        <p>Superfícies foscas com contraste calibrado para leitura prolongada.</p>
      </article>
      <article class="h-scroll-card">
        <span>02</span>
        <h3>Bordas Especulares</h3>
        <p>Reflexo cônico animado com mask-composite sem pesar na renderização.</p>
      </article>
      <article class="h-scroll-card">
        <span>03</span>
        <h3>Física de Rolagem</h3>
        <p>Inércia suave sincronizada com navegação responsiva desktop e mobile.</p>
      </article>
      <article class="h-scroll-card">
        <span>04</span>
        <h3>Conversão Tátil</h3>
        <p>Raspadinha, voucher 3D e botões magnéticos prontos para produção.</p>
      </article>
    </div>
  </div>
</section>

<style>
.h-scroll-section { position: relative; height: 260vh; }
.h-scroll-sticky {
  position: sticky; top: 0; height: 100vh;
  display: flex; flex-direction: column; justify-content: center; gap: 28px; overflow: hidden;
}
.section-eyebrow { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.h-scroll-header h2 { margin: 4px 0 0; font-size: clamp(22px, 3.2vw, 30px); color: ${t.textPrimary}; }
.h-scroll-track { display: flex; gap: 18px; will-change: transform; }
.h-scroll-card {
  flex: 0 0 320px; padding: 24px; border-radius: ${config.radius ?? '18px'};
  background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary};
  display: flex; flex-direction: column; gap: 10px;
}
.h-scroll-card span { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: ${t.textSecondary}; }
.h-scroll-card h3 { margin: 0; font-size: 17px; }
.h-scroll-card p { margin: 0; font-size: 13.5px; color: ${t.textSecondary}; line-height: 1.55; }
@media (max-width: 768px) {
  .h-scroll-section { height: auto; padding: 32px 0; }
  .h-scroll-sticky { position: static; height: auto; }
  .h-scroll-track { overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; }
  .h-scroll-card { flex: 0 0 82%; scroll-snap-align: start; }
}
</style>

<script>
(() => {
  const section = document.getElementById('hScrollSection');
  const track = document.getElementById('hScrollTrack');
  if (!section || !track) return;
  const updateHorizontalScroll = () => {
    if (window.innerWidth <= 768) { track.style.transform = ''; return; }
    const rect = section.getBoundingClientRect();
    const scrollableDistance = section.offsetHeight - window.innerHeight;
    if (scrollableDistance <= 0) return;
    const progress = Math.min(1, Math.max(0, -rect.top / scrollableDistance));
    const maxTranslate = Math.max(0, track.scrollWidth - section.clientWidth);
    track.style.transform = 'translate3d(' + (-progress * maxTranslate).toFixed(1) + 'px, 0, 0)';
  };
  window.addEventListener('scroll', updateHorizontalScroll, { passive: true });
  window.addEventListener('resize', updateHorizontalScroll, { passive: true });
  updateHorizontalScroll();
})();
</script>`;

    case 'scroll-top-ring':
      return `<!-- Botão "Voltar ao Topo" com Anel de Progresso (Scroll-to-Top Ring) -->
<button type="button" class="scroll-top-ring" id="scrollTopRing" aria-label="Voltar ao topo">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
    <path d="M12 19V5"/>
    <path d="m5 12 7-7 7 7"/>
  </svg>
</button>

<style>
.scroll-top-ring {
  --scroll-pct: 0%;
  position: fixed; left: 20px; bottom: 20px; z-index: 60;
  width: 46px; height: 46px; border-radius: 50%; border: none;
  background: ${t.compBg}; color: ${t.textPrimary};
  display: grid; place-items: center; cursor: pointer; isolation: isolate;
  opacity: 0; transform: translateY(14px) scale(0.92); pointer-events: none;
  box-shadow: 0 14px 30px -8px rgba(0, 0, 0, ${t.isLight ? '0.18' : '0.8'});
  transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.scroll-top-ring.is-visible { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
.scroll-top-ring::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from 0deg, ${t.peak} var(--scroll-pct), ${t.borderBase} var(--scroll-pct));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
}
.scroll-top-ring:hover { transform: translateY(-2px); }
@media (max-width: 768px) {
  .scroll-top-ring { left: 16px; bottom: calc(84px + env(safe-area-inset-bottom, 0px)); }
}
</style>

<script>
(() => {
  const btn = document.getElementById('scrollTopRing');
  if (!btn) return;
  const syncRing = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    btn.style.setProperty('--scroll-pct', pct.toFixed(1) + '%');
    btn.classList.toggle('is-visible', window.scrollY > 320);
  };
  btn.addEventListener('click', () => {
    if (typeof window.lenis !== 'undefined') window.lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', syncRing, { passive: true });
  syncRing();
})();
</script>`;

    case 'scroll-text-fill':
      return `<!-- Texto com Iluminação Progressiva na Leitura (Scroll Text Fill) -->
<section class="scroll-text-section" id="scrollTextSection">
  <div class="scroll-text-sticky">
    <p class="scroll-text-reveal" id="scrollTextReveal">
      Interfaces escuras ganham profundidade real quando cada palavra acende no ritmo exato da leitura.
    </p>
  </div>
</section>

<style>
.scroll-text-section { position: relative; min-height: 180vh; }
.scroll-text-sticky {
  position: sticky; top: 0; height: 100vh;
  display: grid; place-items: center; padding: 32px 20px;
}
.scroll-text-reveal {
  max-width: 24ch; margin: 0;
  font-size: clamp(28px, 4.5vw, 48px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.22;
  color: ${t.textPrimary};
}
.scroll-text-reveal span { opacity: 0.22; transition: opacity 0.12s linear; }
</style>

<script>
(() => {
  const section = document.getElementById('scrollTextSection');
  const textEl = document.getElementById('scrollTextReveal');
  if (!section || !textEl) return;
  const words = textEl.textContent.trim().split(/\\s+/);
  textEl.innerHTML = words.map((w) => '<span>' + w + ' </span>').join('');
  const spans = Array.from(textEl.querySelectorAll('span'));

  const update = () => {
    const rect = section.getBoundingClientRect();
    const total = Math.max(1, section.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / total));
    spans.forEach((span, idx) => {
      const start = idx / spans.length;
      const end = (idx + 1.4) / spans.length;
      const local = Math.min(1, Math.max(0, (p - start) / Math.max(0.01, end - start)));
      span.style.opacity = (0.22 + local * 0.78).toFixed(2);
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
</script>`;

    case 'scroll-parallax-layers':
      return `<!-- Parallax em Camadas Profundas (Multi-Layer Scroll Parallax) -->
<section class="parallax-stage" id="parallaxStage">
  <div class="plx-layer plx-back" data-parallax-speed="-0.16">CAMADA 01 · BASE FOSCA</div>
  <div class="plx-layer plx-card" data-parallax-speed="0.12">
    <span>CAMADA 02 · VITRINE</span>
    <h3>Parallax 60fps</h3>
    <p>Deslocamento em profundidade com translate3d puro.</p>
  </div>
  <div class="plx-layer plx-badge" data-parallax-speed="0.28">+28% profundidade</div>
</section>

<style>
.parallax-stage {
  position: relative; min-height: 440px; padding: 64px 20px; border-radius: ${config.radius ?? '16px'};
  background: ${t.pageBg}; border: 1px solid ${t.borderBase};
  display: grid; place-items: center; overflow: hidden;
}
.plx-layer { will-change: transform; }
.plx-back {
  position: absolute; top: 32px; left: 28px; padding: 8px 12px; border-radius: 10px;
  background: ${t.surface2}; border: 1px solid ${t.borderBase};
  font-family: 'JetBrains Mono', monospace; font-size: 11px; color: ${t.textSecondary};
}
.plx-card {
  position: relative; z-index: 2; max-width: 320px; padding: 22px;
  border-radius: ${config.radius ?? '16px'}; background: ${t.compBg}; border: 1px solid ${t.borderStrong};
  color: ${t.textPrimary};
}
.plx-card span { font-size: 10.5px; color: ${t.textSecondary}; font-family: monospace; }
.plx-card h3 { margin: 6px 0; font-size: 18px; }
.plx-card p { margin: 0; font-size: 13px; color: ${t.textSecondary}; }
.plx-badge {
  position: absolute; right: 28px; bottom: 32px; z-index: 3; padding: 7px 14px; border-radius: 999px;
  background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 12px; font-weight: 700;
}
</style>

<script>
(() => {
  const layers = document.querySelectorAll('[data-parallax-speed]');
  if (!layers.length) return;
  let ticking = false;
  const render = () => {
    ticking = false;
    const vh = window.innerHeight;
    layers.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const centerOffset = (rect.top + rect.height / 2) - vh / 2;
      const speed = parseFloat(el.dataset.parallaxSpeed || '0');
      el.style.transform = 'translate3d(0, ' + (centerOffset * speed).toFixed(1) + 'px, 0)';
    });
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(render); }
  }, { passive: true });
  render();
})();
</script>`;

    case 'scroll-scale-frame':
      return `<!-- Zoom Cinematográfico de Vitrine (Scroll Scale-to-Frame Hero) -->
<section class="scale-frame-section" id="scaleFrameSection">
  <div class="scale-frame-sticky">
    <div class="scale-frame-card" id="scaleFrameCard">
      <span>ENQUADRAMENTO DINÂMICO</span>
      <h2>Vitrine em Expansão</h2>
      <p>De janela compacta até o enquadramento completo no centro da tela.</p>
    </div>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.scale-frame-section { position: relative; height: 210vh; }
.scale-frame-sticky { position: sticky; top: 0; height: 100vh; display: grid; place-items: center; padding: 24px; }
.scale-frame-card {
  position: relative; width: 100%; max-width: 960px; min-height: 360px; padding: 36px;
  border-radius: 26px; background: ${t.compBg}; color: ${t.textPrimary};
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px;
  transform: scale(0.83); will-change: transform, border-radius; isolation: isolate;
}
.scale-frame-card::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
  animation: girar-reflexo 4.2s linear infinite;
}
.scale-frame-card span { font-size: 11px; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.scale-frame-card h2 { margin: 0; font-size: clamp(24px, 4vw, 38px); }
.scale-frame-card p { margin: 0; color: ${t.textSecondary}; max-width: 44ch; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
</style>

<script>
(() => {
  const sec = document.getElementById('scaleFrameSection');
  const card = document.getElementById('scaleFrameCard');
  if (!sec || !card) return;
  const update = () => {
    const rect = sec.getBoundingClientRect();
    const total = Math.max(1, sec.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / total));
    card.style.transform = 'scale(' + (0.83 + p * 0.17).toFixed(3) + ')';
    card.style.borderRadius = Math.round(26 - p * 14) + 'px';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
</script>`;

    case 'scroll-sticky-narrative':
      return `<!-- Narrativa Split com Card Fixo (Sticky Split Storytelling) -->
<section class="split-story-grid" id="splitStory">
  <div class="split-story-steps">
    <article class="story-step is-active" data-step="0">
      <span>PASSO 01</span>
      <h3>Arquitetura Fosca</h3>
      <p>Blocos de alto contraste com hierarquia de leitura calibrada.</p>
    </article>
    <article class="story-step" data-step="1">
      <span>PASSO 02</span>
      <h3>Borda Especular 1.5px</h3>
      <p>Feixe contínuo destaca o painel fixo durante a leitura.</p>
    </article>
    <article class="story-step" data-step="2">
      <span>PASSO 03</span>
      <h3>Fechamento Guiado</h3>
      <p>Cada etapa transforma o showcase lateral sincronizado ao scroll.</p>
    </article>
  </div>
  <div class="split-story-sticky">
    <div class="story-showcase" id="storyShowcase">
      <span id="storyTag">SHOWCASE 01</span>
      <h3 id="storyTitle">Arquitetura Fosca</h3>
      <p id="storyDesc">Blocos de alto contraste com hierarquia de leitura calibrada.</p>
    </div>
  </div>
</section>

<style>
.split-story-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: start; }
.split-story-steps { display: flex; flex-direction: column; gap: 40vh; padding: 12vh 0; }
.story-step {
  padding: 20px; border-radius: ${config.radius ?? '16px'}; background: ${t.surface2};
  border: 1px solid ${t.borderBase}; opacity: 0.45; transition: opacity 0.25s ease, border-color 0.25s ease;
}
.story-step.is-active { opacity: 1; background: ${t.compBg}; border-color: ${t.borderStrong}; }
.split-story-sticky { position: sticky; top: 96px; }
.story-showcase {
  padding: 28px; border-radius: ${config.radius ?? '16px'}; background: ${t.compBg};
  border: 1.5px solid ${t.borderStrong}; color: ${t.textPrimary};
}
@media (max-width: 768px) {
  .split-story-grid { grid-template-columns: 1fr; }
  .split-story-steps { gap: 16px; padding: 0; }
  .split-story-sticky { position: static; }
}
</style>

<script>
(() => {
  const steps = Array.from(document.querySelectorAll('#splitStory .story-step'));
  const titleEl = document.getElementById('storyTitle');
  const descEl = document.getElementById('storyDesc');
  const tagEl = document.getElementById('storyTag');
  if (!steps.length || !titleEl) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      steps.forEach((s) => s.classList.remove('is-active'));
      entry.target.classList.add('is-active');
      const idx = Number(entry.target.dataset.step || 0) + 1;
      tagEl.textContent = 'SHOWCASE 0' + idx;
      titleEl.textContent = entry.target.querySelector('h3')?.textContent || '';
      descEl.textContent = entry.target.querySelector('p')?.textContent || '';
    });
  }, { threshold: 0.6 });
  steps.forEach((s) => obs.observe(s));
})();
</script>`;

    case 'scroll-chapter-spy': {
      const blurVal = intensity === 'strong' ? '22px' : intensity === 'subtle' ? '12px' : '18px';
      return `<!-- Índice Flutuante de Capítulos (Scroll Chapter Spy Liquid Pill) -->
<nav class="chapter-spy-pill" id="chapterSpyPill" aria-label="Capítulos da página">
  <a href="#cap-intro" class="spy-link is-active">Intro</a>
  <a href="#cap-motor" class="spy-link">Motor</a>
  <a href="#cap-prova" class="spy-link">Prova</a>
  <a href="#cap-oferta" class="spy-link">Oferta</a>
</nav>

<style>
.chapter-spy-pill {
  position: fixed; top: 18px; left: 50%; transform: translateX(-50%); z-index: 70;
  display: inline-flex; align-items: center; gap: 4px; padding: 5px; border-radius: 999px;
  background: ${t.isLight ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.1)'};
  backdrop-filter: blur(${blurVal}) saturate(185%); -webkit-backdrop-filter: blur(${blurVal}) saturate(185%);
  border: 1px solid ${t.borderStrong}; box-shadow: 0 12px 28px rgba(0, 0, 0, ${t.isLight ? '0.1' : '0.35'});
}
.spy-link {
  padding: 6px 13px; border-radius: 999px; text-decoration: none;
  font-size: 12px; font-weight: 600; color: ${t.textSecondary};
  transition: background-color 0.2s ease, color 0.2s ease;
}
.spy-link.is-active { background: ${t.textPrimary}; color: ${t.pageBg}; }
</style>

<script>
(() => {
  const links = Array.from(document.querySelectorAll('#chapterSpyPill .spy-link'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!sections.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach((s) => obs.observe(s));
})();
</script>`;
    }

    case 'scroll-mask-wipe':
      return `<!-- Revelação por Cortina / Máscara (Scroll Mask Wipe Reveal) -->
<section class="mask-wipe-section" id="maskWipeSection">
  <div class="mask-wipe-sticky">
    <div class="mask-wipe-shell">
      <div class="mask-wipe-revealed" id="maskWipeRevealed">
        <span>INTERIOR REVELADO</span>
        <h3>Interface Desbloqueada</h3>
        <p>Cortina suave via clip-path inset sincronizada à posição de rolagem.</p>
      </div>
    </div>
  </div>
</section>

<style>
.mask-wipe-section { position: relative; height: 200vh; }
.mask-wipe-sticky { position: sticky; top: 0; height: 100vh; display: grid; place-items: center; padding: 20px; }
.mask-wipe-shell {
  position: relative; width: 100%; max-width: 720px; height: 340px;
  border-radius: ${config.radius ?? '16px'}; background: ${t.surface2}; border: 1px solid ${t.borderBase}; overflow: hidden;
}
.mask-wipe-revealed {
  position: absolute; inset: 0; padding: 32px; background: ${t.compBg}; color: ${t.textPrimary};
  border: 1px solid ${t.borderStrong}; border-radius: ${config.radius ?? '16px'};
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 8px;
  clip-path: inset(78% 0% 0% 0%); will-change: clip-path;
}
.mask-wipe-revealed span { font-size: 11px; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.mask-wipe-revealed p { margin: 0; color: ${t.textSecondary}; }
</style>

<script>
(() => {
  const sec = document.getElementById('maskWipeSection');
  const box = document.getElementById('maskWipeRevealed');
  if (!sec || !box) return;
  const update = () => {
    const rect = sec.getBoundingClientRect();
    const total = Math.max(1, sec.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / total));
    const insetTop = Math.round((1 - p) * 78);
    box.style.clipPath = 'inset(' + insetTop + '% 0% 0% 0%)';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
</script>`;

    /* ========================================================================
       GARANTIAS & RISCO ZERO (10 COMPONENTES)
       ======================================================================== */
    case 'rz-specular-emblem':
      return `<!-- Emblema Especular de Garantia (7 / 15 / 30 Dias) -->
<section class="rz-emblem-card" data-rz-emblem>
  <div class="rz-period-switch" role="tablist" aria-label="Prazo de garantia">
    <button type="button" class="rz-period-btn is-active" data-days="07" data-tag="GARANTIA INCONDICIONAL" data-title="7 dias para testar sem risco" data-desc="Explore cada recurso com tranquilidade. Se não fizer sentido para você, devolvemos 100% em 1 clique.">7 dias</button>
    <button type="button" class="rz-period-btn" data-days="15" data-tag="PROTEÇÃO ESTENDIDA" data-title="15 dias de validação completa" data-desc="Duas semanas inteiras para aplicar no seu projeto. Reembolso integral direto na sua conta sem perguntas.">15 dias</button>
    <button type="button" class="rz-period-btn" data-days="30" data-tag="COMPROMISSO MÁXIMO" data-title="30 dias de risco zero garantido" data-desc="Um mês completo para comprovar resultados reais na prática. Caso não supere suas expectativas, estorno total.">30 dias</button>
  </div>
  <div class="rz-medallion" aria-hidden="true">
    <span class="rz-medallion-num" data-rz-num>07</span>
    <span class="rz-medallion-unit">DIAS</span>
  </div>
  <span class="rz-eyebrow" data-rz-tag>GARANTIA INCONDICIONAL</span>
  <h3 class="rz-heading" data-rz-title>7 dias para testar sem risco</h3>
  <p class="rz-copy" data-rz-desc>Explore cada recurso com tranquilidade. Se não fizer sentido para você, devolvemos 100% em 1 clique.</p>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.rz-emblem-card {
  position: relative; width: 100%; max-width: 440px; padding: 24px 20px; border-radius: ${radius};
  background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  display: flex; flex-direction: column; align-items: center; text-align: center; isolation: isolate;
}
.rz-emblem-card::before, .rz-medallion::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 68%, ${t.peak} 85%, ${t.secondary} 94%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  animation: girar-reflexo ${speed} linear infinite; pointer-events: none;
}
.rz-period-switch { display: inline-flex; padding: 3px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; margin-bottom: 18px; }
.rz-period-btn { padding: 6px 13px; border-radius: 999px; border: none; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.rz-period-btn.is-active { background: ${t.textPrimary}; color: ${t.pageBg}; }
.rz-medallion { position: relative; width: 98px; height: 98px; border-radius: 50%; background: ${t.surface2}; display: flex; flex-direction: column; align-items: center; justify-content: center; margin-bottom: 14px; isolation: isolate; }
.rz-medallion-num { font-size: 32px; font-weight: 800; letter-spacing: -0.05em; line-height: 1; }
.rz-medallion-unit { font-size: 9.5px; font-weight: 700; letter-spacing: 0.16em; color: ${t.textSecondary}; margin-top: 2px; }
.rz-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; color: ${t.textSecondary}; }
.rz-heading { margin: 5px 0 6px; font-size: 17px; font-weight: 650; }
.rz-copy { margin: 0; font-size: 13.5px; line-height: 1.55; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('[data-rz-emblem]').forEach((card) => {
  const num = card.querySelector('[data-rz-num]');
  const tag = card.querySelector('[data-rz-tag]');
  const title = card.querySelector('[data-rz-title]');
  const desc = card.querySelector('[data-rz-desc]');
  card.querySelectorAll('.rz-period-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      card.querySelectorAll('.rz-period-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (num) num.textContent = btn.dataset.days || '07';
      if (tag) tag.textContent = btn.dataset.tag || '';
      if (title) title.textContent = btn.dataset.title || '';
      if (desc) desc.textContent = btn.dataset.desc || '';
    });
  });
});
</script>`;

    case 'rz-split-horizontal':
      return `<!-- Card Split Horizontal Risco Zero -->
<article class="rz-split-card">
  <div class="rz-split-left">
    <span class="rz-pill-tag">Proteção Total</span>
    <div class="rz-split-metric">
      <span class="rz-split-num">07</span>
      <span class="rz-split-label">DIAS DE TESTE LIVRE</span>
    </div>
    <span class="rz-split-sub">Cobertura integral 100%</span>
  </div>
  <div class="rz-split-divider" aria-hidden="true"></div>
  <div class="rz-split-right">
    <h3 class="rz-heading">Compromisso de devolução integral</h3>
    <p class="rz-copy">Se dentro de 7 dias você sentir que o sistema não elevou seu padrão de entrega, reembolsamos cada centavo sem burocracia.</p>
    <div class="rz-verified-sign">
      <span class="rz-verified-badge">✓ Selo Verificado</span>
      <span class="rz-signature-line">Protocolo #RZ-100 · Garantia Direta</span>
    </div>
  </div>
</article>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.rz-split-card {
  position: relative; width: 100%; max-width: 720px; border-radius: ${radius}; padding: 22px;
  background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  display: grid; grid-template-columns: minmax(160px, 0.85fr) 1px minmax(0, 1.35fr); gap: 22px; align-items: center; isolation: isolate;
}
.rz-split-card::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 68%, ${t.peak} 85%, ${t.secondary} 94%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  animation: girar-reflexo ${speed} linear infinite; pointer-events: none;
}
.rz-split-left { display: flex; flex-direction: column; gap: 8px; }
.rz-pill-tag { display: inline-flex; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; width: fit-content; }
.rz-split-metric { display: flex; align-items: baseline; gap: 8px; }
.rz-split-num { font-size: 42px; font-weight: 800; letter-spacing: -0.05em; line-height: 0.95; }
.rz-split-label { font-size: 10.5px; font-weight: 700; letter-spacing: 0.1em; color: ${t.textSecondary}; max-width: 11ch; }
.rz-split-sub { font-size: 12px; color: ${t.textSecondary}; }
.rz-split-divider { width: 1px; height: 100%; min-height: 88px; background: linear-gradient(180deg, transparent, ${t.borderStrong}, transparent); }
.rz-heading { margin: 0 0 6px; font-size: 17px; font-weight: 650; }
.rz-copy { margin: 0; font-size: 13.5px; line-height: 1.55; color: ${t.textSecondary}; }
.rz-verified-sign { margin-top: 10px; padding-top: 10px; border-top: 1px solid ${t.borderBase}; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font-size: 12px; }
.rz-signature-line { font-family: monospace; font-size: 11px; color: ${t.textSecondary}; }
@media (max-width: 640px) {
  .rz-split-card { grid-template-columns: 1fr; gap: 14px; }
  .rz-split-divider { width: 100%; height: 1px; min-height: 1px; background: linear-gradient(90deg, transparent, ${t.borderStrong}, transparent); }
}
</style>`;

    case 'rz-timeline-milestones':
      return `<!-- Régua de Transparência Interativa (Timeline 3 Marcos) -->
<section class="rz-timeline-card" data-rz-timeline style="--rz-progress: 8%;">
  <div class="rz-timeline-head">
    <span class="rz-eyebrow">TRANSPARÊNCIA PASSO A PASSO</span>
    <span class="rz-step-counter" data-rz-counter>Marco 01 / 03</span>
  </div>
  <div class="rz-timeline-track" role="tablist">
    <div class="rz-timeline-rail"><div class="rz-timeline-rail-fill"></div></div>
    <button type="button" class="rz-milestone-btn is-active is-reached" data-idx="0" data-pct="8%" data-title="Dia 01 · Acesso completo" data-meta="Cobertura ativa a partir do primeiro segundo" data-summary="Liberação imediata de toda a plataforma, módulos e bônus após a confirmação.">
      <span class="rz-milestone-node"></span>
      <span class="rz-milestone-day">Dia 01</span>
      <span class="rz-milestone-name">Acesso completo</span>
    </button>
    <button type="button" class="rz-milestone-btn" data-idx="1" data-pct="50%" data-title="Dia 06 · Lembrete antes do prazo" data-meta="Transparência ativa — sem renovação surpresa" data-summary="Você recebe uma notificação transparente 24h antes do encerramento da garantia.">
      <span class="rz-milestone-node"></span>
      <span class="rz-milestone-day">Dia 06</span>
      <span class="rz-milestone-name">Lembrete antes do prazo</span>
    </button>
    <button type="button" class="rz-milestone-btn" data-idx="2" data-pct="100%" data-title="Dia 07 · Reembolso em 1 clique" data-meta="Sem ligações, formulários ou retenção" data-summary="Se decidir não continuar, basta acionar o botão no painel para estorno automático de 100%.">
      <span class="rz-milestone-node"></span>
      <span class="rz-milestone-day">Dia 07</span>
      <span class="rz-milestone-name">Reembolso em 1 clique</span>
    </button>
  </div>
  <div class="rz-timeline-detail">
    <div class="rz-detail-top">
      <strong data-rz-dtitle>Dia 01 · Acesso completo</strong>
      <span data-rz-dmeta>Cobertura ativa a partir do primeiro segundo</span>
    </div>
    <p data-rz-dsummary>Liberação imediata de toda a plataforma, módulos e bônus após a confirmação.</p>
  </div>
</section>

<style>
.rz-timeline-card { width: 100%; max-width: 680px; border-radius: ${radius}; background: ${t.compBg}; border: 1.5px solid ${t.borderBase}; padding: 20px; display: flex; flex-direction: column; gap: 16px; color: ${t.textPrimary}; font-family: inherit; }
.rz-timeline-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.rz-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: 0.13em; color: ${t.textSecondary}; }
.rz-step-counter { font-family: monospace; font-size: 11px; color: ${t.textSecondary}; }
.rz-timeline-track { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.rz-timeline-rail { position: absolute; top: 10px; left: 16%; right: 16%; height: 2px; background: ${t.borderBase}; border-radius: 999px; overflow: hidden; }
.rz-timeline-rail-fill { height: 100%; width: var(--rz-progress, 8%); background: ${t.peak}; transition: width 0.35s cubic-bezier(0.22,1,0.36,1); }
.rz-milestone-btn { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; border: none; background: transparent; cursor: pointer; font: inherit; color: ${t.textSecondary}; text-align: center; }
.rz-milestone-node { width: 20px; height: 20px; border-radius: 50%; background: ${t.surface2}; border: 1.5px solid ${t.borderStrong}; transition: transform 0.25s, background-color 0.25s; }
.rz-milestone-btn.is-reached .rz-milestone-node { border-color: ${t.textPrimary}; }
.rz-milestone-btn.is-active { color: ${t.textPrimary}; }
.rz-milestone-btn.is-active .rz-milestone-node { background: ${t.textPrimary}; border-color: ${t.textPrimary}; transform: scale(1.15); }
.rz-milestone-day { font-family: monospace; font-size: 11px; font-weight: 600; }
.rz-milestone-name { font-size: 12px; font-weight: 600; }
.rz-timeline-detail { padding: 14px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.rz-detail-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; margin-bottom: 4px; font-size: 13px; }
.rz-detail-top span { font-size: 11px; color: ${t.textSecondary}; }
.rz-timeline-detail p { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.5; }
</style>

<script>
document.querySelectorAll('[data-rz-timeline]').forEach((root) => {
  const btns = root.querySelectorAll('.rz-milestone-btn');
  const counter = root.querySelector('[data-rz-counter]');
  const dTitle = root.querySelector('[data-rz-dtitle]');
  const dMeta = root.querySelector('[data-rz-dmeta]');
  const dSum = root.querySelector('[data-rz-dsummary]');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx || 0);
      root.style.setProperty('--rz-progress', btn.dataset.pct || '8%');
      btns.forEach((b, i) => {
        b.classList.toggle('is-active', i === idx);
        b.classList.toggle('is-reached', i <= idx);
      });
      if (counter) counter.textContent = 'Marco 0' + (idx + 1) + ' / 03';
      if (dTitle) dTitle.textContent = btn.dataset.title || '';
      if (dMeta) dMeta.textContent = btn.dataset.meta || '';
      if (dSum) dSum.textContent = btn.dataset.summary || '';
    });
  });
});
</script>`;

    case 'rz-liquid-wallet': {
      const maxTilt = intensity === 'strong' ? 14 : intensity === 'subtle' ? 6 : 10;
      return `<!-- Passe de Garantia Liquid Glass (Wallet Card) -->
<div class="rz-wallet-perspective" data-rz-wallet>
  <article class="rz-wallet-card">
    <div class="rz-wallet-top">
      <span class="rz-wallet-brand">PASS RISCO ZERO</span>
      <span class="rz-wallet-status"><span class="rz-status-dot"></span>COBERTURA ATIVA</span>
    </div>
    <div class="rz-wallet-center">
      <div class="rz-wallet-days">07 DIAS</div>
      <p>Proteção incondicional Apple-style de reembolso imediato sem fricção.</p>
    </div>
    <div class="rz-wallet-foot">
      <div><span class="rz-wf-label">MODALIDADE</span><strong class="rz-wf-val">100% Reembolsável</strong></div>
      <div style="text-align:right"><span class="rz-wf-label">ESTORNO</span><strong class="rz-wf-val">1 Clique · Instantâneo</strong></div>
    </div>
  </article>
</div>

<style>
.rz-wallet-perspective { width: 100%; max-width: 390px; perspective: 950px; touch-action: pan-y; font-family: inherit; }
.rz-wallet-card {
  padding: 20px; border-radius: 22px; color: ${t.textPrimary};
  background: radial-gradient(240px circle at var(--wx, 50%) var(--wy, 35%), ${t.isLight ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.2)'}, transparent 68%), ${t.isLight ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.08)'};
  backdrop-filter: blur(22px) saturate(165%); -webkit-backdrop-filter: blur(22px) saturate(165%);
  border-top: 1.5px solid ${t.isLight ? '#ffffff' : 'rgba(255,255,255,0.44)'}; border-bottom: 1.5px solid ${t.borderStrong};
  border-left: 1px solid ${t.borderBase}; border-right: 1px solid ${t.borderBase};
  box-shadow: 0 22px 42px rgba(0,0,0,${t.isLight ? '0.12' : '0.38'});
  display: flex; flex-direction: column; gap: 16px; transition: transform 0.22s cubic-bezier(0.22,1,0.36,1); will-change: transform;
}
.rz-wallet-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.rz-wallet-brand { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; }
.rz-wallet-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; font-size: 10px; font-weight: 700; }
.rz-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; }
.rz-wallet-days { font-size: 32px; font-weight: 800; letter-spacing: -0.04em; }
.rz-wallet-center p { margin: 4px 0 0; font-size: 12.5px; color: ${t.textSecondary}; line-height: 1.45; }
.rz-wallet-foot { padding-top: 12px; border-top: 1px solid ${t.borderBase}; display: flex; justify-content: space-between; gap: 12px; }
.rz-wf-label { display: block; font-size: 9.5px; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.rz-wf-val { font-size: 12px; font-weight: 600; }
</style>

<script>
document.querySelectorAll('[data-rz-wallet]').forEach((wrap) => {
  const card = wrap.querySelector('.rz-wallet-card');
  if (!card) return;
  const move = (e) => {
    const r = wrap.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    card.style.transform = \`rotateX(\${(-(ny - 0.5) * ${maxTilt * 2}).toFixed(2)}deg) rotateY(\${((nx - 0.5) * ${maxTilt * 2}).toFixed(2)}deg)\`;
    card.style.setProperty('--wx', Math.round(nx * 100) + '%');
    card.style.setProperty('--wy', Math.round(ny * 100) + '%');
  };
  wrap.addEventListener('pointermove', move);
  wrap.addEventListener('pointerdown', move);
  wrap.addEventListener('pointerleave', () => { card.style.transform = ''; });
});
</script>`;
    }

    case 'rz-refund-simulator':
      return `<!-- Simulador Interativo de Reembolso em 1 Clique -->
<section class="rz-sim-card" data-rz-sim>
  <div class="rz-sim-head">
    <div>
      <span class="rz-eyebrow">SIMULAÇÃO AO VIVO</span>
      <h3 class="rz-heading">Reembolso direto em 1 clique</h3>
    </div>
    <span class="rz-sim-pill" data-rz-pill>Pronto para testar</span>
  </div>
  <div class="rz-sim-steps">
    <div class="rz-sim-step" data-rz-s1><span class="rz-sim-dot"></span><span>Pedido localizado sem formulário</span></div>
    <div class="rz-sim-step" data-rz-s2><span class="rz-sim-dot"></span><span>Cancelamento e estorno automático de 100%</span></div>
    <div class="rz-sim-step" data-rz-s3><span class="rz-sim-dot"></span><span>Comprovante enviado ao seu e-mail</span></div>
  </div>
  <div class="rz-sim-actions">
    <button type="button" class="rz-sim-primary" data-rz-trigger>Testar fluxo de reembolso</button>
    <button type="button" class="rz-sim-reset" data-rz-reset hidden>Reiniciar</button>
  </div>
</section>

<style>
.rz-sim-card { width: 100%; max-width: 460px; padding: 20px; border-radius: ${radius}; background: ${t.compBg}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.rz-sim-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
.rz-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: 0.13em; color: ${t.textSecondary}; }
.rz-heading { margin: 4px 0 0; font-size: 16.5px; font-weight: 650; }
.rz-sim-pill { padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textSecondary}; }
.rz-sim-pill.is-done { color: #22c55e; border-color: rgba(34,197,94,0.45); background: rgba(34,197,94,0.12); }
.rz-sim-steps { display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.rz-sim-step { display: flex; align-items: center; gap: 9px; font-size: 12.5px; color: ${t.textSecondary}; opacity: 0.65; transition: opacity 0.2s, color 0.2s; }
.rz-sim-step.is-done { opacity: 1; color: ${t.textPrimary}; }
.rz-sim-dot { width: 7px; height: 7px; border-radius: 50%; background: ${t.borderStrong}; flex-shrink: 0; }
.rz-sim-step.is-done .rz-sim-dot { background: ${t.textPrimary}; }
.rz-sim-actions { display: flex; gap: 10px; align-items: center; }
.rz-sim-primary { flex: 1; padding: 11px 18px; border-radius: 12px; border: 1px solid ${t.textPrimary}; background: ${t.textPrimary}; color: ${t.pageBg}; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.rz-sim-reset { padding: 9px 14px; border-radius: 10px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
</style>

<script>
document.querySelectorAll('[data-rz-sim]').forEach((root) => {
  const pill = root.querySelector('[data-rz-pill]');
  const btn = root.querySelector('[data-rz-trigger]');
  const reset = root.querySelector('[data-rz-reset]');
  const steps = root.querySelectorAll('.rz-sim-step');
  let timer = null;
  if (!btn || !reset) return;
  btn.addEventListener('click', () => {
    if (pill) { pill.textContent = 'Processando...'; pill.classList.remove('is-done'); }
    btn.disabled = true;
    btn.textContent = 'Validando solicitação...';
    if (steps[0]) steps[0].classList.add('is-done');
    timer = setTimeout(() => {
      steps.forEach((s) => s.classList.add('is-done'));
      if (pill) { pill.textContent = '✓ Estornado'; pill.classList.add('is-done'); }
      btn.textContent = '✓ R$ 100% devolvido em 0.9s';
      reset.hidden = false;
    }, 900);
  });
  reset.addEventListener('click', () => {
    if (timer) clearTimeout(timer);
    steps.forEach((s) => s.classList.remove('is-done'));
    if (pill) { pill.textContent = 'Pronto para testar'; pill.classList.remove('is-done'); }
    btn.disabled = false;
    btn.textContent = 'Testar fluxo de reembolso';
    reset.hidden = true;
  });
});
</script>`;

    case 'rz-conditional-result':
      return `<!-- Card Garantia Condicional de Resultado -->
<article class="rz-cond-card">
  <div class="rz-cond-head">
    <div>
      <span class="rz-eyebrow">ALTO VALOR · PERFORMANCE</span>
      <h3 class="rz-heading">Garantia Dupla: Teste + Resultado</h3>
    </div>
    <span class="rz-cond-badge">7D + 60D</span>
  </div>
  <p class="rz-copy">Você conta com 7 dias de teste incondicional e mais 60 dias de cobertura baseada em execução objetiva.</p>
  <ul class="rz-cond-list">
    <li><span class="rz-check-circle">✓</span><div><strong>07 dias incondicionais</strong><span>Cancelamento imediato sem justificativa pelo painel.</span></div></li>
    <li><span class="rz-check-circle">✓</span><div><strong>60 dias orientados a meta</strong><span>Aplicou os 4 módulos e não obteve retorno? Devolvemos 100%.</span></div></li>
    <li><span class="rz-check-circle">✓</span><div><strong>Acompanhamento de ajuste</strong><span>Revisão técnica 1:1 antes do encerramento do ciclo.</span></div></li>
  </ul>
</article>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.rz-cond-card { position: relative; width: 100%; max-width: 500px; padding: 20px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 12px; isolation: isolate; }
.rz-cond-card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 68%, ${t.peak} 85%, ${t.secondary} 94%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; }
.rz-cond-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.rz-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: 0.13em; color: ${t.textSecondary}; }
.rz-heading { margin: 4px 0 0; font-size: 16.5px; font-weight: 650; }
.rz-cond-badge { padding: 5px 10px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; font-family: monospace; font-size: 11px; font-weight: 700; }
.rz-copy { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.5; }
.rz-cond-list { list-style: none; margin: 4px 0 0; padding: 12px 0 0; border-top: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 10px; }
.rz-cond-list li { display: flex; gap: 10px; align-items: flex-start; }
.rz-check-circle { width: 22px; height: 22px; border-radius: 50%; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; flex-shrink: 0; }
.rz-cond-list strong { display: block; font-size: 13px; }
.rz-cond-list span { display: block; font-size: 12px; color: ${t.textSecondary}; }
</style>`;

    case 'rz-dual-protection':
      return `<!-- Card Dupla Proteção (2 Camadas) -->
<section class="rz-dual-grid" data-rz-dual>
  <button type="button" class="rz-dual-card">
    <div class="rz-dual-top"><span class="rz-eyebrow">CAMADA 01</span><span class="rz-dual-days">7 dias</span></div>
    <h3 class="rz-heading">Garantia Incondicional</h3>
    <p class="rz-copy">Avalie layout, código e experiência livremente. Se não combinar com o seu padrão, devolução total.</p>
    <span class="rz-dual-foot">Sem critérios · 1 clique</span>
  </button>
  <button type="button" class="rz-dual-card is-focused">
    <div class="rz-dual-top"><span class="rz-eyebrow">CAMADA 02</span><span class="rz-dual-days">30 dias</span></div>
    <h3 class="rz-heading">Garantia de Implementação</h3>
    <p class="rz-copy">Publique sua primeira página com nosso suporte. Sem ganho de velocidade ou clareza, estorno integral.</p>
    <span class="rz-dual-foot">Foco em execução real</span>
  </button>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.rz-dual-grid { width: 100%; max-width: 680px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; font-family: inherit; }
.rz-dual-card { position: relative; text-align: left; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 6px; cursor: pointer; font: inherit; isolation: isolate; }
.rz-dual-card.is-focused { border-color: transparent; }
.rz-dual-card.is-focused::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 64%, ${t.peak} 85%, ${t.secondary} 94%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; }
.rz-dual-top { display: flex; justify-content: space-between; align-items: center; }
.rz-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: 0.13em; color: ${t.textSecondary}; }
.rz-dual-days { padding: 3px 8px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 11px; font-weight: 600; }
.rz-heading { margin: 4px 0; font-size: 15.5px; font-weight: 650; }
.rz-copy { margin: 0; font-size: 12.5px; color: ${t.textSecondary}; line-height: 1.5; }
.rz-dual-foot { margin-top: auto; padding-top: 8px; font-size: 11px; font-weight: 600; color: ${t.textSecondary}; }
@media (max-width: 640px) { .rz-dual-grid { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('[data-rz-dual]').forEach((grid) => {
  const cards = grid.querySelectorAll('.rz-dual-card');
  const focus = (el) => { cards.forEach((c) => c.classList.toggle('is-focused', c === el)); };
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => focus(card));
    card.addEventListener('click', () => focus(card));
  });
});
</script>`;

    case 'rz-checkout-trust-bar':
      return `<!-- Faixa Horizontal de Confiança (Checkout Trust Bar) -->
<div class="rz-trust-bar" role="list">
  <div class="rz-trust-item" role="listitem">
    <span class="rz-trust-icon" aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2.5 4.5 5.5v6.2c0 5.1 3.2 8.9 7.5 10.3 4.3-1.4 7.5-5.2 7.5-10.3V5.5L12 2.5Z"/><path d="m9 12.2 2 2 4-4.2"/></svg>
    </span>
    <div class="rz-trust-meta"><strong>Garantia Integral</strong><span>7 dias sem perguntas</span></div>
  </div>
  <div class="rz-trust-sep" aria-hidden="true"></div>
  <div class="rz-trust-item" role="listitem">
    <span class="rz-trust-icon" aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
    </span>
    <div class="rz-trust-meta"><strong>Dados Protegidos</strong><span>Criptografia SSL 256-bit</span></div>
  </div>
  <div class="rz-trust-sep" aria-hidden="true"></div>
  <div class="rz-trust-item" role="listitem">
    <span class="rz-trust-icon" aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 2 4.5 13.5H12l-1 8.5 8.5-11.5H12L13 2Z"/></svg>
    </span>
    <div class="rz-trust-meta"><strong>Acesso Imediato</strong><span>Liberação automática</span></div>
  </div>
</div>

<style>
.rz-trust-bar { width: 100%; max-width: 680px; padding: 12px 16px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.rz-trust-item { display: flex; align-items: center; gap: 10px; }
.rz-trust-icon { width: 32px; height: 32px; border-radius: 9px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.rz-trust-meta strong { display: block; font-size: 12px; font-weight: 600; }
.rz-trust-meta span { display: block; font-size: 11px; color: ${t.textSecondary}; }
.rz-trust-sep { width: 1px; height: 28px; background: ${t.borderBase}; }
@media (max-width: 640px) {
  .rz-trust-bar { flex-direction: column; align-items: stretch; }
  .rz-trust-sep { width: 100%; height: 1px; }
}
</style>`;

    case 'rz-zero-fine-print':
      return `<!-- Card "Zero Letras Miúdas" (Acordeão Transparente) -->
<article class="rz-fine-card" data-rz-fine>
  <div class="rz-fine-top">
    <span class="rz-pill-tag">Zero Letras Miúdas</span>
    <span class="rz-fine-code">100% Transparente</span>
  </div>
  <h3 class="rz-heading">Você decide com clareza total — sem cláusulas escondidas</h3>
  <p class="rz-copy">Todas as regras de cancelamento e reembolso cabem em três frases diretas, visíveis antes mesmo da compra.</p>
  <button type="button" class="rz-fine-toggle" aria-expanded="false" data-rz-ftoggle>
    <span>Ler condições completas</span>
    <span>▾</span>
  </button>
  <div class="rz-fine-collapse" data-rz-fpanel>
    <div class="rz-fine-collapse-inner">
      <ul class="rz-fine-list">
        <li><span class="rz-fine-num">01</span><div><strong>Solicitação instantânea pelo painel</strong><span>Um clique dentro da sua área de membro encerra a assinatura e inicia o estorno.</span></div></li>
        <li><span class="rz-fine-num">02</span><div><strong>Devolução de 100% no mesmo meio</strong><span>Pix compensado em minutos ou estorno integral lançado direto na fatura do cartão.</span></div></li>
        <li><span class="rz-fine-num">03</span><div><strong>Zero perguntas ou justificativas</strong><span>Você não precisa enviar e-mails, gravar vídeos nem conversar com atendentes.</span></div></li>
      </ul>
    </div>
  </div>
</article>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.rz-fine-card { position: relative; width: 100%; max-width: 500px; padding: 20px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 10px; isolation: isolate; }
.rz-fine-card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 68%, ${t.peak} 85%, ${t.secondary} 94%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; }
.rz-fine-top { display: flex; justify-content: space-between; align-items: center; }
.rz-pill-tag { padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; }
.rz-fine-code { font-size: 11px; color: ${t.textSecondary}; }
.rz-heading { margin: 2px 0 0; font-size: 16.5px; font-weight: 650; }
.rz-copy { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.5; }
.rz-fine-toggle { margin-top: 4px; width: 100%; padding: 10px 14px; border-radius: 11px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; font: inherit; font-size: 12.5px; font-weight: 600; display: flex; justify-content: space-between; cursor: pointer; }
.rz-fine-collapse { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.28s cubic-bezier(0.22,1,0.36,1); }
.rz-fine-collapse.is-open { grid-template-rows: 1fr; }
.rz-fine-collapse-inner { overflow: hidden; }
.rz-fine-list { list-style: none; margin: 6px 0 0; padding: 12px 0 0; border-top: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 10px; }
.rz-fine-list li { display: flex; gap: 10px; }
.rz-fine-num { font-family: monospace; font-size: 11px; color: ${t.textSecondary}; }
.rz-fine-list strong { display: block; font-size: 12.5px; }
.rz-fine-list span { display: block; font-size: 12px; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('[data-rz-fine]').forEach((root) => {
  const btn = root.querySelector('[data-rz-ftoggle]');
  const panel = root.querySelector('[data-rz-fpanel]');
  if (!btn || !panel) return;
  btn.addEventListener('click', () => {
    const open = !panel.classList.contains('is-open');
    panel.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.firstElementChild.textContent = open ? 'Ocultar condições completas' : 'Ler condições completas';
  });
});
</script>`;

    case 'rz-inline-glass-pill':
      return `<!-- Pílula Compacta de Garantia (Inline Glass Pill) -->
<div class="rz-inline-pill-anchor" data-rz-pill>
  <button type="button" class="rz-inline-glass-pill" aria-expanded="false">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2.5 4.5 5.5v6.2c0 5.1 3.2 8.9 7.5 10.3 4.3-1.4 7.5-5.2 7.5-10.3V5.5L12 2.5Z"/><path d="m9 12.2 2 2 4-4.2"/></svg>
    <span>7 Dias · Risco Zero</span>
    <span class="rz-inline-info">?</span>
  </button>
  <div class="rz-inline-popover" role="tooltip">
    <strong>Reembolso Integral em 1 Clique</strong>
    <p>Teste livremente por 7 dias. Se não ficar satisfeito, devolvemos 100% do valor sem perguntas.</p>
  </div>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.rz-inline-pill-anchor { position: relative; display: inline-flex; font-family: inherit; }
.rz-inline-glass-pill {
  position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 999px; border: none;
  background: ${t.isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.1)'}; backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%);
  color: ${t.textPrimary}; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; isolation: isolate;
}
.rz-inline-glass-pill::before { content: ""; position: absolute; inset: 0; border-radius: 999px; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.peak} 34%, ${t.borderBase} 70%, ${t.secondary} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: girar-reflexo ${speed} linear infinite; pointer-events: none; }
.rz-inline-info { width: 17px; height: 17px; border-radius: 50%; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; font-size: 10.5px; display: inline-flex; align-items: center; justify-content: center; }
.rz-inline-popover { position: absolute; bottom: calc(100% + 10px); left: 50%; transform: translateX(-50%) translateY(6px); width: 260px; padding: 12px 14px; border-radius: 14px; background: ${t.isLight ? 'rgba(255,255,255,0.96)' : 'rgba(20,20,24,0.94)'}; border: 1px solid ${t.borderStrong}; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.2s, transform 0.2s, visibility 0.2s; z-index: 20; color: ${t.textPrimary}; }
.rz-inline-pill-anchor.is-open .rz-inline-popover { opacity: 1; visibility: visible; pointer-events: auto; transform: translateX(-50%) translateY(0); }
.rz-inline-popover strong { display: block; font-size: 12px; margin-bottom: 3px; }
.rz-inline-popover p { margin: 0; font-size: 11.5px; color: ${t.textSecondary}; line-height: 1.45; }
</style>

<script>
document.querySelectorAll('[data-rz-pill]').forEach((anchor) => {
  const btn = anchor.querySelector('.rz-inline-glass-pill');
  if (!btn) return;
  const setOpen = (v) => { anchor.classList.toggle('is-open', v); btn.setAttribute('aria-expanded', String(v)); };
  anchor.addEventListener('mouseenter', () => setOpen(true));
  anchor.addEventListener('mouseleave', () => setOpen(false));
  btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!anchor.classList.contains('is-open')); });
  document.addEventListener('pointerdown', (e) => { if (!anchor.contains(e.target)) setOpen(false); });
});
</script>`;

    /* ========================================================================
       INTERATIVIDADE & CONVERSÃO (10 · ZERO LIQUID GLASS · TÁTIL SÓLIDO)
       ======================================================================== */
    case 'ic-timeline-scroll':
      return `<!-- Timeline Vertical "Como Funciona" com Trilho Progressivo no Scroll -->
<section class="ic-tl-section" data-ic-timeline>
  <div class="ic-tl-head">
    <span class="ic-kicker">FLUXO EM 4 ETAPAS</span>
    <h2>Como Funciona na Prática</h2>
  </div>
  <div class="ic-tl-body">
    <div class="ic-tl-rail" aria-hidden="true"><div class="ic-tl-rail-fill" data-ic-rail></div></div>
    <div class="ic-tl-list">
      <article class="ic-tl-item is-active" data-step="0">
        <span class="ic-tl-marker">01</span>
        <div class="ic-tl-card"><strong>Diagnóstico e Mapeamento</strong><p>Identificamos gargalos de carregamento e pontos de abandono no fluxo atual.</p></div>
      </article>
      <article class="ic-tl-item" data-step="1">
        <span class="ic-tl-marker">02</span>
        <div class="ic-tl-card"><strong>Montagem Arquitetônica</strong><p>Blocos modulares opacos com hierarquia tipográfica e bordas de 1px.</p></div>
      </article>
      <article class="ic-tl-item" data-step="2">
        <span class="ic-tl-marker">03</span>
        <div class="ic-tl-card"><strong>Instrumentação &amp; WhatsApp</strong><p>Calculadoras e modais contextuais com payload pré-preenchido.</p></div>
      </article>
      <article class="ic-tl-item" data-step="3">
        <span class="ic-tl-marker">04</span>
        <div class="ic-tl-card"><strong>Publicação em Produção</strong><p>Código isolado, responsivo para touch e validado em 60fps.</p></div>
      </article>
    </div>
  </div>
</section>

<style>
.ic-tl-section { width: 100%; max-width: 680px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; padding: 22px; color: ${t.textPrimary}; font-family: inherit; }
.ic-kicker { font-family: monospace; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; color: ${t.textSecondary}; }
.ic-tl-head h2 { margin: 4px 0 18px; font-size: 19px; font-weight: 650; }
.ic-tl-body { position: relative; padding-left: 36px; }
.ic-tl-rail { position: absolute; left: 11px; top: 8px; bottom: 8px; width: 2px; background: ${t.borderBase}; }
.ic-tl-rail-fill { width: 100%; height: 20%; background: ${t.textPrimary}; transition: height 0.2s ease-out; }
.ic-tl-list { display: flex; flex-direction: column; gap: 16px; }
.ic-tl-item { position: relative; }
.ic-tl-marker { position: absolute; left: -36px; top: 12px; width: 24px; height: 24px; border-radius: 6px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textSecondary}; font-family: monospace; font-size: 10.5px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: all 0.22s; }
.ic-tl-item.is-active .ic-tl-marker { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; }
.ic-tl-card { padding: 14px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; opacity: 0.48; transition: opacity 0.24s, border-color 0.24s; }
.ic-tl-item.is-active .ic-tl-card { opacity: 1; border-color: ${t.textPrimary}; }
.ic-tl-card strong { display: block; font-size: 14px; margin-bottom: 4px; }
.ic-tl-card p { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.5; }
</style>

<script>
(() => {
  const sec = document.querySelector('[data-ic-timeline]');
  if (!sec) return;
  const rail = sec.querySelector('[data-ic-rail]');
  const items = sec.querySelectorAll('.ic-tl-item');
  const update = () => {
    const r = sec.getBoundingClientRect();
    const viewMid = window.innerHeight * 0.55;
    const p = Math.min(1, Math.max(0.08, (viewMid - r.top) / Math.max(1, r.height)));
    if (rail) rail.style.height = Math.round(p * 100) + '%';
    const active = Math.min(items.length - 1, Math.floor(p * items.length * 0.98));
    items.forEach((el, i) => el.classList.toggle('is-active', i <= active));
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
</script>`;

    case 'ic-roi-calculator':
      return `<!-- Calculadora de Economia / ROI em Tempo Real (Painel de Precisão) -->
<section class="ic-roi-panel" data-ic-roi>
  <div class="ic-roi-head">
    <span class="ic-kicker">INSTRUMENTO DE PRECISÃO · ROI</span>
    <span class="ic-roi-badge" data-ic-hours>55h livres/mês</span>
  </div>
  <div class="ic-slider-group">
    <div class="ic-slider-label"><span>Projetos por mês</span><strong data-ic-proj-val>6 un</strong></div>
    <input type="range" min="1" max="25" value="6" class="ic-tick-slider" data-ic-proj />
  </div>
  <div class="ic-slider-group">
    <div class="ic-slider-label"><span>Horas manuais / projeto</span><strong data-ic-hr-val>14h</strong></div>
    <input type="range" min="4" max="40" step="2" value="14" class="ic-tick-slider" data-ic-hr />
  </div>
  <div class="ic-roi-readout">
    <div class="ic-roi-metric"><span>ECONOMIA MENSAL</span><strong data-ic-monthly>R$ 6.325</strong></div>
    <div class="ic-roi-divider"></div>
    <div class="ic-roi-metric"><span>PROJEÇÃO ANUAL</span><strong data-ic-annual>R$ 75.900</strong></div>
  </div>
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="ic-solid-cta" data-ic-wa>
    <span>Enviar cenário calculado no WhatsApp</span><span>→</span>
  </a>
</section>

<style>
.ic-roi-panel { width: 100%; max-width: 520px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; padding: 20px; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; font-variant-numeric: tabular-nums; }
.ic-roi-head { display: flex; justify-content: space-between; align-items: center; }
.ic-kicker { font-family: monospace; font-size: 10px; letter-spacing: 0.12em; color: ${t.textSecondary}; }
.ic-roi-badge { padding: 4px 9px; border-radius: 6px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-family: monospace; font-size: 11px; }
.ic-slider-group { display: flex; flex-direction: column; gap: 6px; }
.ic-slider-label { display: flex; justify-content: space-between; font-size: 13px; color: ${t.textSecondary}; }
.ic-slider-label strong { color: ${t.textPrimary}; font-family: monospace; }
.ic-tick-slider { width: 100%; accent-color: ${t.textPrimary}; cursor: pointer; }
.ic-roi-readout { display: grid; grid-template-columns: 1fr 1px 1fr; align-items: center; padding: 14px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; gap: 12px; }
.ic-roi-divider { width: 1px; height: 34px; background: ${t.borderBase}; }
.ic-roi-metric span { display: block; font-family: monospace; font-size: 9.5px; color: ${t.textSecondary}; }
.ic-roi-metric strong { font-size: 20px; font-family: monospace; }
.ic-solid-cta { padding: 12px 16px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; text-decoration: none; font-weight: 600; font-size: 13px; display: flex; justify-content: space-between; }
</style>

<script>
document.querySelectorAll('[data-ic-roi]').forEach((root) => {
  const proj = root.querySelector('[data-ic-proj]');
  const hr = root.querySelector('[data-ic-hr]');
  const projVal = root.querySelector('[data-ic-proj-val]');
  const hrVal = root.querySelector('[data-ic-hr-val]');
  const hoursEl = root.querySelector('[data-ic-hours]');
  const mEl = root.querySelector('[data-ic-monthly]');
  const aEl = root.querySelector('[data-ic-annual]');
  const wa = root.querySelector('[data-ic-wa]');
  const calc = () => {
    const p = Number(proj.value), h = Number(hr.value);
    const savedH = Math.round(p * h * 0.65);
    const monthly = savedH * 115;
    const annual = monthly * 12;
    projVal.textContent = p + ' un';
    hrVal.textContent = h + 'h';
    hoursEl.textContent = savedH + 'h livres/mês';
    mEl.textContent = 'R$ ' + monthly.toLocaleString('pt-BR');
    aEl.textContent = 'R$ ' + annual.toLocaleString('pt-BR');
    wa.href = 'https://wa.me/5511999998888?text=' + encodeURIComponent(\`Olá! Calculei \${p} projetos/mês (\${h}h) = R$ \${monthly.toLocaleString('pt-BR')}/mês de economia.\`);
  };
  proj.addEventListener('input', calc);
  hr.addEventListener('input', calc);
  calc();
});
</script>`;

    case 'ic-command-sheet':
      return `<!-- Modal de Captura & WhatsApp (Command Sheet Sólido · Zero Blur) -->
<div class="ic-triggers">
  <button type="button" class="ic-trigger-btn" data-open-modal="start" data-modal-title="Iniciar implementação imediata" data-modal-msg="Olá! Vim pelo botão Começar.">Começar</button>
  <button type="button" class="ic-trigger-btn" data-open-modal="unify" data-modal-title="Unificar estrutura agora" data-modal-msg="Olá! Vim pelo Comparador e quero unificar.">Unificar agora</button>
</div>

<div class="ic-sheet-backdrop" id="icCommandSheet" hidden>
  <div class="ic-sheet-dialog" role="dialog" aria-modal="true">
    <div class="ic-sheet-top">
      <h3 data-sheet-title>Iniciar implementação imediata</h3>
      <button type="button" class="ic-sheet-close" data-sheet-close>ESC</button>
    </div>
    <div class="ic-pill-row">
      <button type="button" class="ic-obj-pill is-active" data-obj="Landing Page">Landing Page</button>
      <button type="button" class="ic-obj-pill" data-obj="Sistema Completo">Sistema Completo</button>
      <button type="button" class="ic-obj-pill" data-obj="Consultoria Express">Consultoria Express</button>
    </div>
    <input type="text" class="ic-sheet-input" data-sheet-name placeholder="Seu nome ou empresa (opcional)" />
    <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="ic-solid-cta" data-sheet-wa>
      <span>Continuar no WhatsApp</span><span>→</span>
    </a>
  </div>
</div>

<style>
.ic-triggers { display: flex; gap: 8px; flex-wrap: wrap; }
.ic-trigger-btn { padding: 9px 14px; border-radius: 8px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.ic-sheet-backdrop { position: fixed; inset: 0; z-index: 999; background: rgba(0,0,0,0.78); display: flex; align-items: center; justify-content: center; padding: 16px; }
.ic-sheet-backdrop[hidden] { display: none; }
.ic-sheet-dialog { width: 100%; max-width: 460px; padding: 20px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; box-shadow: 0 24px 48px rgba(0,0,0,0.6); color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.ic-sheet-top { display: flex; justify-content: space-between; align-items: center; }
.ic-sheet-top h3 { margin: 0; font-size: 16px; }
.ic-sheet-close { padding: 4px 8px; border-radius: 6px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font-family: monospace; cursor: pointer; }
.ic-pill-row { display: flex; gap: 6px; flex-wrap: wrap; }
.ic-obj-pill { padding: 6px 11px; border-radius: 7px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 12px; cursor: pointer; }
.ic-obj-pill.is-active { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; }
.ic-sheet-input { padding: 10px 12px; border-radius: 8px; background: ${t.pageBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; }
.ic-solid-cta { padding: 12px 16px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; text-decoration: none; font-weight: 600; font-size: 13px; display: flex; justify-content: space-between; }
</style>

<script>
(() => {
  const modal = document.getElementById('icCommandSheet');
  if (!modal) return;
  const titleEl = modal.querySelector('[data-sheet-title]');
  const nameEl = modal.querySelector('[data-sheet-name]');
  const waEl = modal.querySelector('[data-sheet-wa]');
  let baseMsg = 'Olá! Gostaria de iniciar.', obj = 'Landing Page';
  const syncWa = () => {
    const n = nameEl.value.trim();
    const txt = baseMsg + ' Objetivo: ' + obj + (n ? '. Nome: ' + n : '');
    waEl.href = 'https://wa.me/5511999998888?text=' + encodeURIComponent(txt);
  };
  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.modalTitle) titleEl.textContent = btn.dataset.modalTitle;
      if (btn.dataset.modalMsg) baseMsg = btn.dataset.modalMsg;
      syncWa();
      modal.hidden = false;
    });
  });
  modal.querySelectorAll('.ic-obj-pill').forEach((p) => {
    p.addEventListener('click', () => {
      modal.querySelectorAll('.ic-obj-pill').forEach((x) => x.classList.remove('is-active'));
      p.classList.add('is-active');
      obj = p.dataset.obj || '';
      syncWa();
    });
  });
  nameEl.addEventListener('input', syncWa);
  modal.querySelector('[data-sheet-close]').addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.hidden = true; });
})();
</script>`;

    case 'ic-black-card-3d': {
      const maxTilt = intensity === 'strong' ? 16 : intensity === 'subtle' ? 7 : 12;
      return `<!-- Cartão de Membro / Passe VIP 3D ("Anodized Black Card") -->
<div class="ic-black-perspective" data-ic-blackcard>
  <button type="button" class="ic-anodized-card">
    <span class="ic-card-face is-front">
      <span class="ic-anodized-top"><span class="ic-metal-chip"></span><span class="ic-metal-deboss">MEMBRO FUNDADOR · 0482</span></span>
      <span class="ic-anodized-center"><strong class="ic-metal-foil">ANODIZED ACCESS</strong><span>Passe Físico-Digital · Prioridade Vitalícia</span></span>
      <span class="ic-anodized-foot"><span class="ic-metal-deboss">CLIQUE PARA GIRAR 180°</span><span>2026 / BR</span></span>
    </span>
    <span class="ic-card-face is-back">
      <span class="ic-mag-strip"></span>
      <span class="ic-back-body"><small>CHAVE DE ACESSO</small><strong class="ic-metal-foil">VIP-0482-BR</strong><span>Atendimento prioritário e atualizações vitalícias</span></span>
    </span>
  </button>
</div>

<style>
.ic-black-perspective { width: 100%; max-width: 380px; aspect-ratio: 1.586/1; perspective: 1100px; font-family: inherit; }
.ic-anodized-card { position: relative; width: 100%; height: 100%; border: none; background: transparent; padding: 0; cursor: pointer; transform-style: preserve-3d; transition: transform 0.55s cubic-bezier(0.22,1,0.36,1); text-align: left; }
.ic-card-face { position: absolute; inset: 0; border-radius: 14px; padding: 20px; backface-visibility: hidden; -webkit-backface-visibility: hidden; background: linear-gradient(155deg, #1b1b20 0%, #0d0d10 100%); border: 1px solid #2e2e36; box-shadow: 0 22px 42px rgba(0,0,0,0.48); display: flex; flex-direction: column; justify-content: space-between; color: #f4f4f5; }
.ic-card-face.is-back { transform: rotateY(180deg); padding: 18px 0; }
.ic-anodized-top, .ic-anodized-foot { display: flex; justify-content: space-between; align-items: center; font-family: monospace; font-size: 10px; color: #71717a; }
.ic-metal-chip { width: 34px; height: 24px; border-radius: 5px; border: 1px solid #52525b; background: radial-gradient(circle at var(--fx,50%) var(--fy,40%), #fff 0%, #71717a 55%, #27272a 100%); }
.ic-anodized-center span { display: block; font-size: 11px; color: #a1a1aa; margin-top: 3px; }
.ic-metal-foil { font-size: 19px; font-weight: 800; letter-spacing: 0.08em; background: radial-gradient(140px circle at var(--fx,50%) var(--fy,40%), #fff 0%, #d4d4d8 40%, #71717a 85%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.ic-mag-strip { width: 100%; height: 36px; background: #060608; border-top: 1px solid #27272d; border-bottom: 1px solid #27272d; }
.ic-back-body { padding: 0 20px; display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: #a1a1aa; }
.ic-back-body small { font-family: monospace; font-size: 9.5px; color: #71717a; }
</style>

<script>
document.querySelectorAll('[data-ic-blackcard]').forEach((wrap) => {
  const card = wrap.querySelector('.ic-anodized-card');
  let flipped = false, rx = 0, ry = 0;
  const apply = () => { card.style.transform = \`rotateX(\${rx}deg) rotateY(\${flipped ? 180 + ry : ry}deg)\`; };
  wrap.addEventListener('pointermove', (e) => {
    const r = wrap.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    rx = Number((-(ny - 0.5) * ${maxTilt * 2}).toFixed(2));
    ry = Number(((nx - 0.5) * ${maxTilt * 2}).toFixed(2));
    card.style.setProperty('--fx', Math.round(nx * 100) + '%');
    card.style.setProperty('--fy', Math.round(ny * 100) + '%');
    apply();
  });
  wrap.addEventListener('pointerleave', () => { rx = 0; ry = 0; apply(); });
  card.addEventListener('click', () => { flipped = !flipped; apply(); });
});
</script>`;
    }

    case 'ic-segmented-tabs':
      return `<!-- Abas Interativas com Cápsula Deslizante (Segmented Control) -->
<section class="ic-seg-card" data-ic-seg>
  <div class="ic-seg-track" role="tablist">
    <div class="ic-seg-indicator" data-ic-ind></div>
    <button type="button" class="ic-seg-btn is-active" data-idx="0" data-title="Superfícies sólidas sem ruído" data-desc="Blocos opacos de alto contraste com divisórias precisas de 1px.">Arquitetura</button>
    <button type="button" class="ic-seg-btn" data-idx="1" data-title="Zero blur pesado em GPU mobile" data-desc="Scroll e transições travados em 60/120fps mesmo em aparelhos simples.">Performance</button>
    <button type="button" class="ic-seg-btn" data-idx="2" data-title="Decisão direta e mensurável" data-desc="Interações táteis e números tabulares aceleram o clique no CTA.">Conversão</button>
  </div>
  <div class="ic-seg-panel">
    <h3 data-seg-title>Superfícies sólidas sem ruído</h3>
    <p data-seg-desc>Blocos opacos de alto contraste com divisórias precisas de 1px.</p>
  </div>
</section>

<style>
.ic-seg-card { width: 100%; max-width: 520px; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.ic-seg-track { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); padding: 4px; border-radius: 10px; background: ${t.pageBg}; border: 1px solid ${t.borderBase}; }
.ic-seg-indicator { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px)/3); border-radius: 7px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; transition: transform 0.34s cubic-bezier(0.34,1.45,0.64,1); }
.ic-seg-btn { position: relative; z-index: 1; padding: 8px 6px; border: none; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.ic-seg-btn.is-active { color: ${t.textPrimary}; }
.ic-seg-panel h3 { margin: 0 0 4px; font-size: 16px; }
.ic-seg-panel p { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.5; }
</style>

<script>
document.querySelectorAll('[data-ic-seg]').forEach((root) => {
  const ind = root.querySelector('[data-ic-ind]');
  const title = root.querySelector('[data-seg-title]');
  const desc = root.querySelector('[data-seg-desc]');
  root.querySelectorAll('.ic-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('.ic-seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      ind.style.transform = \`translateX(\${Number(btn.dataset.idx) * 100}%)\`;
      title.textContent = btn.dataset.title || '';
      desc.textContent = btn.dataset.desc || '';
    });
  });
});
</script>`;

    case 'ic-proof-toast':
      return `<!-- Notificação Toast Discreta de Prova Social -->
<div class="ic-proof-toast" data-ic-toast role="status">
  <div class="ic-toast-main">
    <span class="ic-toast-badge">✓</span>
    <div class="ic-toast-copy">
      <div class="ic-toast-top"><strong>Marina Costa · São Paulo</strong><span>há 2 min</span></div>
      <p>Ativou o Plano Completo e gerou o pacote final</p>
    </div>
    <button type="button" class="ic-toast-close" data-toast-close>×</button>
  </div>
  <div class="ic-toast-progress"><span class="ic-toast-fill" data-toast-fill></span></div>
</div>

<style>
.ic-proof-toast { position: fixed; right: 18px; bottom: 18px; z-index: 90; width: min(360px, calc(100% - 36px)); border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; box-shadow: 0 18px 36px rgba(0,0,0,0.44); color: ${t.textPrimary}; font-family: inherit; overflow: hidden; transition: opacity 0.25s, transform 0.25s; }
.ic-proof-toast.is-hidden { opacity: 0; transform: translateY(10px); pointer-events: none; }
.ic-toast-main { padding: 12px 14px; display: flex; align-items: center; gap: 10px; }
.ic-toast-badge { width: 26px; height: 26px; border-radius: 7px; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ic-toast-copy { flex: 1; min-width: 0; }
.ic-toast-top { display: flex; justify-content: space-between; font-size: 12.5px; }
.ic-toast-top span { font-family: monospace; font-size: 10px; color: ${t.textSecondary}; }
.ic-toast-copy p { margin: 2px 0 0; font-size: 12px; color: ${t.textSecondary}; }
.ic-toast-close { border: none; background: transparent; color: ${t.textSecondary}; font-size: 16px; cursor: pointer; }
.ic-toast-progress { height: 2px; background: ${t.borderBase}; }
.ic-toast-fill { display: block; height: 100%; background: ${t.textPrimary}; transform-origin: left; animation: icDrain 4.5s linear forwards; }
@keyframes icDrain { from { transform: scaleX(1); } to { transform: scaleX(0); } }
</style>

<script>
document.querySelectorAll('[data-ic-toast]').forEach((toast) => {
  const close = toast.querySelector('[data-toast-close]');
  const timer = setTimeout(() => toast.classList.add('is-hidden'), 4500);
  close.addEventListener('click', () => { clearTimeout(timer); toast.classList.add('is-hidden'); });
});
</script>`;

    case 'ic-hardware-switch':
      return `<!-- Interruptor de Cenário "Antes vs. Depois" (Hardware Switch) -->
<section class="ic-hw-card" data-ic-hw>
  <button type="button" class="ic-hw-switch is-on" role="switch" aria-checked="true" data-hw-toggle>
    <span>Cenário Comum</span>
    <span class="ic-hw-rail"><span class="ic-hw-thumb"></span></span>
    <span>Nossa Estrutura</span>
  </button>
  <div class="ic-hw-grid">
    <div class="ic-hw-cell"><span>CUSTO MENSAL</span><strong data-hw-cost>R$ 890</strong></div>
    <div class="ic-hw-cell"><span>PRAZO DE ENTREGA</span><strong data-hw-time>2 horas</strong></div>
    <div class="ic-hw-cell"><span>STATUS</span><strong data-hw-status>Estável · 98/100</strong></div>
  </div>
</section>

<style>
.ic-hw-card { width: 100%; max-width: 680px; padding: 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.ic-hw-switch { display: inline-flex; align-items: center; gap: 10px; padding: 7px 12px; border-radius: 10px; background: ${t.pageBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.ic-hw-rail { width: 44px; height: 24px; border-radius: 6px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; padding: 2px; display: inline-flex; align-items: center; }
.ic-hw-thumb { width: 18px; height: 18px; border-radius: 4px; background: ${t.textPrimary}; transition: transform 0.24s cubic-bezier(0.34,1.56,0.64,1); }
.ic-hw-switch.is-on .ic-hw-thumb { transform: translateX(20px); }
.ic-hw-grid { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.ic-hw-cell { padding: 12px; border-radius: 9px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.ic-hw-cell span { display: block; font-family: monospace; font-size: 9.5px; color: ${t.textSecondary}; margin-bottom: 4px; }
.ic-hw-cell strong { font-size: 16px; font-family: monospace; }
@media (max-width: 640px) { .ic-hw-grid { grid-template-columns: 1fr; } }
</style>

<script>
document.querySelectorAll('[data-ic-hw]').forEach((root) => {
  const sw = root.querySelector('[data-hw-toggle]');
  const cost = root.querySelector('[data-hw-cost]');
  const time = root.querySelector('[data-hw-time]');
  const st = root.querySelector('[data-hw-status]');
  let on = true;
  sw.addEventListener('click', () => {
    on = !on;
    sw.classList.toggle('is-on', on);
    sw.setAttribute('aria-checked', String(on));
    cost.textContent = on ? 'R$ 890' : 'R$ 4.200';
    time.textContent = on ? '2 horas' : '21 dias';
    st.textContent = on ? 'Estável · 98/100' : 'Oscilante · 61/100';
  });
});
</script>`;

    case 'ic-split-inspector':
      return `<!-- Inspetor de Recursos em Tela Dividida (Interactive Split Inspector) -->
<section class="ic-inspector-shell" data-ic-inspector>
  <div class="ic-inspector-nav" role="tablist">
    <div class="ic-inspector-indicator" data-ind></div>
    <button type="button" class="ic-inspector-row is-active" data-idx="0" data-lat="18 ms" data-up="99.98%" data-desc="Validação local instantânea antes de abrir o WhatsApp ou gateway.">01 · Motor de Checkout</button>
    <button type="button" class="ic-inspector-row" data-idx="1" data-lat="12 ms" data-up="100%" data-desc="Captura a origem exata do botão clicado no payload da mensagem.">02 · Rastreamento</button>
    <button type="button" class="ic-inspector-row" data-idx="2" data-lat="06 ms" data-up="99.99%" data-desc="CSS e JS embutidos sem chamadas externas bloqueantes.">03 · Cache Arquitetural</button>
    <button type="button" class="ic-inspector-row" data-idx="3" data-lat="04 ms" data-up="Direct" data-desc="Transfere objetivo, nome e cenário calculado em 1 clique limpo.">04 · WhatsApp Handoff</button>
  </div>
  <div class="ic-inspector-pane">
    <h3 data-pane-title>01 · Motor de Checkout</h3>
    <p data-pane-desc>Validação local instantânea antes de abrir o WhatsApp ou gateway.</p>
    <div class="ic-pane-stats">
      <div><span>LATÊNCIA</span><strong data-pane-lat>18 ms</strong></div>
      <div><span>CONFIABILIDADE</span><strong data-pane-up>99.98%</strong></div>
    </div>
  </div>
</section>

<style>
.ic-inspector-shell { width: 100%; max-width: 680px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: grid; grid-template-columns: 220px 1fr; overflow: hidden; }
.ic-inspector-nav { position: relative; display: grid; grid-template-rows: repeat(4, 1fr); border-right: 1px solid ${t.borderBase}; background: ${t.pageBg}; }
.ic-inspector-indicator { position: absolute; left: 0; top: 0; width: 3px; height: 25%; background: ${t.textPrimary}; transition: transform 0.28s cubic-bezier(0.34,1.45,0.64,1); }
.ic-inspector-row { padding: 12px 14px; border: none; border-bottom: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 12.5px; text-align: left; cursor: pointer; }
.ic-inspector-row.is-active { background: ${t.compBg}; color: ${t.textPrimary}; font-weight: 600; }
.ic-inspector-pane { padding: 18px; display: flex; flex-direction: column; gap: 10px; }
.ic-inspector-pane h3 { margin: 0; font-size: 16px; }
.ic-inspector-pane p { margin: 0; font-size: 13px; color: ${t.textSecondary}; line-height: 1.5; }
.ic-pane-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding-top: 10px; border-top: 1px solid ${t.borderBase}; }
.ic-pane-stats span { display: block; font-family: monospace; font-size: 9.5px; color: ${t.textSecondary}; }
.ic-pane-stats strong { font-family: monospace; font-size: 15px; }
@media (max-width: 640px) { .ic-inspector-shell { grid-template-columns: 1fr; } .ic-inspector-nav { border-right: none; border-bottom: 1px solid ${t.borderBase}; } .ic-inspector-indicator { display: none; } }
</style>

<script>
document.querySelectorAll('[data-ic-inspector]').forEach((root) => {
  const ind = root.querySelector('[data-ind]');
  const t = root.querySelector('[data-pane-title]');
  const d = root.querySelector('[data-pane-desc]');
  const lat = root.querySelector('[data-pane-lat]');
  const up = root.querySelector('[data-pane-up]');
  root.querySelectorAll('.ic-inspector-row').forEach((row) => {
    row.addEventListener('click', () => {
      root.querySelectorAll('.ic-inspector-row').forEach((r) => r.classList.remove('is-active'));
      row.classList.add('is-active');
      if (ind) ind.style.transform = \`translateY(\${Number(row.dataset.idx) * 100}%)\`;
      t.textContent = row.textContent;
      d.textContent = row.dataset.desc || '';
      lat.textContent = row.dataset.lat || '';
      up.textContent = row.dataset.up || '';
    });
  });
});
</script>`;

    case 'ic-dynamic-scroll-pill':
      return `<!-- Barra Contextual de Leitura & Conversão (Dynamic Scroll Pill) -->
<div class="ic-scroll-pill" id="icDynamicPill">
  <div class="ic-pill-ring-wrap">
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="13" fill="none" stroke="${t.borderStrong}" stroke-width="2.5"></circle>
      <circle id="icPillRing" cx="17" cy="17" r="13" fill="none" stroke="${t.textPrimary}" stroke-width="2.5" stroke-dasharray="81.68" stroke-dashoffset="81.68" stroke-linecap="round" transform="rotate(-90 17 17)"></circle>
    </svg>
    <span id="icPillPct">0%</span>
  </div>
  <div class="ic-pill-text"><span id="icPillPhase">FASE 01</span><strong id="icPillLabel">Introdução · 3 min de leitura</strong></div>
  <a href="#oferta" class="ic-pill-cta" id="icPillCta">Ver oferta</a>
</div>

<style>
.ic-scroll-pill { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 90; width: min(520px, calc(100% - 24px)); padding: 8px 10px 8px 12px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; box-shadow: 0 16px 32px rgba(0,0,0,0.44); color: ${t.textPrimary}; font-family: inherit; display: flex; align-items: center; gap: 10px; }
.ic-pill-ring-wrap { position: relative; width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ic-pill-ring-wrap span { position: absolute; font-family: monospace; font-size: 8.5px; font-weight: 700; }
.ic-pill-text { flex: 1; min-width: 0; }
.ic-pill-text span { display: block; font-family: monospace; font-size: 9px; color: ${t.textSecondary}; }
.ic-pill-text strong { display: block; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ic-pill-cta { padding: 7px 13px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; text-decoration: none; font-size: 11.5px; font-weight: 600; white-space: nowrap; }
.ic-pill-cta.is-final { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; }
</style>

<script>
(() => {
  const ring = document.getElementById('icPillRing');
  const pctEl = document.getElementById('icPillPct');
  const phase = document.getElementById('icPillPhase');
  const label = document.getElementById('icPillLabel');
  const cta = document.getElementById('icPillCta');
  if (!ring) return;
  const circ = 81.68;
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
    ring.style.strokeDashoffset = (circ - (p / 100) * circ).toFixed(2);
    pctEl.textContent = p + '%';
    if (p < 35) {
      phase.textContent = 'FASE 01'; label.textContent = 'Introdução · 3 min de leitura'; cta.textContent = 'Ir para oferta'; cta.classList.remove('is-final');
    } else if (p < 75) {
      phase.textContent = 'FASE 02'; label.textContent = 'Comparativo de performance'; cta.textContent = 'Ver condições'; cta.classList.remove('is-final');
    } else {
      phase.textContent = 'FASE 03'; label.textContent = 'Pronto para implementar'; cta.textContent = 'Falar no WhatsApp →'; cta.href = 'https://wa.me/5511999998888'; cta.classList.add('is-final');
    }
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
</script>`;

    case 'ic-quick-dock':
      return `<!-- Dock Flutuante de Ação Rápida (Quick Action Bar) -->
<nav class="ic-quick-dock" aria-label="Dock de ação rápida">
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="ic-dock-action is-primary"><span>WhatsApp</span><kbd>W</kbd></a>
  <span class="ic-dock-sep" aria-hidden="true"></span>
  <button type="button" class="ic-dock-action" data-copy-contact="contato@arquitetura.dev"><span>Copiar Contato</span><kbd>C</kbd></button>
  <a href="#planos" class="ic-dock-action"><span>Planos</span><kbd>P</kbd></a>
  <span class="ic-dock-sep" aria-hidden="true"></span>
  <button type="button" class="ic-dock-action" onclick="window.scrollTo({top:0,behavior:'smooth'})"><span>Topo</span><kbd>↑</kbd></button>
</nav>

<style>
.ic-quick-dock { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 90; display: inline-flex; align-items: center; gap: 4px; padding: 6px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; box-shadow: 0 18px 34px rgba(0,0,0,0.45); font-family: inherit; max-width: calc(100% - 24px); overflow-x: auto; }
.ic-dock-action { display: inline-flex; align-items: center; gap: 7px; padding: 8px 11px; border-radius: 8px; border: none; background: transparent; color: ${t.textSecondary}; text-decoration: none; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1), background-color 0.18s; }
.ic-dock-action:hover { transform: translateY(-3px); background: ${t.surface2}; color: ${t.textPrimary}; }
.ic-dock-action.is-primary { background: ${t.textPrimary}; color: ${t.pageBg}; }
.ic-dock-action kbd { padding: 1px 5px; border-radius: 4px; font-family: monospace; font-size: 9.5px; background: rgba(128,128,140,0.2); }
.ic-dock-sep { width: 1px; height: 20px; background: ${t.borderBase}; }
</style>

<script>
document.querySelectorAll('[data-copy-contact]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copyContact); } catch {}
    const label = btn.firstElementChild;
    const prev = label.textContent;
    label.textContent = 'Copiado!';
    setTimeout(() => { label.textContent = prev; }, 1600);
  });
});
</script>`;

    /* ========================================================================
       GATILHOS DE ROLAGEM / SCROLL CTAS (10 · SCROLL-UP INTENT + MORPHING CTA)
       ======================================================================== */
    case 'scta-bottom-anchor':
      return `<!-- Barra Inferior Scroll-Up com Botão Intercalado (Ancoragem + Prova Social) -->
<div class="scta-bar" id="sctaBottomAnchor" role="region" aria-label="Oferta e grupo VIP">
  <div class="scta-anchor-price">
    <span class="scta-strike">De R$ 497</span>
    <strong class="scta-offer">Por R$ 197</strong>
  </div>
  <a href="https://wa.me/5511999998888?text=Quero%20entrar%20no%20Grupo%20VIP" target="_blank" rel="noopener" class="scta-morph-btn" data-scta-morph>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">Leonardo entrou no grupo</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-bar {
  position: fixed; left: 50%; bottom: 18px; z-index: 90; width: min(640px, calc(100% - 24px));
  transform: translate(-50%, 0); padding: 9px 11px 9px 15px; border-radius: ${radius};
  background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  box-shadow: 0 16px 32px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: space-between; gap: 12px;
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-bar.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-bar::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-anchor-price { display: flex; flex-direction: column; line-height: 1.15; }
.scta-strike { font-size: 11px; text-decoration: line-through; color: ${t.textSecondary}; }
.scta-offer { font-size: 14px; font-weight: 700; font-variant-numeric: tabular-nums; }
.scta-morph-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 16px;
  border-radius: 999px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary};
  text-decoration: none; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all 0.22s ease;
}
.scta-morph-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-morph-btn.is-cta .scta-dot { display: none; }
.scta-morph-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
@media (max-width: 560px) { .scta-bar { flex-direction: column; align-items: stretch; border-radius: 16px; } .scta-morph-btn { width: 100%; } }
</style>

<script>
(() => {
  const bar = document.getElementById('sctaBottomAnchor');
  const btn = bar?.querySelector('[data-scta-morph]');
  if (!bar || !btn) return;
  const label = btn.querySelector('.scta-label');
  const steps = [
    { cta: false, text: 'Leonardo entrou no grupo' },
    { cta: true, text: 'Entrar no Grupo VIP →' },
    { cta: false, text: 'Paulo entrou no grupo' },
    { cta: true, text: 'Entrar no Grupo VIP →' }
  ];
  let idx = 0, paused = false, lastY = window.scrollY;
  const render = () => {
    const s = steps[idx];
    btn.classList.toggle('is-cta', s.cta);
    label.textContent = s.text;
  };
  setInterval(() => { if (!paused) { idx = (idx + 1) % steps.length; render(); } }, 2800);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY + 4 && y > 80) bar.classList.add('is-hidden');
    else if (y < lastY - 4) bar.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-floating-island':
      return `<!-- Cápsula Flutuante Centralizada (Floating Scroll-Up Island) -->
<div class="scta-island" id="sctaFloatingIsland">
  <span class="scta-island-tag">Lote 02</span>
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="scta-morph-btn" data-island-morph>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">14 pessoas vendo agora</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-island {
  position: fixed; left: 50%; bottom: 20px; transform: translate(-50%, 0); z-index: 90;
  display: inline-flex; align-items: center; gap: 10px; padding: 6px 8px 6px 14px; border-radius: 999px;
  background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit; box-shadow: 0 16px 32px rgba(0,0,0,0.36);
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-island.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-island::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-island-tag { font-family: monospace; font-size: 10.5px; font-weight: 600; color: ${t.textSecondary}; white-space: nowrap; }
.scta-morph-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 8px 15px; border-radius: 999px;
  border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; text-decoration: none;
  font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all 0.22s ease;
}
.scta-morph-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-morph-btn.is-cta .scta-dot { display: none; }
.scta-morph-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
</style>

<script>
(() => {
  const island = document.getElementById('sctaFloatingIsland');
  const btn = island?.querySelector('[data-island-morph]');
  const label = btn?.querySelector('.scta-label');
  if (!island || !btn || !label) return;
  const steps = [
    { cta: false, text: '14 pessoas vendo agora' },
    { cta: true, text: 'Garantir minha vaga →' },
    { cta: false, text: 'Restam 3 acessos hoje' },
    { cta: true, text: 'Garantir minha vaga →' }
  ];
  let idx = 0, paused = false, lastY = window.scrollY;
  setInterval(() => {
    if (paused) return;
    idx = (idx + 1) % steps.length;
    btn.classList.toggle('is-cta', steps[idx].cta);
    label.textContent = steps[idx].text;
  }, 2800);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY + 4 && y > 80) island.classList.add('is-hidden');
    else if (y < lastY - 4) island.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-timer-morph':
      return `<!-- Botão Intercalado com Timer Visual de Troca -->
<div class="scta-timer-bar" id="sctaTimerMorph">
  <div class="scta-timer-meta"><span>Condição Especial</span><strong>Acesso imediato · Suporte 1:1</strong></div>
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="scta-timer-btn" data-timer-btn>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-timer-label">Camila garantiu há 1 min</span>
    <span class="scta-timer-track"><span class="scta-timer-fill" data-timer-fill></span></span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-timer-bar {
  position: fixed; left: 50%; bottom: 18px; transform: translate(-50%, 0); z-index: 90; width: min(640px, calc(100% - 24px));
  padding: 9px 11px 9px 15px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  box-shadow: 0 16px 32px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: space-between; gap: 12px;
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-timer-bar.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-timer-bar::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo 3.6s linear infinite;
}
.scta-timer-meta { display: flex; flex-direction: column; }
.scta-timer-meta span { font-family: monospace; font-size: 10px; color: ${t.textSecondary}; text-transform: uppercase; }
.scta-timer-meta strong { font-size: 13px; }
.scta-timer-btn {
  position: relative; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 8px 16px; border-radius: 999px; border: 1px solid ${t.borderStrong};
  background: ${t.surface2}; color: ${t.textPrimary}; text-decoration: none; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all 0.22s ease;
}
.scta-timer-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-timer-btn.is-cta .scta-dot { display: none; }
.scta-timer-btn.is-cta .scta-wa-icon { display: inline-flex; }
.scta-timer-track { position: absolute; left: 12px; right: 12px; bottom: 4px; height: 2px; border-radius: 999px; background: rgba(128,128,140,0.28); overflow: hidden; }
.scta-timer-btn.is-cta .scta-timer-track { background: rgba(255,255,255,0.28); }
.scta-timer-fill { display: block; width: 100%; height: 100%; background: currentColor; transform-origin: left center; }
${WA_GLEAM_CSS}
@media (max-width: 560px) { .scta-timer-bar { flex-direction: column; align-items: stretch; } .scta-timer-btn { width: 100%; } }
</style>

<script>
(() => {
  const bar = document.getElementById('sctaTimerMorph');
  const btn = bar?.querySelector('[data-timer-btn]');
  const fill = bar?.querySelector('[data-timer-fill]');
  const label = bar?.querySelector('.scta-timer-label');
  if (!bar || !btn || !fill) return;
  const cycle = ${(parseFloat(speed) || 3.2) * 1000};
  const steps = [
    { cta: false, text: 'Camila garantiu há 1 min' },
    { cta: true, text: 'Falar no WhatsApp →' },
    { cta: false, text: '28 vagas preenchidas' },
    { cta: true, text: 'Falar no WhatsApp →' }
  ];
  let idx = 0, paused = false, acc = 0, lastT = performance.now(), lastY = window.scrollY;
  const tick = (now) => {
    const dt = Math.min(100, now - lastT); lastT = now;
    if (!paused) {
      acc += dt;
      if (acc >= cycle) {
        acc %= cycle; idx = (idx + 1) % steps.length;
        btn.classList.toggle('is-cta', steps[idx].cta);
        label.textContent = steps[idx].text;
      }
      fill.style.transform = \`scaleX(\${(acc / cycle).toFixed(3)})\`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY + 4 && y > 80) bar.classList.add('is-hidden');
    else if (y < lastY - 4) bar.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-quick-preselect':
      return `<!-- Barra Inferior com Pré-Seleção Rápida + Botão Intercalado -->
<div class="scta-bar" id="sctaQuickPreselect" role="region" aria-label="Pré-seleção de assunto no WhatsApp">
  <div class="scta-preselect-pills" role="group" aria-label="Pré-seleção de assunto">
    <button type="button" class="scta-micro-pill is-active" data-topic="orcamento">Orçamento</button>
    <button type="button" class="scta-micro-pill" data-topic="duvidas">Dúvidas</button>
  </div>
  <a href="https://wa.me/5511999998888?text=Ol%C3%A1!%20Quero%20solicitar%20um%20or%C3%A7amento." target="_blank" rel="noopener" class="scta-morph-btn" data-preselect-morph>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">6 orçamentos enviados hoje</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-bar {
  position: fixed; left: 50%; bottom: 18px; transform: translate(-50%, 0); z-index: 90; width: min(640px, calc(100% - 24px));
  padding: 9px 11px 9px 14px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  box-shadow: 0 16px 32px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: space-between; gap: 12px;
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-bar.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-bar::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-preselect-pills { display: inline-flex; align-items: center; gap: 6px; padding: 4px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.scta-micro-pill { border: none; border-radius: 999px; padding: 6px 12px; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.18s ease; }
.scta-micro-pill.is-active { background: ${t.compBg}; color: ${t.textPrimary}; box-shadow: 0 2px 8px rgba(0,0,0,0.22); }
.scta-morph-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 16px;
  border-radius: 999px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary};
  text-decoration: none; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all 0.22s ease;
}
.scta-morph-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-morph-btn.is-cta .scta-dot { display: none; }
.scta-morph-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
@media (max-width: 560px) { .scta-bar { flex-direction: column; align-items: stretch; } .scta-morph-btn { width: 100%; } }
</style>

<script>
(() => {
  const bar = document.getElementById('sctaQuickPreselect');
  const btn = bar?.querySelector('[data-preselect-morph]');
  const label = btn?.querySelector('.scta-label');
  if (!bar || !btn || !label) return;
  const topics = {
    orcamento: {
      url: 'https://wa.me/5511999998888?text=Ol%C3%A1!%20Quero%20solicitar%20um%20or%C3%A7amento.',
      steps: [
        { cta: false, text: '6 orçamentos enviados hoje' },
        { cta: true, text: 'Solicitar Orçamento →' },
        { cta: false, text: 'Lucas pediu cotação há 4m' },
        { cta: true, text: 'Solicitar Orçamento →' }
      ]
    },
    duvidas: {
      url: 'https://wa.me/5511999998888?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida%20antes%20de%20fechar.',
      steps: [
        { cta: false, text: 'Resposta média em 40s' },
        { cta: true, text: 'Tirar minhas dúvidas →' },
        { cta: false, text: 'Especialista disponível' },
        { cta: true, text: 'Tirar minhas dúvidas →' }
      ]
    }
  };
  let topic = 'orcamento', idx = 0, paused = false, lastY = window.scrollY;
  const render = () => {
    const s = topics[topic].steps[idx];
    btn.href = topics[topic].url;
    btn.classList.toggle('is-cta', s.cta);
    label.textContent = s.text;
  };
  bar.querySelectorAll('[data-topic]').forEach((pill) => {
    pill.addEventListener('click', () => {
      bar.querySelectorAll('[data-topic]').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      topic = pill.getAttribute('data-topic') || 'orcamento';
      idx = 0; render();
    });
  });
  setInterval(() => { if (!paused) { idx = (idx + 1) % topics[topic].steps.length; render(); } }, 2800);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY + 4 && y > 80) bar.classList.add('is-hidden');
    else if (y < lastY - 4) bar.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-corner-toast':
      return `<!-- Toast Flutuante de Canto (Desktop & Mobile Smart Card) -->
<aside class="scta-corner-toast" id="sctaCornerToast" aria-label="Atendimento rápido">
  <div class="scta-toast-top">
    <div class="scta-avatars" aria-hidden="true"><span>LM</span><span>AC</span><span>RF</span></div>
    <div class="scta-toast-copy"><strong>Dúvida antes de decidir?</strong><span>Especialistas online agora</span></div>
  </div>
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="scta-toast-cta" data-toast-morph>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">2 consultores disponíveis</span>
  </a>
</aside>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-corner-toast {
  position: fixed; right: 18px; bottom: 18px; z-index: 90; width: min(300px, calc(100% - 24px));
  padding: 12px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  box-shadow: 0 18px 34px rgba(0,0,0,0.38); display: flex; flex-direction: column; gap: 10px;
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-corner-toast.is-hidden { opacity: 0; transform: translateY(115%); pointer-events: none; }
.scta-corner-toast::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-toast-top { display: flex; align-items: center; gap: 10px; }
.scta-avatars { display: inline-flex; }
.scta-avatars span {
  width: 26px; height: 26px; border-radius: 50%; background: ${t.surface2}; border: 1.5px solid ${t.compBg};
  font-size: 9.5px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; margin-left: -7px;
}
.scta-avatars span:first-child { margin-left: 0; }
.scta-toast-copy { display: flex; flex-direction: column; font-size: 11px; color: ${t.textSecondary}; }
.scta-toast-copy strong { font-size: 12px; color: ${t.textPrimary}; }
.scta-toast-cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 44px; padding: 8px 14px;
  border-radius: 999px; border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary};
  text-decoration: none; font-size: 12.5px; font-weight: 600; transition: all 0.22s ease;
}
.scta-toast-cta.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-toast-cta.is-cta .scta-dot { display: none; }
.scta-toast-cta.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
</style>

<script>
(() => {
  const toast = document.getElementById('sctaCornerToast');
  const btn = toast?.querySelector('[data-toast-morph]');
  const label = btn?.querySelector('.scta-label');
  if (!toast || !btn || !label) return;
  const steps = [
    { cta: false, text: '2 consultores disponíveis' },
    { cta: true, text: 'Atendimento rápido →' },
    { cta: false, text: 'Resposta média em 45s' },
    { cta: true, text: 'Atendimento rápido →' }
  ];
  let idx = 0, paused = false, lastY = window.scrollY;
  setInterval(() => {
    if (paused) return;
    idx = (idx + 1) % steps.length;
    btn.classList.toggle('is-cta', steps[idx].cta);
    label.textContent = steps[idx].text;
  }, 2900);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY + 4 && y > 80) toast.classList.add('is-hidden');
    else if (y < lastY - 4) toast.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-tri-state':
      return `<!-- Botão Tri-Estado Cíclico (Prova -> Urgência -> Ação) -->
<div class="scta-island" id="sctaTriState">
  <span class="scta-tag">3 Etapas</span>
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="scta-tri-btn" data-tri-btn>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">Mariana acabou de garantir</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-island {
  position: fixed; left: 50%; bottom: 20px; transform: translate(-50%, 0); z-index: 90;
  display: inline-flex; align-items: center; gap: 10px; padding: 6px 8px 6px 14px; border-radius: 999px;
  background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit; box-shadow: 0 16px 32px rgba(0,0,0,0.36);
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-island.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-island::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-tag { font-family: monospace; font-size: 10.5px; color: ${t.textSecondary}; white-space: nowrap; }
.scta-tri-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 16px; border-radius: 999px;
  border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; text-decoration: none;
  font-size: 12.5px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; transition: all 0.22s ease;
}
.scta-tri-btn.is-urgency { background: rgba(245,158,11,0.16); border-color: rgba(245,158,11,0.45); color: #f59e0b; }
.scta-tri-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-tri-btn.is-urgency .scta-dot, .scta-tri-btn.is-cta .scta-dot { display: none; }
.scta-tri-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
</style>

<script>
(() => {
  const root = document.getElementById('sctaTriState');
  const btn = root?.querySelector('[data-tri-btn]');
  const label = btn?.querySelector('.scta-label');
  if (!root || !btn || !label) return;
  let sec = 582, idx = 0, locked = false, lastY = window.scrollY;
  const render = () => {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    const state = locked ? 2 : idx;
    btn.classList.toggle('is-urgency', state === 1);
    btn.classList.toggle('is-cta', state === 2);
    label.textContent =
      state === 0 ? 'Mariana acabou de garantir' :
      state === 1 ? \`Bônus expira em \${mm}:\${ss}\` : 'Quero meu acesso →';
  };
  setInterval(() => { sec = sec > 0 ? sec - 1 : 582; if (!locked) render(); }, 1000);
  setInterval(() => { if (!locked) { idx = (idx + 1) % 3; render(); } }, 2800);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { locked = true; render(); }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { locked = false; render(); }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY + 4 && y > 80) root.classList.add('is-hidden');
    else if (y < lastY - 4) root.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-contextual-section':
      return `<!-- Barra Scroll-Up Contextual por Seção -->
<div class="scta-ctx-bar" id="sctaContextBar">
  <div class="scta-ctx-meta"><span data-ctx-badge>Seção · Preços</span><strong>Oferta adaptada ao contexto</strong></div>
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="scta-ctx-btn" data-ctx-btn>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">Condição em 12x ativa</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-ctx-bar {
  position: fixed; left: 50%; bottom: 18px; transform: translate(-50%, 0); z-index: 90; width: min(640px, calc(100% - 24px));
  padding: 9px 11px 9px 15px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  box-shadow: 0 16px 32px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: space-between; gap: 12px;
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-ctx-bar.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-ctx-bar::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-ctx-meta { display: flex; flex-direction: column; }
.scta-ctx-meta span { font-family: monospace; font-size: 10px; color: ${t.textSecondary}; text-transform: uppercase; }
.scta-ctx-meta strong { font-size: 13px; }
.scta-ctx-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 16px; border-radius: 999px;
  border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; text-decoration: none; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all 0.22s ease;
}
.scta-ctx-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-ctx-btn.is-cta .scta-dot { display: none; }
.scta-ctx-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
@media (max-width: 560px) { .scta-ctx-bar { flex-direction: column; align-items: stretch; } .scta-ctx-btn { width: 100%; } }
</style>

<script>
(() => {
  const bar = document.getElementById('sctaContextBar');
  const badge = bar?.querySelector('[data-ctx-badge]');
  const btn = bar?.querySelector('[data-ctx-btn]');
  const label = btn?.querySelector('.scta-label');
  if (!bar || !btn || !label) return;
  const copyMap = {
    pricing: { badge: 'Seção · Preços', proof: 'Condição em 12x ativa', cta: 'Ver melhor plano →' },
    testimonials: { badge: 'Seção · Depoimentos', proof: 'Nota 4.9/5 · 340 avaliações', cta: 'Quero estes resultados →' },
    faq: { badge: 'Seção · FAQ', proof: 'Resposta em menos de 1 min', cta: 'Tirar dúvida no WhatsApp →' }
  };
  let section = 'pricing', showCta = false, paused = false, lastY = window.scrollY;
  const render = () => {
    const c = copyMap[section];
    badge.textContent = c.badge;
    btn.classList.toggle('is-cta', showCta);
    label.textContent = showCta ? c.cta : c.proof;
  };
  setInterval(() => { if (!paused) { showCta = !showCta; render(); } }, 2800);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = (y / max) * 100;
    const nextSec = pct < 38 ? 'pricing' : pct < 72 ? 'testimonials' : 'faq';
    if (nextSec !== section) { section = nextSec; render(); }
    if (y > lastY + 4 && y > 80) bar.classList.add('is-hidden');
    else if (y < lastY - 4) bar.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-fast-rescue':
      return `<!-- Popup de Rolagem Rápida (Fast-Scroll Rescue) -->
<div class="scta-fast-card is-hidden" id="sctaFastRescue">
  <div class="scta-fast-copy"><span>Rolagem rápida detectada</span><strong>Sem tempo para ler tudo? Resumimos em 1 min.</strong></div>
  <a href="https://wa.me/5511999998888?text=Quero%20um%20resumo%20r%C3%A1pido" target="_blank" rel="noopener" class="scta-fast-btn" data-fast-morph>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">Atendimento em 40s</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-fast-card {
  position: fixed; left: 50%; bottom: 18px; transform: translate(-50%, 0); z-index: 90; width: min(600px, calc(100% - 24px));
  padding: 11px 13px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  box-shadow: 0 18px 34px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: space-between; gap: 12px;
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-fast-card.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-fast-card::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-fast-copy { display: flex; flex-direction: column; gap: 2px; }
.scta-fast-copy span { font-family: monospace; font-size: 10px; color: ${t.textSecondary}; text-transform: uppercase; }
.scta-fast-copy strong { font-size: 12.5px; }
.scta-fast-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 16px; border-radius: 999px;
  border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; text-decoration: none; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all 0.22s ease;
}
.scta-fast-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-fast-btn.is-cta .scta-dot { display: none; }
.scta-fast-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
@media (max-width: 560px) { .scta-fast-card { flex-direction: column; align-items: stretch; } .scta-fast-btn { width: 100%; } }
</style>

<script>
(() => {
  const card = document.getElementById('sctaFastRescue');
  const btn = card?.querySelector('[data-fast-morph]');
  const label = btn?.querySelector('.scta-label');
  if (!card || !btn || !label) return;
  let showCta = false, paused = false, lastY = window.scrollY, lastT = performance.now(), hideTimer = null;
  setInterval(() => {
    if (paused) return;
    showCta = !showCta;
    btn.classList.toggle('is-cta', showCta);
    label.textContent = showCta ? 'WhatsApp Expresso →' : 'Atendimento em 40s';
  }, 2600);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const now = performance.now(), y = window.scrollY;
    const velocity = (Math.abs(y - lastY) / Math.max(8, now - lastT)) * 1000;
    if (velocity > 1100 && Math.abs(y - lastY) > 20) {
      card.classList.remove('is-hidden');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => card.classList.add('is-hidden'), 5000);
    }
    lastY = y; lastT = now;
  }, { passive: true });
})();
</script>`;

    case 'scta-milestone-65':
      return `<!-- Desbloqueio por Profundidade + Scroll-Up (65% Milestone) -->
<div class="scta-m65-bar is-hidden" id="sctaMilestone65">
  <div class="scta-m65-meta"><span>65%+ Desbloqueado</span><strong>Oferta secreta · -25% OFF ativo</strong></div>
  <a href="https://wa.me/5511999998888?text=Quero%20resgatar%20o%20cupom%20VIP25" target="_blank" rel="noopener" class="scta-m65-btn" data-m65-morph>
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-label">Cupom VIP25 liberado</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-m65-bar {
  position: fixed; left: 50%; bottom: 18px; transform: translate(-50%, 0); z-index: 90; width: min(640px, calc(100% - 24px));
  padding: 9px 11px 9px 15px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit;
  box-shadow: 0 16px 32px rgba(0,0,0,0.36); display: flex; align-items: center; justify-content: space-between; gap: 12px;
  isolation: isolate; transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease;
}
.scta-m65-bar.is-hidden { opacity: 0; transform: translate(-50%, 130%); pointer-events: none; }
.scta-m65-bar::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-m65-meta { display: flex; flex-direction: column; }
.scta-m65-meta span { font-family: monospace; font-size: 10px; color: ${t.textSecondary}; text-transform: uppercase; }
.scta-m65-meta strong { font-size: 13px; }
.scta-m65-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 16px; border-radius: 999px;
  border: 1px solid ${t.borderStrong}; background: ${t.surface2}; color: ${t.textPrimary}; text-decoration: none; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all 0.22s ease;
}
.scta-m65-btn.is-cta {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff; border-color: rgba(255,255,255,0.24);
  font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,0.34), inset 0 1px 0 rgba(255,255,255,0.28);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-m65-btn.is-cta .scta-dot { display: none; }
.scta-m65-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
@media (max-width: 560px) { .scta-m65-bar { flex-direction: column; align-items: stretch; } .scta-m65-btn { width: 100%; } }
</style>

<script>
(() => {
  const bar = document.getElementById('sctaMilestone65');
  const btn = bar?.querySelector('[data-m65-morph]');
  const label = btn?.querySelector('.scta-label');
  if (!bar || !btn || !label) return;
  let showCta = false, paused = false, reached65 = false, lastY = window.scrollY;
  setInterval(() => {
    if (paused) return;
    showCta = !showCta;
    btn.classList.toggle('is-cta', showCta);
    label.textContent = showCta ? 'Resgatar Desconto →' : 'Cupom VIP25 liberado';
  }, 2800);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if ((y / max) * 100 >= 65) reached65 = true;
    if (reached65 && y < lastY - 4) bar.classList.remove('is-hidden');
    else if (y > lastY + 4 || !reached65) bar.classList.add('is-hidden');
    lastY = y;
  }, { passive: true });
})();
</script>`;

    case 'scta-thumb-pill':
      return `<!-- Mini-Pílula Expansível Thumb-Zone (Mobile-First) -->
<div class="scta-thumb-dock" id="sctaThumbPill">
  <a href="https://wa.me/5511999998888" target="_blank" rel="noopener" class="scta-thumb-btn" data-thumb-btn aria-label="Abrir atendimento no WhatsApp">
    <span class="scta-dot" aria-hidden="true"></span>
    <span class="scta-wa-icon">${waGleamIcon(16)}</span>
    <span class="scta-thumb-label">28 ativos</span>
  </a>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.scta-thumb-dock { position: fixed; right: 16px; bottom: 18px; z-index: 90; }
.scta-thumb-btn {
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: 44px; padding: 0 15px; border-radius: 999px; background: ${t.compBg}; color: ${t.textPrimary};
  text-decoration: none; font-family: inherit; font-size: 12.5px; font-weight: 600; box-shadow: 0 14px 28px rgba(0,0,0,0.38);
  isolation: isolate; font-variant-numeric: tabular-nums; transition: all 0.3s cubic-bezier(0.34,1.45,0.64,1);
}
.scta-thumb-btn::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.secondary} 40%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; animation: girar-reflexo ${speed} linear infinite;
}
.scta-thumb-btn.is-cta {
  padding: 0 18px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #ffffff;
  font-weight: 700; box-shadow: 0 10px 24px rgba(22,163,74,0.36), inset 0 1px 0 rgba(255,255,255,0.3);
}
.scta-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.scta-wa-icon { display: none; align-items: center; }
.scta-thumb-btn.is-cta .scta-dot { display: none; }
.scta-thumb-btn.is-cta .scta-wa-icon { display: inline-flex; }
${WA_GLEAM_CSS}
</style>

<script>
(() => {
  const dock = document.getElementById('sctaThumbPill');
  const btn = dock?.querySelector('[data-thumb-btn]');
  const label = dock?.querySelector('.scta-thumb-label');
  if (!dock || !btn || !label) return;
  let showCta = false, paused = false, lastY = window.scrollY;
  setInterval(() => {
    if (paused) return;
    showCta = !showCta;
    btn.classList.toggle('is-cta', showCta);
    label.textContent = showCta ? 'Falar no WhatsApp →' : '28 ativos';
  }, 2700);
  ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => btn.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => btn.addEventListener(ev, () => { paused = false; }));
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY + 4 && y > 60) { showCta = false; btn.classList.remove('is-cta'); label.textContent = '28 ativos'; }
    else if (y < lastY - 4) { showCta = true; btn.classList.add('is-cta'); label.textContent = 'Falar no WhatsApp →'; }
    lastY = y;
  }, { passive: true });
})();
</script>`;
    /* ========================================================================
       COMPONENTES BASE COMPLETOS (BOTÕES, NAVEGAÇÃO, CARDS, INPUTS, PREÇOS,
       ASSINATURAS, FAIXAS & HEADLINES)
       ======================================================================== */
    case 'engraved-btn':
      return `<!-- Botão Borda Dupla Gravada -->
<button class="btn-engraved" type="button">Borda Gravada</button>

<style>
.btn-engraved {
  --r: ${config.radius ?? '12px'};
  position: relative;
  padding: 13px 26px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  color: ${t.textPrimary};
  background: linear-gradient(180deg, ${t.surface2} 0%, ${t.compBg} 100%);
  border: 1px solid ${t.borderStrong};
  border-radius: var(--r);
  box-shadow:
    inset 0 1px 0 ${t.isLight ? '#ffffff' : 'rgba(255,255,255,0.18)'},
    inset 0 0 0 3px ${t.pageBg},
    inset 0 0 0 4px ${t.borderBase};
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.16s ease, border-color 0.2s ease;
}
.btn-engraved:hover { border-color: ${t.textPrimary}; transform: translateY(-1px); }
.btn-engraved:active { transform: scale(0.98); }
</style>`;

    case 'split-action-btn':
      return `<!-- Botão Dividido com Menu Rápido -->
<div class="split-btn-group" id="splitActionGroup">
  <button type="button" class="split-main-act">Publicar agora</button>
  <button type="button" class="split-drop-act" aria-label="Mais opções" aria-expanded="false">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
  </button>
  <div class="split-popover" role="menu" hidden>
    <button type="button">Salvar rascunho</button>
    <button type="button">Agendar envio</button>
  </div>
</div>

<style>
.split-btn-group {
  --r: ${config.radius ?? '12px'};
  position: relative;
  display: inline-flex;
  align-items: stretch;
  border-radius: var(--r);
  background-color: ${t.textPrimary};
  color: ${t.pageBg};
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
}
.split-main-act {
  padding: 12px 18px;
  font-family: inherit; font-size: 13.5px; font-weight: 600;
  color: inherit; background: transparent; border: none;
  border-radius: var(--r) 0 0 var(--r); cursor: pointer;
}
.split-drop-act {
  padding: 0 12px; color: inherit; background: transparent; border: none;
  border-left: 1px solid rgba(128, 128, 128, 0.28);
  border-radius: 0 var(--r) var(--r) 0;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
}
.split-drop-act svg { width: 14px; height: 14px; transition: transform 0.2s ease; }
.split-btn-group.open .split-drop-act svg { transform: rotate(180deg); }
.split-popover {
  position: absolute; top: calc(100% + 8px); right: 0; min-width: 175px; padding: 5px;
  border-radius: 12px; background-color: ${t.compBg}; border: 1px solid ${t.borderStrong};
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.35);
  display: flex; flex-direction: column; gap: 2px; z-index: 20;
}
.split-popover[hidden] { display: none; }
.split-popover button {
  width: 100%; padding: 8px 10px; font-family: inherit; font-size: 12.5px;
  color: ${t.textSecondary}; background: transparent; border: none; border-radius: 8px; text-align: left; cursor: pointer;
}
.split-popover button:hover { background-color: ${t.surface2}; color: ${t.textPrimary}; }
</style>

<script>
(() => {
  const grp = document.getElementById('splitActionGroup');
  if (!grp) return;
  const toggle = grp.querySelector('.split-drop-act');
  const menu = grp.querySelector('.split-popover');
  toggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = grp.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    if (menu) menu.hidden = !open;
  });
  document.addEventListener('click', (e) => {
    if (!grp.contains(e.target)) {
      grp.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
      if (menu) menu.hidden = true;
    }
  });
})();
</script>`;

    case 'liquid-navbar': {
      const nlgRim = { subtle: '0.40', medium: '0.65', strong: '0.92' }[intensity];
      const nlgBody = { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity];
      return `<!-- Navbar Liquid Glass Retrátil -->
<header class="navbar-liquid" id="navbarLiquid">
  <a href="#inicio" class="nav-brand"><span class="nav-dot"></span><span>SuaMarca</span></a>
  <nav class="nav-links">
    <a href="#design">Design</a>
    <a href="#sistema">Sistema</a>
    <a href="#contato">Contato</a>
  </nav>
  <button class="nav-cta" type="button">Explorar</button>
</header>

<style>
.navbar-liquid {
  position: sticky; top: 16px; width: 100%; max-width: 960px; margin: 0 auto;
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 22px; border-radius: 20px;
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.52) 55%, rgba(255,255,255,0.78) 100%)' : `linear-gradient(180deg, rgba(255,255,255,${Number(nlgBody) + 0.06}) 0%, rgba(255,255,255,${(Number(nlgBody) * 0.35).toFixed(3)}) 55%, rgba(255,255,255,${nlgBody}) 100%)`};
  backdrop-filter: blur(20px) saturate(190%); -webkit-backdrop-filter: blur(20px) saturate(190%);
  border: 1px solid ${t.isLight ? 'rgba(0,0,0,0.1)' : `rgba(255,255,255,${(Number(nlgRim) * 0.42).toFixed(2)})`};
  box-shadow: inset 0 1.5px 1px ${t.isLight ? '#ffffff' : `rgba(255,255,255,${nlgRim})`}, 0 12px 32px rgba(0,0,0,${t.isLight ? '0.08' : '0.35'});
  transition: max-width 0.45s cubic-bezier(0.34,1.4,0.64,1), padding 0.45s ease, border-radius 0.45s ease;
  z-index: 40;
}
.navbar-liquid.is-scrolled { max-width: 560px; padding: 8px 12px 8px 18px; border-radius: 999px; }
.nav-brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; font-size: 14.5px; color: ${t.textPrimary}; text-decoration: none; }
.nav-dot { width: 8px; height: 8px; border-radius: 50%; background: ${t.textPrimary}; }
.nav-links { display: flex; align-items: center; gap: 20px; }
.nav-links a { font-size: 13.5px; color: ${t.textSecondary}; text-decoration: none; transition: color 0.15s ease; }
.nav-links a:hover { color: ${t.textPrimary}; }
.nav-cta { padding: 8px 16px; font-family: inherit; font-size: 13px; font-weight: 500; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
@media (max-width: 640px) { .nav-links { display: none; } }
</style>

<script>
(() => {
  const nav = document.getElementById('navbarLiquid');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
</script>`;
    }

    case 'segmented-tabs':
      return `<!-- Abas Segmentadas Minimalistas -->
<div class="segmented-demo" role="tablist" id="segmentedTabs">
  <button type="button" role="tab" aria-selected="true" class="seg-tab active">Visão Geral</button>
  <button type="button" role="tab" aria-selected="false" class="seg-tab">Integrações</button>
  <button type="button" role="tab" aria-selected="false" class="seg-tab">Configurações</button>
</div>

<style>
.segmented-demo {
  display: inline-flex; padding: 4px; border-radius: 12px;
  background-color: ${t.compBg}; border: 1px solid ${t.borderBase}; gap: 4px;
}
.seg-tab {
  padding: 7px 16px; font-family: inherit; font-size: 13px; font-weight: 500;
  color: ${t.textSecondary}; background: transparent; border: none; border-radius: 8px;
  cursor: pointer; white-space: nowrap; transition: all 0.2s ease;
}
.seg-tab.active { background-color: ${t.textPrimary}; color: ${t.pageBg}; }
</style>

<script>
document.querySelectorAll('#segmentedTabs .seg-tab').forEach((tab, _i, all) => {
  tab.addEventListener('click', () => {
    all.forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
  });
});
</script>`;

    case 'sliding-navbar':
      return `<!-- Navbar com Pílula Deslizante -->
<header class="navbar-sliding">
  <a href="#inicio" class="nav-brand"><span class="nav-dot"></span><span>Studio</span></a>
  <nav class="sliding-links" id="slidingNavLinks">
    <span class="nav-slider-pill" aria-hidden="true"></span>
    <button type="button" class="sliding-link active">Início</button>
    <button type="button" class="sliding-link">Trabalho</button>
    <button type="button" class="sliding-link">Arquivo</button>
  </nav>
  <button class="nav-cta" type="button">Contato</button>
</header>

<style>
.navbar-sliding {
  width: 100%; max-width: 660px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between;
  padding: 6px 8px 6px 18px; border-radius: 999px; background-color: ${t.compBg}; border: 1px solid ${t.borderBase};
  box-shadow: 0 10px 26px rgba(0,0,0,${t.isLight ? '0.06' : '0.24'});
}
.nav-brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; font-size: 14.5px; color: ${t.textPrimary}; text-decoration: none; }
.nav-dot { width: 8px; height: 8px; border-radius: 50%; background: ${t.textPrimary}; }
.sliding-links { position: relative; display: inline-flex; align-items: center; padding: 2px; }
.nav-slider-pill {
  position: absolute; top: 0; left: 0; height: 100%; border-radius: 999px;
  background-color: ${t.surface2}; border: 1px solid ${t.borderBase};
  transition: transform 0.32s cubic-bezier(0.22,1,0.36,1), width 0.32s cubic-bezier(0.22,1,0.36,1);
  pointer-events: none; z-index: 0;
}
.sliding-link {
  position: relative; z-index: 1; padding: 6px 14px; font-family: inherit; font-size: 13px; font-weight: 500;
  color: ${t.textSecondary}; background: transparent; border: none; border-radius: 999px; cursor: pointer;
}
.sliding-link.active, .sliding-link:hover { color: ${t.textPrimary}; }
.nav-cta { padding: 8px 16px; font-family: inherit; font-size: 13px; font-weight: 500; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>

<script>
(() => {
  const nav = document.getElementById('slidingNavLinks');
  const pill = nav?.querySelector('.nav-slider-pill');
  const links = nav?.querySelectorAll('.sliding-link');
  if (!nav || !pill || !links?.length) return;
  const move = (btn) => {
    links.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    pill.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
    pill.style.width = btn.offsetWidth + 'px';
  };
  links.forEach((btn) => {
    btn.addEventListener('click', () => move(btn));
    btn.addEventListener('mouseenter', () => move(btn));
  });
  move(links[0]);
})();
</script>`;

    case 'editorial-navbar':
      return `<!-- Navbar Editorial com Barra de Progresso -->
<header class="navbar-editorial" id="editorialNavbar">
  <a href="#inicio" class="nav-brand"><span>Revista.01</span></a>
  <span class="editorial-meta">Guia de Arquitetura Minimalista • 4 min</span>
  <button class="editorial-cta" type="button">Assinar</button>
  <div class="nav-progress-track"><div class="nav-progress-fill" id="editorialProgress"></div></div>
</header>

<style>
.navbar-editorial {
  position: sticky; top: 0; width: 100%; display: flex; align-items: center; justify-content: space-between;
  padding: 14px 20px; background-color: ${t.compBg};
  border-top: 1px solid ${t.borderBase}; border-bottom: 1px solid ${t.borderBase}; z-index: 40;
}
.nav-brand { font-weight: 600; font-size: 14.5px; color: ${t.textPrimary}; text-decoration: none; }
.editorial-meta { font-size: 12px; color: ${t.textSecondary}; }
.editorial-cta { padding: 6px 12px; font-family: inherit; font-size: 12px; font-weight: 500; border-radius: 8px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
.editorial-cta:hover { color: ${t.textPrimary}; border-color: ${t.borderStrong}; }
.nav-progress-track { position: absolute; left: 0; bottom: -1px; width: 100%; height: 2px; background: transparent; }
.nav-progress-fill { height: 100%; width: 38%; background-color: ${t.textPrimary}; transition: width 0.15s ease-out; }
@media (max-width: 640px) { .editorial-meta { display: none; } }
</style>

<script>
(() => {
  const fill = document.getElementById('editorialProgress');
  if (!fill) return;
  const sync = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.round((window.scrollY / h) * 100)) : 38;
    fill.style.width = pct + '%';
  };
  window.addEventListener('scroll', sync, { passive: true });
})();
</script>`;

    case 'split-navbar':
      return `<!-- Navbar Minimalista com Drawer -->
<div class="navbar-split-wrap" id="splitNavbar">
  <div class="navbar-split-bar">
    <a href="#inicio" class="nav-brand"><span class="badge-dot"></span><span>Estúdio.br</span></a>
    <div class="split-right">
      <button class="nav-cta" type="button">Agendar</button>
      <button class="menu-toggle-btn" type="button" aria-label="Abrir menu" aria-expanded="false">
        <span></span><span></span>
      </button>
    </div>
  </div>
  <div class="split-drawer">
    <div class="split-drawer-inner">
      <div class="split-drawer-links">
        <a href="#servicos">01. Serviços</a>
        <a href="#casos">02. Estudos de Caso</a>
        <a href="#sobre">03. Sobre</a>
        <a href="#contato">04. Contato</a>
      </div>
    </div>
  </div>
</div>

<style>
.navbar-split-wrap { width: 100%; max-width: 680px; margin: 0 auto; border-radius: 18px; background-color: ${t.compBg}; border: 1px solid ${t.borderBase}; overflow: hidden; }
.navbar-split-bar { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px 12px 20px; }
.nav-brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; font-size: 14.5px; color: ${t.textPrimary}; text-decoration: none; }
.badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; }
.split-right { display: inline-flex; align-items: center; gap: 8px; }
.nav-cta { padding: 8px 16px; font-family: inherit; font-size: 13px; font-weight: 500; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
.menu-toggle-btn { width: 34px; height: 34px; border-radius: 999px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textPrimary}; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; cursor: pointer; }
.menu-toggle-btn span { width: 14px; height: 1.5px; background: currentColor; border-radius: 2px; transition: transform 0.25s ease; }
.navbar-split-wrap.open .menu-toggle-btn span:first-child { transform: translateY(2.75px) rotate(45deg); }
.navbar-split-wrap.open .menu-toggle-btn span:last-child { transform: translateY(-2.75px) rotate(-45deg); }
.split-drawer { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.32s cubic-bezier(0.22,1,0.36,1); }
.navbar-split-wrap.open .split-drawer { grid-template-rows: 1fr; }
.split-drawer-inner { overflow: hidden; }
.split-drawer-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; padding: 12px 16px 16px; border-top: 1px solid ${t.borderBase}; }
.split-drawer-links a { padding: 9px 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid transparent; font-size: 13px; font-weight: 500; color: ${t.textSecondary}; text-decoration: none; }
.split-drawer-links a:hover { color: ${t.textPrimary}; border-color: ${t.borderBase}; }
</style>

<script>
(() => {
  const wrap = document.getElementById('splitNavbar');
  const btn = wrap?.querySelector('.menu-toggle-btn');
  btn?.addEventListener('click', () => {
    const open = wrap.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
})();
</script>`;

    case 'megamenu-navbar':
      return `<!-- Navbar com Mega Menu Limpo -->
<div class="navbar-mega-wrap" id="megaNavbar">
  <header class="navbar-mega">
    <a href="#inicio" class="nav-brand"><span class="nav-dot"></span><span>Plataforma</span></a>
    <button type="button" class="mega-trigger" aria-expanded="false">
      <span>Produtos</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <button class="nav-cta" type="button">Entrar</button>
  </header>
  <div class="mega-popover">
    <a href="#analytics" class="mega-item">
      <strong>Analytics em Tempo Real</strong>
      <span>Métricas e funis sem latência</span>
    </a>
    <a href="#automacao" class="mega-item">
      <strong>Fluxos Automatizados</strong>
      <span>Gatilhos e webhooks visuais</span>
    </a>
  </div>
</div>

<style>
.navbar-mega-wrap { position: relative; width: 100%; max-width: 680px; margin: 0 auto; }
.navbar-mega { display: flex; align-items: center; justify-content: space-between; padding: 11px 18px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; }
.nav-brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; font-size: 14.5px; color: ${t.textPrimary}; text-decoration: none; }
.nav-dot { width: 8px; height: 8px; border-radius: 50%; background: ${t.textPrimary}; }
.mega-trigger { display: inline-flex; align-items: center; gap: 5px; padding: 6px 11px; font-family: inherit; font-size: 13px; font-weight: 500; color: ${t.textSecondary}; background: transparent; border: 1px solid transparent; border-radius: 999px; cursor: pointer; }
.mega-trigger:hover, .navbar-mega-wrap.open .mega-trigger { color: ${t.textPrimary}; background: ${t.surface2}; border-color: ${t.borderBase}; }
.mega-trigger svg { width: 13px; height: 13px; transition: transform 0.2s ease; }
.navbar-mega-wrap.open .mega-trigger svg { transform: rotate(180deg); }
.nav-cta { padding: 8px 16px; font-family: inherit; font-size: 13px; font-weight: 500; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
.mega-popover {
  position: absolute; top: calc(100% + 8px); left: 50%; transform: translateX(-50%) translateY(-6px);
  width: min(100%, 460px); padding: 12px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderStrong};
  box-shadow: 0 20px 44px rgba(0,0,0,0.42); display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
  opacity: 0; pointer-events: none; transition: opacity 0.2s ease, transform 0.2s ease; z-index: 35;
}
.navbar-mega-wrap.open .mega-popover { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0); }
.mega-item { padding: 10px 12px; border-radius: 11px; background: ${t.surface2}; border: 1px solid transparent; text-decoration: none; display: flex; flex-direction: column; gap: 3px; }
.mega-item:hover { border-color: ${t.borderStrong}; }
.mega-item strong { font-size: 12.5px; color: ${t.textPrimary}; }
.mega-item span { font-size: 11.5px; color: ${t.textSecondary}; }
</style>

<script>
(() => {
  const wrap = document.getElementById('megaNavbar');
  const btn = wrap?.querySelector('.mega-trigger');
  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = wrap.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (wrap && !wrap.contains(e.target)) {
      wrap.classList.remove('open');
      btn?.setAttribute('aria-expanded', 'false');
    }
  });
})();
</script>`;

    case 'search-navbar':
      return `<!-- Navbar com Barra de Busca Integrada -->
<header class="navbar-search-bar">
  <a href="#inicio" class="nav-brand"><span class="nav-dot"></span><span>Docs.ui</span></a>
  <div class="nav-inline-search">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
    </svg>
    <input type="text" placeholder="Pesquisar..." aria-label="Pesquisar na barra" />
  </div>
  <button class="nav-cta" type="button">Guia</button>
</header>

<style>
.navbar-search-bar {
  width: 100%; max-width: 660px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between;
  gap: 12px; padding: 8px 12px 8px 18px; border-radius: 999px; background: ${t.compBg}; border: 1px solid ${t.borderBase};
}
.nav-brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; font-size: 14.5px; color: ${t.textPrimary}; text-decoration: none; }
.nav-dot { width: 8px; height: 8px; border-radius: 50%; background: ${t.textPrimary}; }
.nav-inline-search { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; }
.nav-inline-search input { width: 96px; border: none; background: transparent; font-family: inherit; font-size: 12.5px; color: ${t.textPrimary}; outline: none; transition: width 0.28s ease; }
.nav-inline-search:focus-within { border-color: ${t.borderStrong}; }
.nav-inline-search:focus-within input { width: 155px; }
.nav-cta { padding: 8px 16px; font-family: inherit; font-size: 13px; font-weight: 500; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>`;

    case 'bento-card':
      return `<!-- Card Bento com Reflexo na Borda -->
<div class="bento-reflexo">
  <div class="bento-icon">✦</div>
  <h4>Card Bento Reflexo</h4>
  <p>Superfície fosca com feixe de luz contínuo percorrendo todo o perímetro da borda.</p>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.bento-reflexo {
  position: relative; width: 100%; max-width: 310px; padding: 20px; border-radius: ${config.radius ?? '18px'};
  background-color: ${t.compBg}; isolation: isolate; display: flex; flex-direction: column; gap: 10px; font-family: inherit;
}
.bento-reflexo::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
  animation: girar-reflexo ${speed} linear infinite;
}
.bento-icon { width: 32px; height: 32px; border-radius: 9px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; align-items: center; justify-content: center; font-size: 14px; color: ${t.textPrimary}; }
.bento-reflexo h4 { margin: 0; font-size: 14.5px; font-weight: 600; color: ${t.textPrimary}; }
.bento-reflexo p { margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t.textSecondary}; }
</style>`;

    case 'bento-liquid': {
      const clgRim = { subtle: '0.40', medium: '0.65', strong: '0.92' }[intensity];
      const clgBody = { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity];
      return `<!-- Card Liquid Glass (Apple) -->
<div class="bento-liquid">
  <div class="bento-icon">◈</div>
  <h4>Card Liquid Glass</h4>
  <p>Vidro translúcido com borda especular e refração interna inspirada no iOS/macOS.</p>
</div>

<style>
.bento-liquid {
  position: relative; width: 100%; max-width: 310px; padding: 20px; border-radius: ${config.radius ?? '22px'};
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.52) 55%, rgba(255,255,255,0.78) 100%)' : `linear-gradient(180deg, rgba(255,255,255,${Number(clgBody) + 0.06}) 0%, rgba(255,255,255,${(Number(clgBody) * 0.35).toFixed(3)}) 55%, rgba(255,255,255,${clgBody}) 100%)`};
  backdrop-filter: blur(20px) saturate(190%); -webkit-backdrop-filter: blur(20px) saturate(190%);
  border: 1px solid ${t.isLight ? 'rgba(0,0,0,0.1)' : `rgba(255,255,255,${(Number(clgRim) * 0.42).toFixed(2)})`};
  box-shadow: inset 0 1.5px 1px ${t.isLight ? '#ffffff' : `rgba(255,255,255,${clgRim})`}, 0 14px 32px rgba(0,0,0,${t.isLight ? '0.08' : '0.35'});
  overflow: hidden; isolation: isolate; display: flex; flex-direction: column; gap: 10px; font-family: inherit;
  transition: transform 0.4s cubic-bezier(0.34,1.56,0.64,1);
}
.bento-liquid:hover { transform: translateY(-2px) scale(1.01); }
.bento-icon { width: 32px; height: 32px; border-radius: 9px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; align-items: center; justify-content: center; font-size: 14px; color: ${t.textPrimary}; }
.bento-liquid h4 { margin: 0; font-size: 14.5px; font-weight: 600; color: ${t.textPrimary}; }
.bento-liquid p { margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t.textSecondary}; }
</style>`;
    }

    case 'spotlight-card':
      return `<!-- Card Spotlight com Cursor -->
<div class="card-spotlight">
  <div class="bento-icon">☼</div>
  <h4>Card Spotlight</h4>
  <p>Mova o cursor sobre este bloco para revelar uma auréola suave de iluminação.</p>
</div>

<style>
.card-spotlight {
  --mx: 50%; --my: 50%; position: relative; width: 100%; max-width: 310px; padding: 20px; border-radius: 18px;
  background-color: ${t.compBg}; border: 1px solid ${t.borderBase}; overflow: hidden; isolation: isolate;
  display: flex; flex-direction: column; gap: 10px; font-family: inherit;
}
.card-spotlight::before {
  content: ""; position: absolute; inset: 0;
  background: radial-gradient(180px circle at var(--mx) var(--my), ${t.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.11)'}, transparent 70%);
  opacity: 0; transition: opacity 0.25s ease; pointer-events: none;
}
.card-spotlight:hover::before { opacity: 1; }
.card-spotlight > * { position: relative; z-index: 1; }
.bento-icon { width: 32px; height: 32px; border-radius: 9px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; align-items: center; justify-content: center; font-size: 14px; color: ${t.textPrimary}; }
.card-spotlight h4 { margin: 0; font-size: 14.5px; font-weight: 600; color: ${t.textPrimary}; }
.card-spotlight p { margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('.card-spotlight').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});
</script>`;

    case 'tilt-card':
      return `<!-- Card Perspectiva 3D -->
<div class="tilt-wrapper">
  <div class="card-tilt">
    <div class="bento-icon">❖</div>
    <h4>Card Perspectiva 3D</h4>
    <p>Inclina suavemente conforme a posição do cursor com reflexo especular deslizante.</p>
  </div>
</div>

<style>
.tilt-wrapper { perspective: 800px; width: 100%; max-width: 310px; }
.card-tilt {
  --rx: 0deg; --ry: 0deg; --gx: 50%; --gy: 50%;
  position: relative; width: 100%; padding: 20px; border-radius: 18px;
  background: linear-gradient(160deg, ${t.surface2} 0%, ${t.compBg} 100%);
  border: 1px solid ${t.borderBase};
  box-shadow: inset 0 1px 0 ${t.isLight ? '#ffffff' : 'rgba(255,255,255,0.14)'}, 0 14px 30px rgba(0,0,0,${t.isLight ? '0.07' : '0.28'});
  transform: rotateX(var(--rx)) rotateY(var(--ry)); transform-style: preserve-3d;
  transition: transform 0.35s cubic-bezier(0.22,1,0.36,1); overflow: hidden;
  display: flex; flex-direction: column; gap: 10px; font-family: inherit;
}
.card-tilt::after {
  content: ""; position: absolute; inset: 0;
  background: radial-gradient(160px circle at var(--gx) var(--gy), rgba(255,255,255,0.16), transparent 70%);
  opacity: 0; transition: opacity 0.25s ease; pointer-events: none;
}
.card-tilt:hover::after { opacity: 1; }
.bento-icon { width: 32px; height: 32px; border-radius: 9px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; align-items: center; justify-content: center; font-size: 14px; color: ${t.textPrimary}; }
.card-tilt h4 { margin: 0; font-size: 14.5px; font-weight: 600; color: ${t.textPrimary}; }
.card-tilt p { margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t.textSecondary}; }
</style>

<script>
document.querySelectorAll('.card-tilt').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    card.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
    card.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
    card.style.setProperty('--gx', Math.round(px * 100) + '%');
    card.style.setProperty('--gy', Math.round(py * 100) + '%');
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
});
</script>`;

    case 'reveal-card':
      return `<!-- Card Acetinado com Ação -->
<div class="card-reveal">
  <h4>Card Acetinado</h4>
  <p>Superfície translúcida com rodapé de ação que ganha contraste ao passar o mouse.</p>
  <div class="reveal-footer">
    <span>Explorar detalhes</span>
    <span>→</span>
  </div>
</div>

<style>
.card-reveal {
  width: 100%; max-width: 310px; padding: 20px; border-radius: 18px;
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(248,248,250,0.7) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)'};
  backdrop-filter: blur(12px); border: 1px solid ${t.borderBase};
  display: flex; flex-direction: column; gap: 8px; font-family: inherit;
  transition: transform 0.3s cubic-bezier(0.22,1,0.36,1), border-color 0.25s ease;
}
.card-reveal:hover { transform: translateY(-3px); border-color: ${t.borderStrong}; }
.card-reveal h4 { margin: 0; font-size: 14.5px; font-weight: 600; color: ${t.textPrimary}; }
.card-reveal p { margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t.textSecondary}; }
.reveal-footer {
  display: flex; align-items: center; justify-content: space-between; margin-top: 6px; padding-top: 10px;
  border-top: 1px solid ${t.borderBase}; font-size: 12px; font-weight: 500; color: ${t.textPrimary};
  opacity: 0.65; transform: translateY(3px); transition: opacity 0.25s ease, transform 0.25s ease;
}
.card-reveal:hover .reveal-footer { opacity: 1; transform: translateY(0); }
</style>`;

    case 'profile-card':
      return `<!-- Card Perfil & Estatísticas -->
<div class="card-profile">
  <div class="profile-header">
    <div class="profile-avatar">LM</div>
    <div>
      <h4>Lucas Mendes</h4>
      <span>Design Engineer • SP</span>
    </div>
  </div>
  <div class="profile-stats">
    <div><strong>48</strong><span>Projetos</span></div>
    <div><strong>12k</strong><span>Seguidores</span></div>
    <div><strong>4.9</strong><span>Nota</span></div>
  </div>
</div>

<style>
.card-profile {
  width: 100%; max-width: 310px; padding: 20px; border-radius: 18px;
  background: linear-gradient(180deg, ${t.surface2} 0%, ${t.compBg} 100%);
  border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 14px; font-family: inherit;
}
.profile-header { display: flex; align-items: center; gap: 12px; }
.profile-header h4 { margin: 0; font-size: 14px; font-weight: 600; color: ${t.textPrimary}; }
.profile-header span { font-size: 12px; color: ${t.textSecondary}; }
.profile-avatar {
  width: 42px; height: 42px; border-radius: 50%; background: ${t.compBg}; border: 1px solid ${t.borderStrong};
  display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; color: ${t.textPrimary}; flex-shrink: 0;
}
.profile-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding-top: 10px; border-top: 1px solid ${t.borderBase}; text-align: center; font-variant-numeric: tabular-nums; }
.profile-stats strong { display: block; font-size: 14px; color: ${t.textPrimary}; }
.profile-stats span { font-size: 11px; color: ${t.textSecondary}; }
</style>`;

    case 'changelog-card':
      return `<!-- Card Linha do Tempo (Changelog) -->
<div class="card-timeline">
  <div class="timeline-item"><strong>v2.4 • Liquid Glass</strong><span>Novos componentes translúcidos</span></div>
  <div class="timeline-item"><strong>v2.3 • Reflexo Especular</strong><span>Bordas animadas com @property</span></div>
  <div class="timeline-item"><strong>v2.2 • Tema Claro</strong><span>Tokens calibrados para cerâmica</span></div>
</div>

<style>
.card-timeline {
  width: 100%; max-width: 310px; padding: 18px 20px; border-radius: 18px;
  background-color: ${t.compBg}; border: 1px solid ${t.borderBase};
  display: flex; flex-direction: column; gap: 12px; font-family: inherit;
}
.timeline-item { position: relative; padding-left: 18px; display: flex; flex-direction: column; gap: 2px; }
.timeline-item::before { content: ""; position: absolute; left: 0; top: 5px; width: 7px; height: 7px; border-radius: 50%; background-color: ${t.textPrimary}; }
.timeline-item:not(:last-child)::after { content: ""; position: absolute; left: 3px; top: 15px; bottom: -10px; width: 1px; background-color: ${t.borderStrong}; }
.timeline-item strong { font-size: 12.5px; color: ${t.textPrimary}; }
.timeline-item span { font-size: 11.5px; color: ${t.textSecondary}; }
</style>`;

    case 'compare-slider-card':
      return `<!-- Card Comparador Antes e Depois -->
<div class="card-compare" style="--split: 52%;">
  <div class="compare-layer compare-after"><span>Depois</span><strong>Acabamento Fosco</strong></div>
  <div class="compare-layer compare-before"><span>Antes</span><strong>Contraste Base</strong></div>
  <div class="compare-divider"><span class="compare-knob">↔</span></div>
  <input type="range" min="10" max="90" value="52" class="compare-range" aria-label="Comparar antes e depois" />
</div>

<style>
.card-compare {
  --split: 52%; position: relative; width: 100%; max-width: 310px; height: 132px;
  border-radius: 16px; border: 1px solid ${t.borderBase}; overflow: hidden; user-select: none; font-family: inherit;
}
.compare-layer { position: absolute; inset: 0; padding: 18px; display: flex; flex-direction: column; justify-content: space-between; }
.compare-layer span { font-size: 11px; font-weight: 500; color: ${t.textSecondary}; }
.compare-layer strong { font-size: 13px; color: ${t.textPrimary}; }
.compare-after { background-color: ${t.compBg}; text-align: right; }
.compare-before { background: linear-gradient(135deg, ${t.surface2}, ${t.pageBg}); clip-path: inset(0 calc(100% - var(--split)) 0 0); }
.compare-divider { position: absolute; top: 0; bottom: 0; left: var(--split); width: 2px; background-color: ${t.textPrimary}; transform: translateX(-50%); pointer-events: none; }
.compare-knob { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 26px; height: 26px; border-radius: 50%; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.35); }
.compare-range { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; margin: 0; }
</style>

<script>
document.querySelectorAll('.card-compare .compare-range').forEach((rng) => {
  rng.addEventListener('input', () => {
    rng.closest('.card-compare').style.setProperty('--split', rng.value + '%');
  });
});
</script>`;

    case 'reflexo-input':
      return `<!-- Input E-mail com Reflexo no Foco -->
<form class="input-reflexo-wrap" onsubmit="event.preventDefault(); this.querySelector('button').textContent='Inscrito!';">
  <input type="email" class="input-reflexo-field" placeholder="seu@email.com" required />
  <button type="submit" class="input-reflexo-btn">Assinar</button>
</form>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.input-reflexo-wrap {
  position: relative; width: 100%; max-width: 320px; display: flex; align-items: center;
  padding: 4px 4px 4px 14px; border-radius: 999px; background-color: ${t.compBg}; isolation: isolate;
}
.input-reflexo-wrap::before {
  content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 72%, ${t.peak} 88%, ${t.borderBase} 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; opacity: 0.45; transition: opacity 0.25s ease;
}
.input-reflexo-wrap:focus-within::before { opacity: 1; animation: girar-reflexo ${speed} linear infinite; }
.input-reflexo-field { flex: 1; min-width: 0; border: none; background: transparent; font-family: inherit; font-size: 13px; color: ${t.textPrimary}; outline: none; }
.input-reflexo-btn { padding: 7px 14px; font-family: inherit; font-size: 12px; font-weight: 500; color: ${t.pageBg}; background-color: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>`;

    case 'liquid-input':
      return `<!-- Campo de Busca Liquid Glass -->
<div class="input-liquid-glass">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
  </svg>
  <input type="text" placeholder="Buscar no sistema..." aria-label="Buscar no sistema" />
</div>

<style>
.input-liquid-glass {
  width: 100%; max-width: 320px; display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-radius: 999px;
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.55) 55%, rgba(255,255,255,0.8) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.05) 55%, rgba(255,255,255,0.12) 100%)'};
  backdrop-filter: blur(18px) saturate(190%); -webkit-backdrop-filter: blur(18px) saturate(190%);
  border: 1px solid ${t.isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.24)'};
  box-shadow: inset 0 1.5px 1px rgba(255,255,255,0.55), 0 8px 22px rgba(0,0,0,${t.isLight ? '0.06' : '0.28'});
  transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), border-color 0.2s ease;
}
.input-liquid-glass:focus-within { transform: scale(1.02); border-color: ${t.borderStrong}; }
.input-liquid-glass svg { width: 15px; height: 15px; color: ${t.textSecondary}; flex-shrink: 0; }
.input-liquid-glass input { flex: 1; min-width: 0; border: none; background: transparent; font-family: inherit; font-size: 13.5px; color: ${t.textPrimary}; outline: none; }
</style>`;

    case 'floating-input':
      return `<!-- Input com Rótulo Flutuante -->
<div class="floating-field">
  <input type="text" class="floating-input" placeholder=" " aria-label="Nome completo" />
  <label class="floating-label">Nome completo</label>
</div>

<style>
.floating-field { position: relative; width: 100%; max-width: 320px; font-family: inherit; }
.floating-input {
  width: 100%; padding: 20px 14px 8px; font-family: inherit; font-size: 13.5px;
  color: ${t.textPrimary}; background-color: ${t.compBg}; border: 1px solid ${t.borderBase};
  border-radius: 12px; outline: none; transition: border-color 0.2s ease; box-sizing: border-box;
}
.floating-input:focus { border-color: ${t.textPrimary}; }
.floating-label {
  position: absolute; left: 14px; top: 50%; transform: translateY(-50%); font-size: 13.5px;
  color: ${t.textSecondary}; pointer-events: none; transform-origin: left top;
  transition: transform 0.2s cubic-bezier(0.22,1,0.36,1), color 0.2s ease;
}
.floating-input:focus ~ .floating-label,
.floating-input:not(:placeholder-shown) ~ .floating-label { transform: translateY(-135%) scale(0.78); }
</style>`;

    case 'command-input':
      return `<!-- Barra de Comando (Atalho ⌘K) -->
<div class="command-input-box">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  <input type="text" id="cmdQuickInput" placeholder="Ir para..." aria-label="Busca rápida" />
  <kbd class="kbd-shortcut">⌘ K</kbd>
</div>

<style>
.command-input-box {
  width: 100%; max-width: 320px; display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: 12px; background-color: ${t.compBg}; border: 1px solid ${t.borderBase};
}
.command-input-box:focus-within { border-color: ${t.borderStrong}; }
.command-input-box svg { width: 15px; height: 15px; color: ${t.textSecondary}; flex-shrink: 0; }
.command-input-box input { flex: 1; min-width: 0; border: none; background: transparent; font-family: inherit; font-size: 13px; color: ${t.textPrimary}; outline: none; }
.kbd-shortcut {
  display: inline-flex; align-items: center; padding: 3px 7px; font-family: ui-monospace, monospace; font-size: 11px;
  color: ${t.textSecondary}; background-color: ${t.surface2}; border: 1px solid ${t.borderBase}; border-bottom-width: 2px; border-radius: 6px;
}
</style>

<script>
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    document.getElementById('cmdQuickInput')?.focus();
  }
});
</script>`;

    case 'token-input':
      return `<!-- Input de Chave de API (Ocultar / Copiar) -->
<div class="token-input-box" id="tokenBox">
  <input type="password" value="sk_live_98a7f6c4d2e1b0" readonly aria-label="Chave de API" />
  <button type="button" class="icon-action-btn" data-toggle title="Mostrar/Ocultar" aria-label="Mostrar chave">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
  </button>
  <button type="button" class="icon-action-btn" data-copy title="Copiar" aria-label="Copiar chave">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
  </button>
</div>

<style>
.token-input-box { width: 100%; max-width: 320px; display: flex; align-items: center; gap: 6px; padding: 6px 8px 6px 14px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; }
.token-input-box input { flex: 1; min-width: 0; border: none; background: transparent; font-family: ui-monospace, monospace; font-size: 12.5px; color: ${t.textPrimary}; outline: none; }
.icon-action-btn { width: 30px; height: 30px; border-radius: 8px; border: 1px solid transparent; background: transparent; color: ${t.textSecondary}; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.icon-action-btn:hover { color: ${t.textPrimary}; background: ${t.surface2}; border-color: ${t.borderBase}; }
.icon-action-btn svg { width: 14px; height: 14px; }
</style>

<script>
(() => {
  const box = document.getElementById('tokenBox');
  const inp = box?.querySelector('input');
  box?.querySelector('[data-toggle]')?.addEventListener('click', () => {
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  });
  box?.querySelector('[data-copy]')?.addEventListener('click', () => {
    if (inp && navigator.clipboard) navigator.clipboard.writeText(inp.value);
  });
})();
</script>`;

    case 'tags-input':
      return `<!-- Input de Tags Removíveis -->
<div class="tags-input-box" id="tagsBox">
  <span class="tag-chip">Design <button type="button" aria-label="Remover Design">×</button></span>
  <span class="tag-chip">UI Kit <button type="button" aria-label="Remover UI Kit">×</button></span>
  <input type="text" placeholder="+ Tag (Enter)" aria-label="Adicionar tag" />
</div>

<style>
.tags-input-box { width: 100%; max-width: 320px; min-height: 44px; padding: 6px 10px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-family: inherit; }
.tag-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 7px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 12px; color: ${t.textPrimary}; }
.tag-chip button { border: none; background: transparent; color: ${t.textSecondary}; font-size: 13px; cursor: pointer; }
.tags-input-box input { flex: 1; min-width: 72px; border: none; background: transparent; font-family: inherit; font-size: 12.5px; color: ${t.textPrimary}; outline: none; }
</style>

<script>
(() => {
  const box = document.getElementById('tagsBox');
  const inp = box?.querySelector('input');
  if (!box || !inp) return;
  box.addEventListener('click', (e) => {
    if (e.target.closest('.tag-chip button')) e.target.closest('.tag-chip').remove();
  });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && inp.value.trim()) {
      e.preventDefault();
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.textContent = inp.value.trim() + ' ';
      const btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = '×';
      chip.appendChild(btn);
      box.insertBefore(chip, inp);
      inp.value = '';
    }
  });
})();
</script>`;

    case 'select-input':
      return `<!-- Select Customizado Estilizado -->
<div class="custom-select" id="customSelect">
  <button type="button" class="select-trigger" aria-expanded="false">
    <span>Ambiente: Produção</span>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
  </button>
  <div class="select-menu" role="listbox" hidden>
    <button type="button" class="select-option selected">Ambiente: Produção</button>
    <button type="button" class="select-option">Ambiente: Homologação</button>
    <button type="button" class="select-option">Ambiente: Desenvolvimento</button>
  </div>
</div>

<style>
.custom-select { position: relative; width: 100%; max-width: 320px; font-family: inherit; }
.select-trigger { width: 100%; padding: 10px 14px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; font-size: 13px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
.select-trigger svg { width: 14px; height: 14px; color: ${t.textSecondary}; transition: transform 0.2s ease; }
.custom-select.open .select-trigger svg { transform: rotate(180deg); }
.select-menu { position: absolute; top: calc(100% + 6px); left: 0; right: 0; padding: 5px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; box-shadow: 0 14px 32px rgba(0,0,0,0.35); display: flex; flex-direction: column; gap: 2px; z-index: 25; }
.select-menu[hidden] { display: none; }
.select-option { padding: 8px 10px; border-radius: 8px; border: none; background: transparent; color: ${t.textSecondary}; font-family: inherit; font-size: 12.5px; text-align: left; cursor: pointer; }
.select-option:hover, .select-option.selected { background: ${t.surface2}; color: ${t.textPrimary}; }
</style>

<script>
(() => {
  const root = document.getElementById('customSelect');
  const trig = root?.querySelector('.select-trigger');
  const menu = root?.querySelector('.select-menu');
  const label = trig?.querySelector('span');
  if (!root || !trig || !menu) return;
  trig.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = root.classList.toggle('open');
    trig.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  });
  menu.querySelectorAll('.select-option').forEach((opt) => {
    opt.addEventListener('click', () => {
      menu.querySelectorAll('.select-option').forEach((o) => o.classList.remove('selected'));
      opt.classList.add('selected');
      if (label) label.textContent = opt.textContent;
      root.classList.remove('open');
      trig.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
    });
  });
})();
</script>`;

    case 'slider-input':
      return `<!-- Slider com Brilho Especular -->
<div class="slider-widget" id="sliderWidget">
  <div class="slider-head">
    <span>Intensidade do brilho</span>
    <span class="slider-val-pill">72%</span>
  </div>
  <input type="range" min="0" max="100" value="72" class="specular-range" aria-label="Intensidade do brilho" />
</div>

<style>
.slider-widget { width: 100%; max-width: 320px; padding: 14px 16px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 10px; font-family: inherit; }
.slider-head { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; color: ${t.textSecondary}; }
.slider-val-pill { padding: 2px 8px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-family: ui-monospace, monospace; font-size: 11.5px; color: ${t.textPrimary}; }
.specular-range { -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 999px; border: 1px solid ${t.borderBase}; background: linear-gradient(90deg, ${t.textPrimary} 72%, ${t.surface2} 72%); outline: none; cursor: pointer; }
.specular-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 18px; height: 18px; border-radius: 50%; background: ${t.textPrimary}; border: 2px solid ${t.pageBg}; cursor: pointer; }
</style>

<script>
(() => {
  const wrap = document.getElementById('sliderWidget');
  const rng = wrap?.querySelector('.specular-range');
  const pill = wrap?.querySelector('.slider-val-pill');
  rng?.addEventListener('input', () => {
    if (pill) pill.textContent = rng.value + '%';
    rng.style.background = 'linear-gradient(90deg, ${t.textPrimary} ' + rng.value + '%, ${t.surface2} ' + rng.value + '%)';
  });
})();
</script>`;

    case 'pricing-pro-reflexo':
      return `<!-- Card Plano Pro com Reflexo na Borda -->
<div class="pricing-card-reflexo">
  <div class="pricing-head">
    <span class="pricing-plan-name">Plano Pro</span>
    <span class="offer-tag">Mais escolhido</span>
  </div>
  <div class="price-row">
    <span class="price-old">R$ 119</span>
    <span class="price-main">R$ 79</span>
    <span class="price-period">/mês</span>
  </div>
  <ul class="pricing-features">
    <li>✓ Projetos e domínios ilimitados</li>
    <li>✓ Suporte prioritário em 2h</li>
  </ul>
  <button type="button" class="cta-full">Aproveitar oferta</button>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.pricing-card-reflexo { position: relative; width: 100%; max-width: 310px; padding: 20px; border-radius: 20px; background: ${t.compBg}; isolation: isolate; display: flex; flex-direction: column; gap: 14px; font-family: inherit; }
.pricing-card-reflexo::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.pricing-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.offer-tag { padding: 3px 9px; font-size: 11px; font-weight: 600; border-radius: 999px; background: ${t.textPrimary}; color: ${t.pageBg}; }
.price-row { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
.price-old { font-size: 13px; color: ${t.textSecondary}; text-decoration: line-through; }
.price-main { font-size: 28px; font-weight: 700; letter-spacing: -0.03em; color: ${t.textPrimary}; }
.price-period { font-size: 12px; color: ${t.textSecondary}; }
.pricing-features { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 7px; font-size: 12.5px; color: ${t.textSecondary}; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>`;

    case 'pricing-liquid-offer':
      return `<!-- Card Oferta Liquid Glass -->
<div class="pricing-card-liquid">
  <div class="pricing-head">
    <span class="pricing-plan-name">Studio Pass</span>
    <span class="offer-tag discount">-40% OFF</span>
  </div>
  <div class="price-row">
    <span class="price-old">R$ 149</span>
    <span class="price-main">R$ 89</span>
    <span class="price-period">/mês</span>
  </div>
  <button type="button" class="cta-full">Garantir 40% OFF</button>
</div>

<style>
.pricing-card-liquid {
  position: relative; width: 100%; max-width: 310px; padding: 20px; border-radius: 22px; font-family: inherit;
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.52) 55%, rgba(255,255,255,0.78) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 55%, rgba(255,255,255,0.14) 100%)'};
  backdrop-filter: blur(20px) saturate(190%); border: 1px solid ${t.isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.28)'};
  box-shadow: inset 0 1.5px 1px rgba(255,255,255,0.65), 0 14px 32px rgba(0,0,0,0.35);
  display: flex; flex-direction: column; gap: 14px;
}
.pricing-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.offer-tag.discount { padding: 3px 9px; font-size: 11px; font-weight: 600; border-radius: 999px; background: rgba(34,197,94,0.14); color: #22c55e; border: 1px solid rgba(34,197,94,0.28); }
.price-row { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
.price-old { font-size: 13px; color: ${t.textSecondary}; text-decoration: line-through; }
.price-main { font-size: 28px; font-weight: 700; letter-spacing: -0.03em; color: ${t.textPrimary}; }
.price-period { font-size: 12px; color: ${t.textSecondary}; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>`;

    case 'pricing-flash-banner':
      return `<!-- Oferta por Tempo Limitado -->
<div class="flash-offer-card">
  <div class="pricing-head">
    <span class="pricing-plan-name">Oferta de Lançamento</span>
    <span class="offer-tag discount">CUPOM40</span>
  </div>
  <div class="countdown-row">
    <span>Encerra em</span>
    <span class="countdown-timer" id="flashTimer">02h : 48m : 19s</span>
  </div>
  <button type="button" class="cta-full">Resgatar desconto</button>
</div>

<style>
.flash-offer-card { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.pricing-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.offer-tag.discount { padding: 3px 9px; font-size: 11px; font-weight: 600; border-radius: 999px; background: rgba(34,197,94,0.14); color: #22c55e; border: 1px solid rgba(34,197,94,0.28); }
.countdown-row { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; border-radius: 11px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 12px; color: ${t.textSecondary}; }
.countdown-timer { font-family: ui-monospace, monospace; font-weight: 600; color: ${t.textPrimary}; font-variant-numeric: tabular-nums; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>

<script>
(() => {
  const el = document.getElementById('flashTimer');
  if (!el) return;
  let sec = 10099;
  const pad = (n) => String(n).padStart(2, '0');
  setInterval(() => {
    sec = sec > 0 ? sec - 1 : 10099;
    el.textContent = pad(Math.floor(sec / 3600)) + 'h : ' + pad(Math.floor((sec % 3600) / 60)) + 'm : ' + pad(sec % 60) + 's';
  }, 1000);
})();
</script>`;

    case 'pricing-lifetime-pass':
      return `<!-- Acesso Vitalício com Barra de Vagas -->
<div class="lifetime-card">
  <div class="pricing-head">
    <span class="pricing-plan-name">Acesso Vitalício</span>
    <span class="pricing-sub">Pagamento único</span>
  </div>
  <div class="price-row"><span class="price-main">R$ 297</span><span class="price-period">sem mensalidades</span></div>
  <div class="scarcity-track"><div class="scarcity-fill"></div></div>
  <div class="scarcity-caption"><span>86% vendido</span><span>Restam 14 vagas</span></div>
  <button type="button" class="cta-full">Garantir acesso vitalício</button>
</div>

<style>
.lifetime-card { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.pricing-head { display: flex; align-items: center; justify-content: space-between; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.pricing-sub { font-size: 11px; color: ${t.textSecondary}; }
.price-row { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
.price-main { font-size: 28px; font-weight: 700; color: ${t.textPrimary}; }
.price-period { font-size: 12px; color: ${t.textSecondary}; }
.scarcity-track { width: 100%; height: 7px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; overflow: hidden; }
.scarcity-fill { width: 86%; height: 100%; border-radius: 999px; background: ${t.textPrimary}; }
.scarcity-caption { display: flex; justify-content: space-between; font-size: 11.5px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>`;

    case 'pricing-compare-mini':
      return `<!-- Comparativo Compacto de Planos -->
<div class="mini-tiers">
  <div class="tier-box">
    <span class="tier-name">Starter</span>
    <strong>R$ 29</strong>
    <button type="button" class="tier-btn-outline">Começar</button>
  </div>
  <div class="tier-box featured">
    <span class="tier-name">Scale • Pro</span>
    <strong>R$ 79</strong>
    <button type="button" class="tier-btn-solid">Assinar</button>
  </div>
</div>

<style>
.mini-tiers { width: 100%; max-width: 310px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-family: inherit; }
.tier-box { padding: 14px 12px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 8px; }
.tier-box.featured { border-color: ${t.textPrimary}; }
.tier-name { font-size: 11px; font-weight: 500; color: ${t.textSecondary}; }
.tier-box strong { font-size: 20px; color: ${t.textPrimary}; font-variant-numeric: tabular-nums; }
.tier-btn-outline { width: 100%; padding: 6px; font-size: 12px; font-weight: 500; border-radius: 8px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
.tier-btn-solid { width: 100%; padding: 6px; font-size: 12px; font-weight: 600; border-radius: 8px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; cursor: pointer; }
</style>`;

    case 'pricing-bundle-card':
      return `<!-- Card Pacote Combinado -->
<div class="pricing-card-reflexo">
  <div class="pricing-head">
    <span class="pricing-plan-name">Combo Completo</span>
    <span class="offer-tag discount">Economize R$ 118</span>
  </div>
  <div class="bundle-pills">
    <span class="bundle-chip">UI Kit Pro</span>
    <span class="bundle-chip">Templates</span>
    <span class="bundle-chip">Ícones</span>
  </div>
  <div class="price-row"><span class="price-old">R$ 267</span><span class="price-main">R$ 149</span><span class="price-period">pacote único</span></div>
  <button type="button" class="cta-full">Garantir combo</button>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.pricing-card-reflexo { position: relative; width: 100%; max-width: 310px; padding: 20px; border-radius: 20px; background: ${t.compBg}; isolation: isolate; display: flex; flex-direction: column; gap: 14px; font-family: inherit; }
.pricing-card-reflexo::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.pricing-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.offer-tag.discount { padding: 3px 9px; font-size: 11px; font-weight: 600; border-radius: 999px; background: rgba(34,197,94,0.14); color: #22c55e; border: 1px solid rgba(34,197,94,0.28); }
.bundle-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.bundle-chip { padding: 4px 9px; border-radius: 8px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 11.5px; color: ${t.textSecondary}; }
.price-row { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
.price-old { font-size: 13px; color: ${t.textSecondary}; text-decoration: line-through; }
.price-main { font-size: 28px; font-weight: 700; color: ${t.textPrimary}; }
.price-period { font-size: 12px; color: ${t.textSecondary}; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>`;

    case 'pricing-enterprise-card':
      return `<!-- Card Plano Corporativo (Enterprise) -->
<div class="enterprise-card">
  <div class="pricing-head">
    <span class="pricing-plan-name">Enterprise</span>
    <span class="ent-sla">SLA 99,99%</span>
  </div>
  <div class="price-main">Sob consulta</div>
  <p class="ent-desc">Infraestrutura dedicada, SSO SAML e gerente de conta exclusivo.</p>
  <button type="button" class="ent-cta">Falar com especialista</button>
</div>

<style>
.enterprise-card { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.pricing-head { display: flex; align-items: center; justify-content: space-between; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.ent-sla { font-size: 11px; color: ${t.textSecondary}; }
.price-main { font-size: 23px; font-weight: 700; color: ${t.textPrimary}; }
.ent-desc { margin: 0; font-size: 12px; line-height: 1.5; color: ${t.textSecondary}; }
.ent-cta { width: 100%; padding: 10px; font-family: inherit; font-size: 12px; font-weight: 500; border-radius: 999px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
.ent-cta:hover { color: ${t.textPrimary}; border-color: ${t.borderStrong}; }
</style>`;

    case 'pricing-trial-card':
      return `<!-- Chamada Teste Grátis 14 Dias -->
<div class="flash-offer-card">
  <div class="pricing-head">
    <span class="pricing-plan-name">Teste Grátis</span>
    <span class="offer-tag">14 dias</span>
  </div>
  <div class="price-row"><span class="price-main">R$ 0</span><span class="price-period">sem cartão de crédito</span></div>
  <button type="button" class="cta-full">Começar teste grátis</button>
</div>

<style>
.flash-offer-card { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.pricing-head { display: flex; align-items: center; justify-content: space-between; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.offer-tag { padding: 3px 9px; font-size: 11px; font-weight: 600; border-radius: 999px; background: ${t.textPrimary}; color: ${t.pageBg}; }
.price-row { display: flex; align-items: baseline; gap: 8px; }
.price-main { font-size: 28px; font-weight: 700; color: ${t.textPrimary}; }
.price-period { font-size: 12px; color: ${t.textSecondary}; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>`;

    case 'sub-billing-toggle':
      return `<!-- Seletor Mensal / Anual -->
<div class="sub-widget" id="subBilling">
  <div class="billing-switch">
    <button type="button" class="billing-opt active" data-cycle="monthly">Mensal</button>
    <button type="button" class="billing-opt" data-cycle="yearly">Anual <span class="save-chip">-25%</span></button>
  </div>
  <div class="price-row">
    <span class="price-main">R$ 99</span>
    <span class="price-period">/mês cobrado mensalmente</span>
  </div>
  <button type="button" class="cta-full">Continuar com plano</button>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.billing-switch { display: grid; grid-template-columns: 1fr 1fr; padding: 3px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.billing-opt { padding: 6px 10px; font-family: inherit; font-size: 12px; font-weight: 500; color: ${t.textSecondary}; background: transparent; border: none; border-radius: 999px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; }
.billing-opt.active { background: ${t.textPrimary}; color: ${t.pageBg}; }
.save-chip { font-size: 10px; font-weight: 700; padding: 1px 5px; border-radius: 999px; background: rgba(34,197,94,0.2); color: #22c55e; }
.price-row { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
.price-main { font-size: 28px; font-weight: 700; color: ${t.textPrimary}; }
.price-period { font-size: 12px; color: ${t.textSecondary}; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
</style>

<script>
(() => {
  const wrap = document.getElementById('subBilling');
  const main = wrap?.querySelector('.price-main');
  const period = wrap?.querySelector('.price-period');
  wrap?.querySelectorAll('.billing-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      wrap.querySelectorAll('.billing-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const yearly = btn.dataset.cycle === 'yearly';
      if (main) main.textContent = yearly ? 'R$ 74' : 'R$ 99';
      if (period) period.textContent = yearly ? '/mês no plano anual' : '/mês cobrado mensalmente';
    });
  });
})();
</script>`;

    case 'sub-status-card':
      return `<!-- Card Status da Assinatura -->
<div class="sub-widget">
  <div class="sub-status-row"><span class="pricing-plan-name">Plano Pro</span><span class="active-pill">● Ativa</span></div>
  <p class="sub-note">Próxima cobrança de <strong>R$ 79,00</strong> em 26 Dez, 2026.</p>
  <div class="card-mask-pill"><span>Cartão •••• 4242</span><button type="button" class="alter-btn">Alterar</button></div>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.sub-status-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.active-pill { display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgba(34,197,94,0.12); color: #22c55e; border: 1px solid rgba(34,197,94,0.25); }
.sub-note { margin: 0; font-size: 12px; color: ${t.textSecondary}; }
.sub-note strong { color: ${t.textPrimary}; }
.card-mask-pill { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 12px; color: ${t.textSecondary}; }
.alter-btn { padding: 3px 8px; font-size: 11px; border-radius: 6px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
</style>`;

    case 'sub-usage-meter':
      return `<!-- Medidor de Uso da Conta -->
<div class="sub-widget">
  <div class="sub-status-row"><span class="pricing-plan-name">Créditos Mensais</span><span class="usage-pct">84%</span></div>
  <div class="usage-bar-track"><div class="usage-bar-fill"></div></div>
  <div class="sub-status-row"><span class="usage-txt">8.420 de 10.000 usados</span><button type="button" class="upgrade-btn">Upgrade</button></div>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.sub-status-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.usage-pct { padding: 2px 8px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-family: ui-monospace, monospace; font-size: 11.5px; color: ${t.textPrimary}; }
.usage-bar-track { width: 100%; height: 7px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; overflow: hidden; }
.usage-bar-fill { width: 84%; height: 100%; border-radius: 999px; background: linear-gradient(90deg, ${t.textSecondary}, ${t.textPrimary}); }
.usage-txt { font-size: 11.5px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
.upgrade-btn { padding: 5px 10px; font-size: 11px; font-weight: 600; border-radius: 8px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; cursor: pointer; }
</style>`;

    case 'sub-seat-stepper':
      return `<!-- Seletor de Assentos (Stepper) -->
<div class="sub-widget" id="seatStepper">
  <div class="sub-status-row"><span class="pricing-plan-name">Assentos da Equipe</span><span class="seat-unit">R$ 29 / membro</span></div>
  <div class="seat-stepper-box">
    <button type="button" class="step-btn" data-step="-1" aria-label="Diminuir assentos">−</button>
    <strong class="seat-count">5 membros</strong>
    <button type="button" class="step-btn" data-step="1" aria-label="Aumentar assentos">+</button>
  </div>
  <div class="sub-status-row"><span class="seat-unit">Total recorrente</span><strong class="seat-total">R$ 145/mês</strong></div>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.sub-status-row { display: flex; align-items: center; justify-content: space-between; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.seat-unit { font-size: 11.5px; color: ${t.textSecondary}; }
.seat-stepper-box { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-variant-numeric: tabular-nums; }
.step-btn { width: 28px; height: 28px; border-radius: 8px; border: 1px solid ${t.borderBase}; background: ${t.compBg}; color: ${t.textPrimary}; font-size: 15px; font-weight: 600; cursor: pointer; }
.seat-total { font-size: 14px; color: ${t.textPrimary}; font-variant-numeric: tabular-nums; }
</style>

<script>
(() => {
  const wrap = document.getElementById('seatStepper');
  const cnt = wrap?.querySelector('.seat-count');
  const tot = wrap?.querySelector('.seat-total');
  let seats = 5;
  wrap?.querySelectorAll('.step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      seats = Math.max(1, Math.min(99, seats + Number(btn.dataset.step)));
      if (cnt) cnt.textContent = seats + (seats === 1 ? ' membro' : ' membros');
      if (tot) tot.textContent = 'R$ ' + (seats * 29) + '/mês';
    });
  });
})();
</script>`;

    case 'sub-checkout-summary':
      return `<!-- Resumo de Checkout Recorrente -->
<div class="sub-widget">
  <div class="checkout-line"><span>Plano Pro (Anual)</span><span>R$ 948,00</span></div>
  <div class="checkout-line checkout-discount"><span>Desconto primeiro ano</span><span>− R$ 237,00</span></div>
  <div class="checkout-total"><span>Total hoje</span><span>R$ 711,00</span></div>
  <button type="button" class="cta-full">Confirmar assinatura</button>
  <span class="guarantee-note">Cancele quando quiser • Garantia de 7 dias</span>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; font-variant-numeric: tabular-nums; }
.checkout-line { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; color: ${t.textSecondary}; }
.checkout-discount { color: #22c55e; }
.checkout-total { display: flex; align-items: center; justify-content: space-between; padding-top: 8px; border-top: 1px solid ${t.borderBase}; font-size: 14px; font-weight: 600; color: ${t.textPrimary}; }
.cta-full { width: 100%; padding: 11px 18px; font-family: inherit; font-size: 13px; font-weight: 600; color: ${t.pageBg}; background: ${t.textPrimary}; border: none; border-radius: 999px; cursor: pointer; }
.guarantee-note { text-align: center; font-size: 11px; color: ${t.textSecondary}; }
</style>`;

    case 'sub-coupon-widget':
      return `<!-- Aplicador de Cupom Promocional -->
<div class="sub-widget" id="subCoupon">
  <div class="sub-status-row"><span class="pricing-plan-name">Cupom de Desconto</span><span class="coupon-badge" hidden>-20% ativo</span></div>
  <div class="coupon-row">
    <input type="text" class="coupon-input" value="BEMVINDO20" aria-label="Código do cupom" />
    <button type="button" class="coupon-btn">Aplicar</button>
  </div>
  <span class="coupon-msg">Clique em aplicar para validar o desconto na fatura.</span>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.sub-status-row { display: flex; align-items: center; justify-content: space-between; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.coupon-badge { padding: 3px 9px; font-size: 11px; font-weight: 600; border-radius: 999px; background: rgba(34,197,94,0.14); color: #22c55e; border: 1px solid rgba(34,197,94,0.28); }
.coupon-row { display: flex; align-items: center; gap: 6px; }
.coupon-input { flex: 1; min-width: 0; padding: 8px 11px; border-radius: 10px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textPrimary}; font-family: ui-monospace, monospace; font-size: 12px; text-transform: uppercase; outline: none; }
.coupon-btn { padding: 8px 12px; font-size: 12px; font-weight: 600; border-radius: 8px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; cursor: pointer; }
.coupon-msg { font-size: 11.5px; color: ${t.textSecondary}; }
</style>

<script>
(() => {
  const wrap = document.getElementById('subCoupon');
  const inp = wrap?.querySelector('.coupon-input');
  const badge = wrap?.querySelector('.coupon-badge');
  const msg = wrap?.querySelector('.coupon-msg');
  wrap?.querySelector('.coupon-btn')?.addEventListener('click', () => {
    const valid = (inp?.value || '').trim().length >= 4;
    if (badge) badge.hidden = !valid;
    if (msg) msg.textContent = valid ? 'Desconto de 20% aplicado na próxima fatura.' : 'Informe um código válido';
  });
})();
</script>`;

    case 'sub-invoices-card':
      return `<!-- Histórico Compacto de Faturas -->
<div class="sub-widget">
  <div class="sub-status-row"><span class="pricing-plan-name">Últimas Faturas</span><span class="inv-year">2026</span></div>
  <div class="invoice-row"><span>Nov 2026 • R$ 79,00</span><button type="button" class="pdf-btn">PDF</button></div>
  <div class="invoice-row"><span>Out 2026 • R$ 79,00</span><button type="button" class="pdf-btn">PDF</button></div>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 10px; font-family: inherit; }
.sub-status-row { display: flex; align-items: center; justify-content: space-between; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.inv-year { font-size: 11px; color: ${t.textSecondary}; }
.invoice-row { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 12px; color: ${t.textSecondary}; font-variant-numeric: tabular-nums; }
.pdf-btn { padding: 2px 8px; font-size: 11px; border-radius: 6px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
.pdf-btn:hover { color: ${t.textPrimary}; }
</style>`;

    case 'sub-retention-card':
      return `<!-- Card de Retenção e Pausa -->
<div class="sub-widget" id="subRetention">
  <div class="sub-status-row"><span class="pricing-plan-name">Precisa de uma pausa?</span><span class="ret-status">Ativa</span></div>
  <p class="ret-desc">Congele sua cobrança por 30 dias mantendo seus projetos salvos.</p>
  <button type="button" class="ret-btn">Pausar por 30 dias</button>
</div>

<style>
.sub-widget { width: 100%; max-width: 310px; padding: 18px; border-radius: 18px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.sub-status-row { display: flex; align-items: center; justify-content: space-between; }
.pricing-plan-name { font-size: 13.5px; font-weight: 600; color: ${t.textPrimary}; }
.ret-status { font-size: 11px; color: ${t.textSecondary}; }
.ret-desc { margin: 0; font-size: 12px; color: ${t.textSecondary}; }
.ret-btn { width: 100%; padding: 9px; font-family: inherit; font-size: 12px; font-weight: 500; border-radius: 999px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
.ret-btn:hover { color: ${t.textPrimary}; border-color: ${t.borderStrong}; }
</style>

<script>
(() => {
  const wrap = document.getElementById('subRetention');
  const st = wrap?.querySelector('.ret-status');
  const btn = wrap?.querySelector('.ret-btn');
  let paused = false;
  btn?.addEventListener('click', () => {
    paused = !paused;
    if (st) st.textContent = paused ? 'Pausada (30d)' : 'Ativa';
    btn.textContent = paused ? 'Retomar assinatura' : 'Pausar por 30 dias';
  });
})();
</script>`;

    case 'banner-announcement-reflexo':
      return `<!-- Faixa de Anúncio com Reflexo na Borda -->
<div class="faixa-reflexo" id="faixaReflexo">
  <div class="faixa-left"><span class="faixa-tag">Novidade</span><span>Versão 2.4 disponível com componentes prontos.</span></div>
  <div class="faixa-right"><a href="#novidades" class="faixa-link">Ver novidades →</a><button type="button" class="faixa-close" aria-label="Fechar faixa">×</button></div>
</div>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.faixa-reflexo { position: relative; width: 100%; max-width: 720px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px; border-radius: 999px; background: ${t.compBg}; isolation: isolate; font-family: inherit; }
.faixa-reflexo::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 74%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.faixa-left { display: inline-flex; align-items: center; gap: 10px; font-size: 13px; color: ${t.textPrimary}; }
.faixa-tag { padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; background: ${t.textPrimary}; color: ${t.pageBg}; }
.faixa-right { display: inline-flex; align-items: center; gap: 10px; }
.faixa-link { font-size: 12.5px; font-weight: 500; color: ${t.textPrimary}; text-decoration: none; }
.faixa-close { width: 24px; height: 24px; border-radius: 50%; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
</style>

<script>
document.querySelector('#faixaReflexo .faixa-close')?.addEventListener('click', () => {
  document.getElementById('faixaReflexo')?.remove();
});
</script>`;

    case 'banner-liquid-glass':
      return `<!-- Faixa Promocional Liquid Glass -->
<div class="faixa-liquid">
  <div class="faixa-left"><span class="badge-dot"></span><span>Assine o plano anual hoje e ganhe <strong>2 meses grátis</strong>.</span></div>
  <button type="button" class="faixa-cta">Resgatar</button>
</div>

<style>
.faixa-liquid {
  position: relative; width: 100%; max-width: 720px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 12px; padding: 11px 18px; border-radius: 16px; font-family: inherit;
  background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.55) 55%, rgba(255,255,255,0.8) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 55%, rgba(255,255,255,0.12) 100%)'};
  backdrop-filter: blur(20px) saturate(190%); border: 1px solid ${t.isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.26)'};
}
.faixa-left { display: inline-flex; align-items: center; gap: 10px; font-size: 13px; color: ${t.textPrimary}; }
.badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; }
.faixa-cta { padding: 6px 12px; font-family: inherit; font-size: 12px; font-weight: 600; border-radius: 8px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; cursor: pointer; }
</style>`;

    case 'banner-marquee':
      return `<!-- Letreiro Rolante Infinito (Marquee) -->
<div class="faixa-marquee">
  <div class="marquee-track">
    <div class="marquee-group">
      <span class="marquee-item"><strong>Zero dependências</strong></span><span class="marquee-sep">✦</span>
      <span class="marquee-item">Acabamento fosco & especular</span><span class="marquee-sep">✦</span>
      <span class="marquee-item"><strong>Escuro & Claro</strong> nativos</span><span class="marquee-sep">✦</span>
    </div>
    <div class="marquee-group" aria-hidden="true">
      <span class="marquee-item"><strong>Zero dependências</strong></span><span class="marquee-sep">✦</span>
      <span class="marquee-item">Acabamento fosco & especular</span><span class="marquee-sep">✦</span>
      <span class="marquee-item"><strong>Escuro & Claro</strong> nativos</span><span class="marquee-sep">✦</span>
    </div>
  </div>
</div>

<style>
.faixa-marquee { position: relative; width: 100%; padding: 13px 0; border-top: 1px solid ${t.borderBase}; border-bottom: 1px solid ${t.borderBase}; background: ${t.compBg}; overflow: hidden; display: flex; -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%); font-family: inherit; }
.marquee-track { display: flex; width: max-content; animation: deslizar-faixa 22s linear infinite; }
.faixa-marquee:hover .marquee-track { animation-play-state: paused; }
.marquee-group { display: flex; align-items: center; gap: 28px; padding-right: 28px; flex-shrink: 0; }
.marquee-item { font-size: 13px; color: ${t.textSecondary}; white-space: nowrap; }
.marquee-item strong { color: ${t.textPrimary}; }
.marquee-sep { color: ${t.textSecondary}; font-size: 11px; }
@keyframes deslizar-faixa { from { transform: translateX(0); } to { transform: translateX(-50%); } }
</style>`;

    case 'banner-floating-notice':
      return `<!-- Faixa Flutuante de Cookies e Privacidade -->
<div class="faixa-flutuante" id="cookieNotice">
  <p>Usamos cookies essenciais para melhorar sua experiência de navegação.</p>
  <div class="cookie-actions">
    <button type="button" class="btn-outline" data-dismiss>Recusar</button>
    <button type="button" class="btn-solid" data-dismiss>Aceitar</button>
  </div>
</div>

<style>
.faixa-flutuante { width: 100%; max-width: 680px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; font-family: inherit; }
.faixa-flutuante p { margin: 0; font-size: 12.5px; color: ${t.textSecondary}; }
.cookie-actions { display: inline-flex; gap: 8px; }
.btn-outline { padding: 6px 12px; font-size: 12px; font-weight: 500; border-radius: 8px; border: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; cursor: pointer; }
.btn-solid { padding: 6px 12px; font-size: 12px; font-weight: 600; border-radius: 8px; border: none; background: ${t.textPrimary}; color: ${t.pageBg}; cursor: pointer; }
</style>

<script>
document.querySelectorAll('#cookieNotice [data-dismiss]').forEach((b) => {
  b.addEventListener('click', () => document.getElementById('cookieNotice')?.remove());
});
</script>`;

    case 'banner-crisscross-opposed':
      return `<!-- Faixas Cruzadas em Direções Opostas (Crisscross Marquee) -->
<div class="crisscross-stage">
  <div class="crisscross-tape tape-back"><div class="tape-track move-left">
    <div class="tape-group"><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span><span>ATÉ <span class="tape-accent">50% OFF</span></span><span class="tape-dot">✦</span></div>
    <div class="tape-group" aria-hidden="true"><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span><span>ATÉ <span class="tape-accent">50% OFF</span></span><span class="tape-dot">✦</span></div>
  </div></div>
  <div class="crisscross-tape tape-front"><div class="tape-track move-right">
    <div class="tape-group"><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span><span>OFERTA POR TEMPO LIMITADO</span><span class="tape-dot">✦</span></div>
    <div class="tape-group" aria-hidden="true"><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span><span>OFERTA POR TEMPO LIMITADO</span><span class="tape-dot">✦</span></div>
  </div></div>
</div>

<style>
.crisscross-stage { position: relative; width: 100%; height: 176px; border-radius: 14px; background: ${t.pageBg}; border: 1px solid ${t.borderBase}; display: flex; align-items: center; justify-content: center; overflow: hidden; font-family: inherit; }
.crisscross-tape { position: absolute; left: -6%; width: 112%; padding: 10px 0; display: flex; overflow: hidden; user-select: none; }
.tape-back { transform: rotate(4.2deg); z-index: 1; background: #16161a; border-top: 1px solid rgba(255,255,255,0.1); border-bottom: 1px solid rgba(255,255,255,0.1); opacity: 0.88; }
.tape-front { transform: rotate(-4.2deg); z-index: 2; background: linear-gradient(180deg, #18181d 0%, #0e0e11 100%); border-top: 1px solid rgba(255,255,255,0.18); border-bottom: 1px solid rgba(255,255,255,0.12); box-shadow: 0 14px 28px rgba(0,0,0,0.58); }
.tape-track { display: flex; width: max-content; }
.move-left { animation: tape-left 18s linear infinite; }
.move-right { animation: tape-right 16s linear infinite; }
.crisscross-stage:hover .tape-track { animation-play-state: paused; }
.tape-group { display: flex; align-items: center; gap: 22px; padding-right: 22px; flex-shrink: 0; font-size: 13px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #f4f4f5; white-space: nowrap; }
.tape-accent { color: #ff453a; }
.tape-dot { font-size: 10px; opacity: 0.45; }
@keyframes tape-left { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes tape-right { from { transform: translateX(-50%); } to { transform: translateX(0); } }
</style>`;

    case 'banner-crisscross-glass':
      return `<!-- Faixas Cruzadas Liquid Glass -->
<div class="crisscross-stage">
  <div class="crisscross-tape tape-back"><div class="tape-track move-left">
    <div class="tape-group"><span>ACESSO ANTECIPADO <span class="tape-accent">VIP</span></span><span class="tape-dot">✦</span><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span></div>
    <div class="tape-group" aria-hidden="true"><span>ACESSO ANTECIPADO <span class="tape-accent">VIP</span></span><span class="tape-dot">✦</span><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span></div>
  </div></div>
  <div class="crisscross-tape tape-glass-front"><div class="tape-track move-right">
    <div class="tape-group"><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span><span>CUPOM <span class="tape-accent">PRO40</span></span><span class="tape-dot">✦</span></div>
    <div class="tape-group" aria-hidden="true"><span>BLACK FRIDAY <span class="tape-accent">SALE</span></span><span class="tape-dot">✦</span><span>CUPOM <span class="tape-accent">PRO40</span></span><span class="tape-dot">✦</span></div>
  </div></div>
</div>

<style>
.crisscross-stage { position: relative; width: 100%; height: 176px; border-radius: 14px; background: ${t.pageBg}; border: 1px solid ${t.borderBase}; display: flex; align-items: center; justify-content: center; overflow: hidden; font-family: inherit; }
.crisscross-tape { position: absolute; left: -6%; width: 112%; padding: 10px 0; display: flex; overflow: hidden; user-select: none; }
.tape-back { transform: rotate(4.2deg); z-index: 1; background: #16161a; opacity: 0.88; }
.tape-glass-front { transform: rotate(-4.2deg); z-index: 2; background: ${t.isLight ? 'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.52) 55%, rgba(255,255,255,0.78) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.06) 55%, rgba(255,255,255,0.14) 100%)'}; backdrop-filter: blur(12px) saturate(180%); border-top: 1px solid rgba(255,255,255,0.42); border-bottom: 1px solid rgba(255,255,255,0.2); }
.tape-track { display: flex; width: max-content; }
.move-left { animation: tape-left 18s linear infinite; }
.move-right { animation: tape-right 16s linear infinite; }
.crisscross-stage:hover .tape-track { animation-play-state: paused; }
.tape-group { display: flex; align-items: center; gap: 22px; padding-right: 22px; flex-shrink: 0; font-size: 13px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #f4f4f5; white-space: nowrap; }
.tape-glass-front .tape-group { color: ${t.isLight ? '#18181b' : '#f4f4f5'}; }
.tape-accent { color: #ff453a; }
.tape-dot { font-size: 10px; opacity: 0.45; }
@keyframes tape-left { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes tape-right { from { transform: translateX(-50%); } to { transform: translateX(0); } }
</style>`;

    case 'banner-corner-ribbon':
      return `<!-- Fita de Destaque em Canto (Ribbon) -->
<div class="ribbon-demo-box">
  <span class="corner-ribbon">Destaque</span>
  <h4>Plano Studio</h4>
  <p>Fita diagonal ancorada a 45° no canto superior sem sobrepor o conteúdo.</p>
</div>

<style>
.ribbon-demo-box { position: relative; width: 100%; max-width: 300px; padding: 22px 20px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; overflow: hidden; font-family: inherit; }
.ribbon-demo-box h4 { margin: 0 0 4px; font-size: 14px; font-weight: 600; color: ${t.textPrimary}; }
.ribbon-demo-box p { margin: 0; font-size: 12px; color: ${t.textSecondary}; line-height: 1.5; }
.corner-ribbon { position: absolute; top: 16px; right: -34px; width: 126px; padding: 4px 0; text-align: center; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: ${t.pageBg}; background: ${t.textPrimary}; transform: rotate(45deg); }
</style>`;

    case 'banner-divider':
      return `<!-- Faixa Divisória Minimalista -->
<div class="faixa-divisor"><span class="divisor-pill">Recursos Principais</span></div>

<style>
.faixa-divisor { width: 100%; display: flex; align-items: center; gap: 14px; font-family: inherit; }
.faixa-divisor::before, .faixa-divisor::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, ${t.borderStrong}, transparent); }
.divisor-pill { padding: 5px 14px; border-radius: 999px; font-size: 11.5px; font-weight: 500; color: ${t.textSecondary}; background: ${t.compBg}; border: 1px solid ${t.borderBase}; white-space: nowrap; }
</style>`;

    case 'banner-social-proof':
      return `<!-- Faixa de Prova Social -->
<div class="social-proof-banner">
  <div class="avatar-stack" aria-hidden="true"><span>AL</span><span>MR</span><span>JC</span><span>+</span></div>
  <span>★★★★★ <strong>4.9/5</strong> por +1.420 times em produção</span>
</div>

<style>
.social-proof-banner { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; padding: 10px 18px; border-radius: 999px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; font-family: inherit; font-size: 12.5px; color: ${t.textSecondary}; }
.social-proof-banner strong { color: ${t.textPrimary}; }
.avatar-stack { display: inline-flex; align-items: center; }
.avatar-stack span { width: 24px; height: 24px; border-radius: 50%; background: ${t.surface2}; border: 1.5px solid ${t.compBg}; color: ${t.textPrimary}; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; margin-left: -7px; }
.avatar-stack span:first-child { margin-left: 0; }
</style>`;

    case 'hl-masked-reveal':
      return `<!-- Headline Revelação em Máscara -->
<h2 class="hl-masked is-animating">
  <span class="hl-mask-row"><span>Design silencioso.</span></span>
  <span class="hl-mask-row"><span>Impacto imediato.</span></span>
</h2>

<style>
.hl-masked { margin: 0; font-family: inherit; font-size: clamp(24px, 3vw, 34px); font-weight: 600; letter-spacing: -0.035em; line-height: 1.18; color: ${t.textPrimary}; display: flex; flex-direction: column; align-items: center; text-align: center; }
.hl-mask-row { display: block; overflow: hidden; padding-bottom: 2px; }
.hl-mask-row > span { display: inline-block; transform: translateY(115%); opacity: 0; }
.hl-masked.is-animating .hl-mask-row > span { animation: hl-rise-up 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
.hl-masked.is-animating .hl-mask-row:nth-child(2) > span { animation-delay: 0.14s; color: ${t.textSecondary}; }
@keyframes hl-rise-up { to { transform: translateY(0); opacity: 1; } }
</style>`;

    case 'hl-specular-sweep':
      return `<!-- Headline Reflexo Metálico Contínuo -->
<h2 class="hl-specular">Precisão em cada pixel.</h2>

<style>
.hl-specular {
  margin: 0; font-family: inherit; font-size: clamp(24px, 3vw, 34px); font-weight: 700; letter-spacing: -0.035em; line-height: 1.2; color: transparent;
  background: linear-gradient(110deg, #71717a 0%, #71717a 36%, ${t.isLight ? '#09090b' : '#ffffff'} 50%, #71717a 64%, #71717a 100%);
  background-size: 240% 100%; -webkit-background-clip: text; background-clip: text;
  animation: hl-text-sweep ${speed} cubic-bezier(0.25, 1, 0.5, 1) infinite;
}
@keyframes hl-text-sweep { 0% { background-position: 120% 0; } 55%, 100% { background-position: -120% 0; } }
</style>`;

    case 'hl-editorial-underline':
      return `<!-- Headline Editorial com Traço Vivo -->
<h2 class="hl-editorial">Construído para <span class="hl-editorial-mark">clareza</span><span class="hl-editorial-sup">01</span></h2>

<style>
.hl-editorial { margin: 0; font-family: inherit; font-size: clamp(22px, 2.8vw, 32px); font-weight: 500; letter-spacing: -0.03em; line-height: 1.3; color: ${t.textPrimary}; }
.hl-editorial-mark { position: relative; display: inline-block; font-weight: 600; }
.hl-editorial-mark::after { content: ""; position: absolute; left: 0; bottom: -2px; width: 100%; height: 1.5px; background-color: ${t.textPrimary}; transform: scaleX(0.35); transform-origin: left center; transition: transform 0.45s cubic-bezier(0.22,1,0.36,1); }
.hl-editorial:hover .hl-editorial-mark::after { transform: scaleX(1); }
.hl-editorial-sup { font-size: 11px; font-weight: 600; color: ${t.textSecondary}; vertical-align: super; margin-left: 2px; }
</style>`;

    case 'hl-cursor-spotlight':
      return `<!-- Headline Foco de Luz com Cursor -->
<div class="hl-spotlight-wrap" id="hlSpotlight">
  <span class="hl-spotlight-base">Passe a luz sobre o título.</span>
  <span class="hl-spotlight-lit" aria-hidden="true">Passe a luz sobre o título.</span>
</div>

<style>
.hl-spotlight-wrap { --hx: 50%; --hy: 50%; position: relative; display: inline-block; font-family: inherit; font-size: clamp(22px, 2.8vw, 32px); font-weight: 700; letter-spacing: -0.035em; line-height: 1.22; user-select: none; }
.hl-spotlight-base { color: ${t.textSecondary}; opacity: 0.38; }
.hl-spotlight-lit { position: absolute; inset: 0; color: ${t.textPrimary}; -webkit-mask-image: radial-gradient(95px circle at var(--hx) var(--hy), #000 15%, transparent 80%); mask-image: radial-gradient(95px circle at var(--hx) var(--hy), #000 15%, transparent 80%); pointer-events: none; }
</style>

<script>
(() => {
  const el = document.getElementById('hlSpotlight');
  el?.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--hx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--hy', (e.clientY - r.top) + 'px');
  });
})();
</script>`;

    case 'hero-centered-specular':
      return `<!-- Hero Centralizado com Reflexo 1.5px & Prova Social -->
<section class="hero2-shell hero2-centered">
  <div class="hero2-eyebrow-pill">
    <span class="hero2-live-dot" aria-hidden="true"></span>
    <span>Nova Arquitetura v4.2 · Pronto para Produção</span>
  </div>
  <h1 class="hero2-title">Interfaces de alta precisão em minutos.</h1>
  <p class="hero2-sub">Construa páginas rápidas e memoráveis com superfícies foscas de alto contraste, tipografia calibrada e código limpo.</p>
  <div class="hero2-actions">
    <a href="#comecar" class="hero2-cta-primary is-specular">
      <span>Começar Agora</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
    </a>
    <a href="#explorar" class="hero2-cta-ghost">Explorar Componentes</a>
  </div>
  <div class="hero2-proof-strip">
    <div class="hero2-avatar-stack" aria-hidden="true"><span>RC</span><span>AL</span><span>MP</span><span>GF</span></div>
    <span class="hero2-proof-text"><strong>+1.840 equipes</strong> usam em produção · 4.9/5</span>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.hero2-shell.hero2-centered { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px; padding: 36px 24px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-eyebrow-pill { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; font-size: 12px; color: ${t.textSecondary}; }
.hero2-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 3px rgba(34,197,94,.2); }
.hero2-title { margin: 0; font-size: clamp(26px, 4vw, 42px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; max-width: 19ch; }
.hero2-sub { margin: 0; font-size: 14.5px; line-height: 1.6; color: ${t.textSecondary}; max-width: 54ch; }
.hero2-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.hero2-cta-primary.is-specular { position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 11px 22px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-size: 13.5px; font-weight: 600; text-decoration: none; isolation: isolate; overflow: hidden; }
.hero2-cta-primary.is-specular::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 70%, ${t.peak} 88%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.hero2-cta-ghost { display: inline-flex; align-items: center; padding: 11px 20px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-size: 13.5px; font-weight: 500; text-decoration: none; }
.hero2-proof-strip { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center; }
.hero2-avatar-stack { display: inline-flex; }
.hero2-avatar-stack span { width: 24px; height: 24px; border-radius: 999px; background: ${t.compBg}; border: 1.5px solid ${t.surface2}; font-size: 9px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; margin-left: -6px; }
.hero2-avatar-stack span:first-child { margin-left: 0; }
.hero2-proof-text { font-size: 12px; color: ${t.textSecondary}; }
</style>`;

    case 'hero-split-product-ui':
      return `<!-- Hero Split 2 Colunas com Mockup Interativo -->
<section class="hero2-split" id="heroSplitUI">
  <div class="hero2-split-copy">
    <span class="hero2-tag">SISTEMA UNIFICADO</span>
    <h1 class="hero2-title">Controle cada etapa do seu funil em um painel único.</h1>
    <p class="hero2-sub">Acompanhe receita, taxas de conversão e velocidade da página sem alternar entre planilhas.</p>
    <div class="hero2-actions">
      <a href="#testar" class="hero2-cta-primary">Testar 14 Dias Grátis</a>
      <a href="#demo" class="hero2-cta-ghost">Ver Demonstração</a>
    </div>
  </div>
  <div class="hero2-ui-mockup">
    <div class="hero2-ui-top">
      <span class="hero2-ui-title">Telemetria ao Vivo</span>
      <div class="hero2-ui-tabs">
        <button type="button" class="hero2-ui-tab is-active" data-mode="revenue">Receita</button>
        <button type="button" class="hero2-ui-tab" data-mode="conversion">Conversão</button>
        <button type="button" class="hero2-ui-tab" data-mode="speed">Velocidade</button>
      </div>
    </div>
    <div class="hero2-ui-kpi-row">
      <div>
        <div class="hero2-ui-kpi-val" data-kpi-val>R$ 128.450</div>
        <div class="hero2-ui-kpi-lbl" data-kpi-lbl>Faturamento mensal projetado</div>
      </div>
      <span class="hero2-ui-delta" data-kpi-delta>+24,6% este mês</span>
    </div>
    <div class="hero2-ui-bars" data-kpi-bars>
      <div class="hero2-ui-bar-col"><span style="height:42%"></span></div>
      <div class="hero2-ui-bar-col"><span style="height:55%"></span></div>
      <div class="hero2-ui-bar-col"><span style="height:49%"></span></div>
      <div class="hero2-ui-bar-col"><span style="height:72%"></span></div>
      <div class="hero2-ui-bar-col"><span style="height:68%"></span></div>
      <div class="hero2-ui-bar-col"><span style="height:86%"></span></div>
      <div class="hero2-ui-bar-col"><span style="height:95%"></span></div>
    </div>
  </div>
</section>

<style>
.hero2-split { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 22px; align-items: center; padding: 28px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-split-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
.hero2-tag { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.2vw, 36px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.12; }
.hero2-sub { margin: 0; font-size: 14px; line-height: 1.6; color: ${t.textSecondary}; }
.hero2-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.hero2-cta-primary { padding: 10px 20px; border-radius: ${radius}; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 13px; font-weight: 600; text-decoration: none; }
.hero2-cta-ghost { padding: 10px 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-size: 13px; font-weight: 500; text-decoration: none; }
.hero2-ui-mockup { padding: 16px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 14px; }
.hero2-ui-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.hero2-ui-title { font-size: 12px; font-weight: 600; }
.hero2-ui-tabs { display: inline-flex; padding: 2px; border-radius: 8px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; gap: 2px; }
.hero2-ui-tab { border: none; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 11px; padding: 4px 8px; border-radius: 6px; cursor: pointer; }
.hero2-ui-tab.is-active { background: ${t.compBg}; color: ${t.textPrimary}; }
.hero2-ui-kpi-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; }
.hero2-ui-kpi-val { font-size: 24px; font-weight: 700; font-variant-numeric: tabular-nums; }
.hero2-ui-kpi-lbl { font-size: 11.5px; color: ${t.textSecondary}; }
.hero2-ui-delta { font-size: 11px; font-weight: 600; color: #22c55e; padding: 3px 8px; border-radius: 999px; background: rgba(34,197,94,.12); }
.hero2-ui-bars { height: 76px; display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; align-items: end; padding-top: 8px; border-top: 1px solid ${t.borderBase}; }
.hero2-ui-bar-col { height: 100%; display: flex; align-items: flex-end; }
.hero2-ui-bar-col span { width: 100%; border-radius: 4px 4px 2px 2px; background: ${t.textPrimary}; transition: height 0.35s ease; }
@media (max-width: 720px) { .hero2-split { grid-template-columns: 1fr; padding: 18px; } }
</style>

<script>
(() => {
  const root = document.getElementById('heroSplitUI');
  if (!root) return;
  const modes = {
    revenue: { val: 'R$ 128.450', lbl: 'Faturamento mensal projetado', delta: '+24,6% este mês', bars: [42,55,49,72,68,86,95] },
    conversion: { val: '5,40%', lbl: 'Taxa de conversão na página', delta: '+1,3 pts vs. anterior', bars: [35,44,52,58,64,79,88] },
    speed: { val: '0,4 s', lbl: 'First Contentful Paint', delta: 'Score 99/100', bars: [92,95,94,97,98,99,99] },
  };
  const valEl = root.querySelector('[data-kpi-val]');
  const lblEl = root.querySelector('[data-kpi-lbl]');
  const deltaEl = root.querySelector('[data-kpi-delta]');
  const barSpans = root.querySelectorAll('[data-kpi-bars] span');
  root.querySelectorAll('.hero2-ui-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('.hero2-ui-tab').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = modes[btn.getAttribute('data-mode') || 'revenue'];
      if (valEl) valEl.textContent = d.val;
      if (lblEl) lblEl.textContent = d.lbl;
      if (deltaEl) deltaEl.textContent = d.delta;
      barSpans.forEach((s, idx) => { s.style.height = (d.bars[idx] || 50) + '%'; });
    });
  });
})();
</script>`;

    case 'hero-liquid-glass-stage':
      return `<!-- Hero Liquid Glass com Camadas Translúcidas -->
<section class="hero2-glass-card">
  <div class="hero2-glass-top">
    <span class="hero2-glass-chip"><span class="hero2-live-dot" aria-hidden="true"></span> Liquid Glass Architecture</span>
    <span class="hero2-glass-stat">99,98% Uptime</span>
  </div>
  <h1 class="hero2-title">Profundidade translúcida com legibilidade absoluta.</h1>
  <p class="hero2-sub">Camadas inspiradas no ecossistema Apple com refração calibrada, bordas especulares superior/inferior e contraste impecável.</p>
  <div class="hero2-actions">
    <a href="#acessar" class="hero2-cta-primary is-glass">Desbloquear Acesso</a>
    <a href="#spec" class="hero2-cta-glass-sec">Ver Especificação</a>
  </div>
</section>

<style>
.hero2-glass-card { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px; padding: 32px 24px; border-radius: 20px; background: ${t.isLight ? 'rgba(255,255,255,0.68)' : 'rgba(20,22,28,0.56)'}; -webkit-backdrop-filter: blur(22px) saturate(160%); backdrop-filter: blur(22px) saturate(160%); border: 1px solid ${t.isLight ? 'rgba(15,17,21,0.14)' : 'rgba(255,255,255,0.16)'}; box-shadow: inset 0 1px 0 ${t.isLight ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.24)'}, 0 16px 36px rgba(0,0,0,0.22); color: ${t.textPrimary}; font-family: inherit; }
.hero2-glass-top { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.hero2-glass-chip, .hero2-glass-stat { display: inline-flex; align-items: center; gap: 7px; padding: 4px 10px; border-radius: 999px; background: ${t.isLight ? 'rgba(15,17,21,0.06)' : 'rgba(255,255,255,0.08)'}; border: 1px solid ${t.isLight ? 'rgba(15,17,21,0.12)' : 'rgba(255,255,255,0.16)'}; font-size: 11px; }
.hero2-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.6vw, 38px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.12; max-width: 19ch; }
.hero2-sub { margin: 0; font-size: 14px; line-height: 1.6; color: ${t.textSecondary}; max-width: 52ch; }
.hero2-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.hero2-cta-primary.is-glass { padding: 11px 22px; border-radius: ${radius}; background: ${t.isLight ? 'rgba(15,17,21,0.9)' : 'rgba(255,255,255,0.92)'}; color: ${t.isLight ? '#fff' : '#09090b'}; font-size: 13.5px; font-weight: 600; text-decoration: none; }
.hero2-cta-glass-sec { padding: 11px 20px; border-radius: ${radius}; background: ${t.isLight ? 'rgba(15,17,21,0.06)' : 'rgba(255,255,255,0.1)'}; border: 1px solid ${t.isLight ? 'rgba(15,17,21,0.16)' : 'rgba(255,255,255,0.22)'}; color: ${t.textPrimary}; font-size: 13.5px; font-weight: 500; text-decoration: none; }
</style>`;

    case 'hero-video-vsl-card':
      return `<!-- Hero VSL & Demonstração com Player e Capítulos -->
<section class="hero2-vsl" id="heroVsl">
  <span class="hero2-tag">DEMONSTRAÇÃO EM 3 MINUTOS</span>
  <h1 class="hero2-title">Veja como estruturar sua página em tempo real.</h1>
  <div class="hero2-vsl-player">
    <div class="hero2-vsl-screen">
      <div class="hero2-vsl-top-meta">
        <span class="hero2-vsl-badge" data-chap-badge>CAPÍTULO 01</span>
        <span class="hero2-vsl-time" data-chap-time>PAUSADO · 00:42 / 03:40</span>
      </div>
      <div class="hero2-vsl-center">
        <button type="button" class="hero2-vsl-play" data-vsl-toggle aria-label="Reproduzir vídeo">▶</button>
        <div class="hero2-vsl-caption">
          <strong data-chap-title>Arquitetura Modular Sem Dependências</strong>
          <span data-chap-note>Grid responsivo fluido com tokens de cor, tipografia e raio centralizados.</span>
        </div>
      </div>
      <div class="hero2-vsl-scrubber"><div class="hero2-vsl-fill" data-vsl-fill style="width:30%"></div></div>
    </div>
    <div class="hero2-vsl-chapters">
      <button type="button" class="hero2-vsl-chap-btn is-active" data-idx="0"><span>01 Estrutura</span><span>00:42</span></button>
      <button type="button" class="hero2-vsl-chap-btn" data-idx="1"><span>02 Conversão</span><span>01:58</span></button>
      <button type="button" class="hero2-vsl-chap-btn" data-idx="2"><span>03 Exportação</span><span>03:12</span></button>
    </div>
  </div>
  <a href="#aplicar" class="hero2-cta-primary">Quero Aplicar Agora</a>
</section>

<style>
.hero2-vsl { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px; padding: 28px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-tag { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.4vw, 36px); font-weight: 700; letter-spacing: -0.03em; max-width: 20ch; }
.hero2-vsl-player { width: 100%; max-width: 680px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; overflow: hidden; text-align: left; }
.hero2-vsl-screen { padding: 16px; display: flex; flex-direction: column; gap: 16px; }
.hero2-vsl-top-meta { display: flex; justify-content: space-between; font-size: 11px; color: ${t.textSecondary}; }
.hero2-vsl-center { display: flex; align-items: center; gap: 14px; }
.hero2-vsl-play { width: 46px; height: 46px; border-radius: 999px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font-size: 15px; cursor: pointer; flex-shrink: 0; }
.hero2-vsl-caption { display: flex; flex-direction: column; gap: 3px; }
.hero2-vsl-caption strong { font-size: 14px; }
.hero2-vsl-caption span { font-size: 12px; color: ${t.textSecondary}; }
.hero2-vsl-scrubber { width: 100%; height: 4px; border-radius: 999px; background: ${t.surface2}; overflow: hidden; }
.hero2-vsl-fill { height: 100%; background: ${t.textPrimary}; transition: width 0.3s ease; }
.hero2-vsl-chapters { display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid ${t.borderBase}; }
.hero2-vsl-chap-btn { padding: 10px 12px; border: none; border-right: 1px solid ${t.borderBase}; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 11.5px; display: flex; justify-content: space-between; cursor: pointer; }
.hero2-vsl-chap-btn:last-child { border-right: none; }
.hero2-vsl-chap-btn.is-active { background: ${t.surface2}; color: ${t.textPrimary}; font-weight: 600; }
.hero2-cta-primary { padding: 11px 22px; border-radius: ${radius}; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 13.5px; font-weight: 600; text-decoration: none; }
@media (max-width: 640px) { .hero2-vsl-chapters { grid-template-columns: 1fr; } .hero2-vsl-chap-btn { border-right: none; border-bottom: 1px solid ${t.borderBase}; } }
</style>

<script>
(() => {
  const root = document.getElementById('heroVsl');
  if (!root) return;
  const chapters = [
    { id: '01', time: '00:42', title: 'Arquitetura Modular Sem Dependências', note: 'Grid responsivo fluido com tokens de cor, tipografia e raio centralizados.' },
    { id: '02', time: '01:58', title: 'Hierarquia Visual Guiada para o Clique', note: 'Contraste calibrado entre headline, prova social e CTA principal acima da dobra.' },
    { id: '03', time: '03:12', title: 'HTML + CSS + JS Pronto para Produção', note: 'Código limpo e isolado, compatível com qualquer landing page ou framework.' }
  ];
  let playing = false; let idx = 0;
  const toggleBtn = root.querySelector('[data-vsl-toggle]');
  const badgeEl = root.querySelector('[data-chap-badge]');
  const timeEl = root.querySelector('[data-chap-time]');
  const titleEl = root.querySelector('[data-chap-title]');
  const noteEl = root.querySelector('[data-chap-note]');
  const fillEl = root.querySelector('[data-vsl-fill]');
  const render = () => {
    const c = chapters[idx];
    if (toggleBtn) toggleBtn.textContent = playing ? '❚❚' : '▶';
    if (badgeEl) badgeEl.textContent = 'CAPÍTULO ' + c.id;
    if (timeEl) timeEl.textContent = (playing ? 'REPRODUZINDO · ' : 'PAUSADO · ') + c.time + ' / 03:40';
    if (titleEl) titleEl.textContent = c.title;
    if (noteEl) noteEl.textContent = c.note;
    if (fillEl) fillEl.style.width = ((idx + 1) * 30) + '%';
  };
  toggleBtn?.addEventListener('click', () => { playing = !playing; render(); });
  root.querySelectorAll('.hero2-vsl-chap-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('.hero2-vsl-chap-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      idx = Number(btn.getAttribute('data-idx') || 0);
      playing = true;
      render();
    });
  });
})();
</script>`;

    case 'hero-saas-dashboard-float':
      return `<!-- Hero SaaS com Janela Flutuante & Abas ao Vivo -->
<section class="hero2-saas" id="heroSaasFloat">
  <h1 class="hero2-title">Infraestrutura visual para produtos SaaS modernos.</h1>
  <p class="hero2-sub">Alterne entre métricas de receita, funil e telemetria da API com latência zero.</p>
  <div class="hero2-actions">
    <a href="#workspace" class="hero2-cta-primary">Criar Workspace</a>
    <a href="#docs" class="hero2-cta-ghost">Ler Documentação</a>
  </div>
  <div class="hero2-browser-frame">
    <div class="hero2-browser-bar">
      <div class="hero2-browser-dots"><span></span><span></span><span></span></div>
      <div class="hero2-browser-tabs">
        <button type="button" class="hero2-browser-tab is-active" data-tab="overview">Visão Geral</button>
        <button type="button" class="hero2-browser-tab" data-tab="funnel">Funil</button>
        <button type="button" class="hero2-browser-tab" data-tab="api">API</button>
      </div>
      <span class="hero2-browser-status" data-status>Sincronizado em tempo real · 14ms</span>
    </div>
    <div class="hero2-browser-body">
      <div class="hero2-browser-kpis" data-kpis>
        <div class="hero2-browser-kpi"><span>Receita MRR</span><strong>R$ 84.200</strong><small>+18,4%</small></div>
        <div class="hero2-browser-kpi"><span>Conversão</span><strong>4,82%</strong><small>+0,9%</small></div>
        <div class="hero2-browser-kpi"><span>Ticket Médio</span><strong>R$ 347</strong><small>+6,2%</small></div>
      </div>
      <div class="hero2-browser-chart" data-chart>
        <span style="height:38%"></span><span style="height:52%"></span><span style="height:47%"></span><span style="height:68%"></span><span style="height:61%"></span><span style="height:84%"></span><span style="height:92%"></span>
      </div>
    </div>
  </div>
</section>

<style>
.hero2-saas { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; padding: 28px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.4vw, 38px); font-weight: 700; letter-spacing: -0.03em; max-width: 20ch; }
.hero2-sub { margin: 0; font-size: 14px; color: ${t.textSecondary}; max-width: 52ch; }
.hero2-actions { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.hero2-cta-primary { padding: 10px 20px; border-radius: ${radius}; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 13px; font-weight: 600; text-decoration: none; }
.hero2-cta-ghost { padding: 10px 18px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-size: 13px; font-weight: 500; text-decoration: none; }
.hero2-browser-frame { width: 100%; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; overflow: hidden; text-align: left; }
.hero2-browser-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-bottom: 1px solid ${t.borderBase}; background: ${t.surface2}; flex-wrap: wrap; }
.hero2-browser-dots { display: inline-flex; gap: 5px; }
.hero2-browser-dots span { width: 8px; height: 8px; border-radius: 50%; background: ${t.borderStrong}; }
.hero2-browser-tabs { display: inline-flex; gap: 4px; }
.hero2-browser-tab { border: 1px solid transparent; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 11.5px; padding: 4px 10px; border-radius: 7px; cursor: pointer; }
.hero2-browser-tab.is-active { background: ${t.compBg}; border-color: ${t.borderStrong}; color: ${t.textPrimary}; }
.hero2-browser-status { font-size: 11px; color: ${t.textSecondary}; }
.hero2-browser-body { padding: 16px; display: grid; grid-template-columns: 1.3fr 0.7fr; gap: 14px; align-items: end; }
.hero2-browser-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.hero2-browser-kpi { padding: 10px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 3px; }
.hero2-browser-kpi span { font-size: 11px; color: ${t.textSecondary}; }
.hero2-browser-kpi strong { font-size: 16px; font-variant-numeric: tabular-nums; }
.hero2-browser-kpi small { font-size: 10.5px; font-weight: 600; color: #22c55e; }
.hero2-browser-chart { height: 64px; display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; align-items: end; }
.hero2-browser-chart span { width: 100%; border-radius: 3px; background: ${t.textPrimary}; transition: height 0.3s ease; }
@media (max-width: 700px) { .hero2-browser-body, .hero2-browser-kpis { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('heroSaasFloat');
  if (!root) return;
  const data = {
    overview: { status: 'Sincronizado em tempo real · 14ms', kpis: [['Receita MRR','R$ 84.200','+18,4%'],['Conversão','4,82%','+0,9%'],['Ticket Médio','R$ 347','+6,2%']], bars: [38,52,47,68,61,84,92] },
    funnel: { status: 'Etapa crítica otimizada · +21% checkout', kpis: [['Visitantes','24.910','+12,1%'],['Checkouts','1.840','+21,5%'],['Aprovação','94,6%','+1,8%']], bars: [94,78,66,54,48,41,36] },
    api: { status: 'Cluster São Paulo · sa-east-1 saudável', kpis: [['Uptime 30d','99,99%','SLA OK'],['Latência P95','19 ms','-4 ms'],['Webhooks','18.420','100% OK']], bars: [62,64,59,63,61,65,60] }
  };
  const statusEl = root.querySelector('[data-status]');
  const kpiCards = root.querySelectorAll('.hero2-browser-kpi');
  const bars = root.querySelectorAll('[data-chart] span');
  root.querySelectorAll('.hero2-browser-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      root.querySelectorAll('.hero2-browser-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const d = data[tab.getAttribute('data-tab') || 'overview'];
      if (statusEl) statusEl.textContent = d.status;
      kpiCards.forEach((card, i) => {
        const s = card.querySelector('span'); const st = card.querySelector('strong'); const sm = card.querySelector('small');
        if (s) s.textContent = d.kpis[i][0];
        if (st) st.textContent = d.kpis[i][1];
        if (sm) sm.textContent = d.kpis[i][2];
      });
      bars.forEach((b, i) => { b.style.height = d.bars[i] + '%'; });
    });
  });
})();
</script>`;

    case 'hero-editorial-asymmetric':
      return `<!-- Hero Editorial Assimétrico com CTA Magnético -->
<section class="hero2-editorial">
  <div class="hero2-ed-main">
    <span class="hero2-ed-index">01 // SISTEMA EDITORIAL</span>
    <h1 class="hero2-title">Design que remove ruído e acelera decisões.</h1>
    <p class="hero2-sub">Grade assimétrica para marcas de tecnologia, estúdios e lançamentos premium com hierarquia nítida e botão magnético.</p>
    <button type="button" class="hero2-cta-primary" id="heroMagBtn">Agendar Diagnóstico ↗</button>
  </div>
  <div class="hero2-ed-rail">
    <div class="hero2-ed-stat"><strong>+38%</strong><span>Conversão média acima da dobra</span></div>
    <div class="hero2-ed-stat"><strong>60 fps</strong><span>Animações em GPU sem travamentos</span></div>
    <div class="hero2-ed-stat"><strong>0 deps</strong><span>HTML, CSS e JS isolados</span></div>
  </div>
</section>

<style>
.hero2-editorial { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 22px; align-items: stretch; padding: 28px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-ed-main { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 12px; }
.hero2-ed-index { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.3vw, 38px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; }
.hero2-sub { margin: 0; font-size: 14px; color: ${t.textSecondary}; line-height: 1.6; }
.hero2-cta-primary { padding: 11px 22px; border-radius: ${radius}; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; transition: transform 0.18s cubic-bezier(0.22,1,0.36,1); }
.hero2-ed-rail { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; border-left: 1px solid ${t.borderBase}; padding-left: 18px; }
.hero2-ed-stat { display: flex; flex-direction: column; gap: 2px; padding-bottom: 10px; border-bottom: 1px solid ${t.borderBase}; }
.hero2-ed-stat:last-child { border-bottom: none; padding-bottom: 0; }
.hero2-ed-stat strong { font-size: 22px; font-variant-numeric: tabular-nums; }
.hero2-ed-stat span { font-size: 11.5px; color: ${t.textSecondary}; }
@media (max-width: 720px) { .hero2-editorial { grid-template-columns: 1fr; } .hero2-ed-rail { border-left: none; border-top: 1px solid ${t.borderBase}; padding-left: 0; padding-top: 14px; } }
</style>

<script>
(() => {
  const btn = document.getElementById('heroMagBtn');
  if (!btn) return;
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 10;
    btn.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate3d(0,0,0)'; });
})();
</script>`;

    case 'hero-lead-capture-instant':
      return `<!-- Hero de Captura Direta com Formulário Validado -->
<section class="hero2-lead-shell">
  <span class="hero2-tag">ACESSO ANTECIPADO · LISTA VIP</span>
  <h1 class="hero2-title">Receba os novos blocos direto no seu e-mail.</h1>
  <p class="hero2-sub">Cadastre seu melhor endereço para liberar o pacote inicial e receber atualizações semanais.</p>
  <form class="hero2-lead-form" id="heroLeadForm" novalidate>
    <input type="email" class="hero2-lead-input" id="heroLeadEmail" placeholder="voce@empresa.com.br" aria-label="Seu melhor e-mail" />
    <button type="submit" class="hero2-cta-primary">Liberar Acesso</button>
  </form>
  <p class="hero2-lead-note" id="heroLeadMsg">Sem spam · Cancelamento instantâneo em 1 clique</p>
</section>

<style>
.hero2-lead-shell { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; padding: 32px 24px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-tag { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.4vw, 36px); font-weight: 700; letter-spacing: -0.03em; max-width: 19ch; }
.hero2-sub { margin: 0; font-size: 14px; color: ${t.textSecondary}; max-width: 50ch; }
.hero2-lead-form { width: 100%; max-width: 460px; display: flex; align-items: center; gap: 8px; padding: 5px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; }
.hero2-lead-form.is-error { border-color: #ef4444; }
.hero2-lead-input { flex: 1; min-width: 0; border: none; background: transparent; padding: 8px 14px; font: inherit; font-size: 13px; color: ${t.textPrimary}; outline: none; }
.hero2-cta-primary { padding: 10px 20px; border-radius: ${radius}; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.hero2-lead-note { margin: 0; font-size: 12px; color: ${t.textSecondary}; }
@media (max-width: 520px) { .hero2-lead-form { flex-direction: column; border-radius: 14px; padding: 8px; } .hero2-lead-input, .hero2-cta-primary { width: 100%; } }
</style>

<script>
(() => {
  const form = document.getElementById('heroLeadForm');
  const input = document.getElementById('heroLeadEmail');
  const msg = document.getElementById('heroLeadMsg');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (input?.value || '').trim();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(val)) {
      form.classList.add('is-error');
      if (msg) { msg.textContent = 'Insira um e-mail válido.'; msg.style.color = '#ef4444'; }
      return;
    }
    form.classList.remove('is-error');
    if (msg) { msg.textContent = '✓ Acesso enviado para ' + val; msg.style.color = '#22c55e'; }
  });
})();
</script>`;

    case 'hero-whatsapp-concierge':
      return `<!-- Hero WhatsApp Concierge com Pré-Qualificação -->
<section class="hero2-split" id="heroWaConcierge">
  <div class="hero2-split-copy">
    <span class="hero2-tag">ATENDIMENTO DIRETO</span>
    <h1 class="hero2-title">Tire suas dúvidas e feche seu projeto no WhatsApp.</h1>
    <p class="hero2-sub">Escolha o assunto abaixo para iniciar a conversa já com contexto preenchido.</p>
    <div class="hero2-wa-chips">
      <button type="button" class="hero2-wa-chip is-active" data-eta="Resposta média em 2 min" data-msg="Olá! Gostaria de solicitar um orçamento personalizado para minha página.">Orçamento</button>
      <button type="button" class="hero2-wa-chip" data-eta="Especialista técnico online" data-msg="Olá! Tenho uma dúvida sobre integração e customização dos blocos.">Dúvida Técnica</button>
      <button type="button" class="hero2-wa-chip" data-eta="Condição ativa hoje" data-msg="Olá! Quero conhecer as condições e bônus do Plano Pro.">Plano Pro</button>
    </div>
  </div>
  <div class="hero2-wa-card">
    <div class="hero2-wa-card-head"><span class="hero2-live-dot"></span><span data-wa-eta>Resposta média em 2 min</span></div>
    <div class="hero2-wa-bubble"><span>Mensagem pré-definida:</span><p data-wa-preview>“Olá! Gostaria de solicitar um orçamento personalizado para minha página.”</p></div>
    <a href="https://wa.me/5511999999999?text=Ol%C3%A1!%20Gostaria%20de%20solicitar%20um%20or%C3%A7amento%20personalizado." target="_blank" rel="noopener noreferrer" class="wa-specular-pill" data-wa-link>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.83-4.21-4.98-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.15 1.02-2.44.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.17 1.38Z"/></svg>
      <span>Iniciar Conversa Agora</span>
      <svg class="wa-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
    </a>
  </div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0%, 62% { left: -45%; } 100% { left: 135%; } }
.hero2-split { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 22px; align-items: center; padding: 28px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-split-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
.hero2-tag { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.2vw, 36px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.12; }
.hero2-sub { margin: 0; font-size: 14px; color: ${t.textSecondary}; line-height: 1.6; }
.hero2-wa-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.hero2-wa-chip { padding: 6px 12px; border-radius: 999px; border: 1px solid ${t.borderStrong}; background: ${t.compBg}; color: ${t.textSecondary}; font: inherit; font-size: 12px; cursor: pointer; }
.hero2-wa-chip.is-active { background: ${t.textPrimary}; color: ${t.pageBg}; border-color: ${t.textPrimary}; }
.hero2-wa-card { padding: 16px; border-radius: 14px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 14px; }
.hero2-wa-card-head { display: flex; align-items: center; gap: 7px; font-size: 11.5px; font-weight: 600; color: ${t.textSecondary}; }
.hero2-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; }
.hero2-wa-bubble { padding: 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.hero2-wa-bubble span { display: block; font-size: 10.5px; color: ${t.textSecondary}; margin-bottom: 4px; }
.hero2-wa-bubble p { margin: 0; font-size: 12.5px; line-height: 1.5; }
.wa-specular-pill { position: relative; width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-height: 44px; padding: 11px 21px; border-radius: ${radius}; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #fff; font-size: 13.5px; font-weight: 600; text-decoration: none; overflow: hidden; isolation: isolate; box-shadow: inset 0 1px 0 rgba(255,255,255,.36), 0 10px 24px rgba(22,163,74,.34); }
.wa-specular-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), rgba(255,255,255,.18) 0%, rgba(255,255,255,.2) 68%, rgba(255,255,255,.94) 86%, rgba(255,255,255,.18) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.wa-specular-pill::after { content: ""; position: absolute; top: 0; left: -45%; width: 40%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.24), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; pointer-events: none; }
.wa-specular-pill .wa-arrow { transition: transform .2s ease; }
.wa-specular-pill:hover .wa-arrow { transform: translateX(3px); }
@media (max-width: 720px) { .hero2-split { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('heroWaConcierge');
  if (!root) return;
  const etaEl = root.querySelector('[data-wa-eta]');
  const previewEl = root.querySelector('[data-wa-preview]');
  const linkEl = root.querySelector('[data-wa-link]');
  root.querySelectorAll('.hero2-wa-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      root.querySelectorAll('.hero2-wa-chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const msg = chip.getAttribute('data-msg') || '';
      if (etaEl) etaEl.textContent = chip.getAttribute('data-eta') || '';
      if (previewEl) previewEl.textContent = '“' + msg + '”';
      if (linkEl) linkEl.setAttribute('href', 'https://wa.me/5511999999999?text=' + encodeURIComponent(msg));
    });
  });
})();
</script>`;

    case 'hero-bento-showcase':
      return `<!-- Hero Grade Bento 3 Blocos com Destaque Principal -->
<section class="hero2-bento-grid">
  <div class="hero2-bento-main">
    <span class="hero2-tag">BENTO ARCHITECTURE</span>
    <h1 class="hero2-title">Sua vitrine principal com provas visuais lado a lado.</h1>
    <p class="hero2-sub">Combine headline objetiva, botão especular e blocos modulares de autoridade na primeira tela.</p>
    <div class="hero2-actions">
      <a href="#garantir" class="hero2-cta-primary">Garantir Acesso</a>
      <a href="#recursos" class="hero2-cta-ghost">Ver Recursos</a>
    </div>
  </div>
  <div class="hero2-bento-side">
    <div class="hero2-bento-tile">
      <div class="hero2-bento-tile-top"><span>Performance Web</span><strong>99 / 100</strong></div>
      <div class="hero2-bento-meter"><span style="width:99%"></span></div>
      <p>Carregamento instantâneo em redes móveis 4G.</p>
    </div>
    <div class="hero2-bento-tile">
      <div class="hero2-bento-tile-top"><span>Checklist Incluso</span><span>Pronto</span></div>
      <ul class="hero2-bento-list">
        <li>✓ Tema Escuro & Claro nativo</li>
        <li>✓ Código HTML/CSS/JS isolado</li>
        <li>✓ Responsivo desktop e mobile</li>
      </ul>
    </div>
  </div>
</section>

<style>
.hero2-bento-grid { display: grid; grid-template-columns: 1.35fr 0.9fr; gap: 12px; color: ${t.textPrimary}; font-family: inherit; }
.hero2-bento-main, .hero2-bento-tile { padding: 20px; border-radius: 16px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 10px; }
.hero2-bento-main { justify-content: center; }
.hero2-bento-side { display: flex; flex-direction: column; gap: 12px; }
.hero2-tag { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: ${t.textSecondary}; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.2vw, 34px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.12; }
.hero2-sub { margin: 0; font-size: 13.5px; color: ${t.textSecondary}; line-height: 1.6; }
.hero2-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.hero2-cta-primary { padding: 10px 20px; border-radius: ${radius}; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 13px; font-weight: 600; text-decoration: none; }
.hero2-cta-ghost { padding: 10px 18px; border-radius: ${radius}; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-size: 13px; font-weight: 500; text-decoration: none; }
.hero2-bento-tile-top { display: flex; justify-content: space-between; font-size: 12px; color: ${t.textSecondary}; }
.hero2-bento-meter { width: 100%; height: 6px; border-radius: 999px; background: ${t.surface2}; overflow: hidden; }
.hero2-bento-meter span { display: block; height: 100%; background: #22c55e; }
.hero2-bento-tile p { margin: 0; font-size: 11.5px; color: ${t.textSecondary}; }
.hero2-bento-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: ${t.textSecondary}; }
@media (max-width: 720px) { .hero2-bento-grid { grid-template-columns: 1fr; } }
</style>`;

    case 'hero-founder-authority':
      return `<!-- Hero de Autoridade com Garantia Integrada & KPIs -->
<section class="hero2-authority">
  <div class="hero2-founder-pill"><span class="hero2-founder-avatar">RC</span><span>Por Rafael Costa · Arquiteto de Produto</span></div>
  <h1 class="hero2-title">O mesmo sistema visual usado em mais de 40 lançamentos de alto tíquete.</h1>
  <p class="hero2-sub">Implemente páginas com estética de produto Apple, carregamento leve e foco total em clareza e conversão.</p>
  <div class="hero2-actions">
    <a href="#entrar" class="hero2-cta-primary">Entrar com Garantia Total</a>
    <span class="hero2-guarantee-inline">✓ Garantia Risco Zero · 7 dias</span>
  </div>
  <div class="hero2-auth-stats">
    <div><strong>+12.400</strong><span>Projetos publicados</span></div>
    <div><strong>4.9 / 5</strong><span>Avaliação verificada</span></div>
    <div><strong>7 dias</strong><span>Reembolso em 1 clique</span></div>
  </div>
</section>

<style>
.hero2-authority { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px; padding: 34px 24px; border-radius: 18px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font-family: inherit; }
.hero2-founder-pill { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; font-size: 12px; color: ${t.textSecondary}; }
.hero2-founder-avatar { width: 20px; height: 20px; border-radius: 999px; background: ${t.textPrimary}; color: ${t.pageBg}; display: inline-flex; align-items: center; justify-content: center; font-size: 9.5px; font-weight: 700; }
.hero2-title { margin: 0; font-size: clamp(24px, 3.6vw, 38px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.12; max-width: 22ch; }
.hero2-sub { margin: 0; font-size: 14px; color: ${t.textSecondary}; max-width: 54ch; }
.hero2-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; }
.hero2-cta-primary { padding: 11px 22px; border-radius: ${radius}; background: ${t.textPrimary}; color: ${t.pageBg}; font-size: 13.5px; font-weight: 600; text-decoration: none; }
.hero2-guarantee-inline { font-size: 12px; font-weight: 500; color: ${t.textSecondary}; }
.hero2-auth-stats { width: 100%; max-width: 580px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding-top: 14px; border-top: 1px solid ${t.borderBase}; }
.hero2-auth-stats div { display: flex; flex-direction: column; gap: 2px; }
.hero2-auth-stats strong { font-size: 17px; font-variant-numeric: tabular-nums; }
.hero2-auth-stats span { font-size: 11.5px; color: ${t.textSecondary}; }
@media (max-width: 600px) { .hero2-auth-stats { grid-template-columns: 1fr; } }
</style>`;

    case 'quiz-specular-diagnostic':
      return `<!-- Quiz Diagnóstico Estratégico 4 Etapas com Reflexo 1.5px -->
<section class="qz-card qz-specular-box" id="qzSpecular">
  <div class="qz-head">
    <div class="qz-head-top">
      <span class="qz-eyebrow"><span class="qz-live-dot"></span> DIAGNÓSTICO ESTRATÉGICO</span>
      <span class="qz-step-counter" data-qz-counter>Etapa 1 de 4</span>
    </div>
    <div class="qz-progress-track"><div class="qz-progress-fill" data-qz-bar style="width:25%"></div></div>
  </div>
  <div data-qz-body></div>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
@keyframes waBtnSheen { 0%, 62% { left: -45%; } 100% { left: 135%; } }
.qz-card { position: relative; padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid transparent; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; isolation: isolate; }
.qz-specular-box::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 68%, ${t.peak} 86%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.qz-head-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.qz-eyebrow { display: inline-flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.qz-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; }
.qz-step-counter { font-size: 11.5px; color: ${t.textSecondary}; }
.qz-progress-track { width: 100%; height: 5px; border-radius: 999px; background: ${t.surface2}; overflow: hidden; margin-top: 8px; }
.qz-progress-fill { height: 100%; background: ${t.textPrimary}; transition: width .35s ease; }
.qz-question { margin: 0 0 12px; font-size: 19px; font-weight: 700; }
.qz-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.qz-opt-card { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; text-align: left; cursor: pointer; transition: transform .18s ease, border-color .18s ease; }
.qz-opt-card:hover { border-color: ${t.borderStrong}; transform: translateY(-2px); }
.qz-opt-code { width: 24px; height: 24px; border-radius: 6px; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
.qz-opt-texts { display: flex; flex-direction: column; gap: 2px; }
.qz-opt-texts strong { font-size: 13px; }
.qz-opt-texts small { font-size: 11.5px; color: ${t.textSecondary}; }
.qz-result-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.wa-specular-pill { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 10px 20px; border-radius: 999px; background: linear-gradient(135deg, #22c55e 0%, #16a34a 52%, #15803d 100%); color: #fff; font-size: 13px; font-weight: 600; text-decoration: none; overflow: hidden; isolation: isolate; }
.wa-specular-pill::after { content: ""; position: absolute; top: 0; left: -45%; width: 40%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.24), transparent); transform: skewX(-20deg); animation: waBtnSheen 4.4s ease-in-out infinite; }
.qz-checkout-btn { min-height: 44px; padding: 10px 18px; border-radius: 999px; background: ${t.surface2}; color: ${t.textPrimary}; border: 1px solid ${t.borderStrong}; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; }
@media (max-width: 600px) { .qz-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('qzSpecular');
  if (!root) return;
  const qs = [
    { t: 'Qual é o seu objetivo principal hoje?', opts: [['A','Aumentar conversão da página','Mais vendas com o mesmo tráfego',25], ['B','Lançar um novo produto','Estrutura completa',22], ['C','Elevar valor percebido','Design premium',28], ['D','Automatizar atendimento','Qualificação WhatsApp',24]] },
    { t: 'Em que estágio está sua operação?', opts: [['A','Validando oferta inicial','Primeiros clientes',16], ['B','Faturamento recorrente','Previsibilidade mensal',24], ['C','Escalando tráfego pago','Acima de R$ 30k/mês',29], ['D','Operação consolidada','Múltiplos funis',32]] },
    { t: 'Onde sente maior perda hoje?', opts: [['A','Visitantes saem rápido','Dobra inicial fraca',20], ['B','Dúvidas no inbox','Falta clareza',22], ['C','Abandono no checkout','Baixa confiança',25], ['D','Visual genérico','Igual aos concorrentes',26]] },
    { t: 'Qual urgência para publicar?', opts: [['A','Ainda esta semana','Blocos prontos',24], ['B','Nos próximos 15 dias','Customização visual',22], ['C','Neste mês','Por etapas',18], ['D','Sem pressa, foco máximo','Sob medida',20]] }
  ];
  let step = 0; const ans = [];
  const bar = root.querySelector('[data-qz-bar]');
  const cnt = root.querySelector('[data-qz-counter]');
  const body = root.querySelector('[data-qz-body]');
  const render = () => {
    if (!body) return;
    if (step < qs.length) {
      if (cnt) cnt.textContent = 'Etapa ' + (step + 1) + ' de ' + qs.length;
      if (bar) bar.style.width = Math.round(((step + 1) / qs.length) * 100) + '%';
      const q = qs[step];
      body.innerHTML = '<h3 class="qz-question">' + q.t + '</h3><div class="qz-grid-2">' +
        q.opts.map((o, i) => '<button type="button" class="qz-opt-card" data-opt="' + i + '"><span class="qz-opt-code">' + o[0] + '</span><span class="qz-opt-texts"><strong>' + o[1] + '</strong><small>' + o[2] + '</small></span></button>').join('') +
        '</div>';
      body.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => { ans[step] = Number(b.getAttribute('data-opt')); step++; render(); }));
    } else {
      if (cnt) cnt.textContent = 'Resultado calculado';
      if (bar) bar.style.width = '100%';
      const score = ans.reduce((a, o, i) => a + qs[i].opts[o][3], 0);
      const tier = score >= 96 ? 'Scale Specular VIP' : score >= 82 ? 'Growth Pro' : 'Launch Essencial';
      const msg = encodeURIComponent('Olá! Meu Diagnóstico deu ' + tier + ' (' + score + ' pts): ' + ans.map((o, i) => qs[i].opts[o][1]).join(' | '));
      body.innerHTML = '<h3 class="qz-question">' + tier + ' · ' + score + ' pts</h3><div class="qz-result-actions"><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Receber Plano no WhatsApp →</a><a href="#checkout" class="qz-checkout-btn">Ir para Checkout</a></div>';
    }
  };
  render();
})();
</script>`;

    case 'quiz-skin-routine-finder':
      return `<!-- Quiz Consultivo de Produto Ideal (3 Passos) -->
<section class="qz-card" id="qzRoutineFinder">
  <div class="qz-segmented-bar" data-seg><span></span><span></span><span></span></div>
  <div data-body></div>
</section>

<style>
.qz-card { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.qz-segmented-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.qz-segmented-bar span { height: 5px; border-radius: 999px; background: ${t.surface2}; }
.qz-segmented-bar span.is-on { background: ${t.textPrimary}; }
.qz-question { margin: 0 0 12px; font-size: 19px; font-weight: 700; }
.qz-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.qz-opt-card { padding: 12px 14px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 2px; }
.qz-opt-card small { font-size: 11.5px; color: ${t.textSecondary}; }
.qz-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.qz-primary-solid { padding: 10px 18px; border-radius: 999px; background: ${t.textPrimary}; color: ${t.pageBg}; text-decoration: none; font-size: 13px; font-weight: 600; }
.wa-specular-pill { padding: 10px 18px; border-radius: 999px; background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; text-decoration: none; font-size: 13px; font-weight: 600; }
@media (max-width: 600px) { .qz-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('qzRoutineFinder');
  if (!root) return;
  const steps = [
    { q: 'Qual característica melhor descreve seu perfil?', opts: [['Equilibrada','Fórmula Balanceada'],['Mista / Oleosa','Gel Matte Ultrafino'],['Seca / Sensível','Sérum Barreira Rica'],['Madura','Complexo Peptídeos']] },
    { q: 'Qual é o seu principal incômodo atual?', opts: [['Textura irregular','Ácido Suave'],['Falta de brilho','Vitamina C 15%'],['Linhas finas','Retinol Encapsulado'],['Reatividade','Niacinamida Pura']] },
    { q: 'Quanto tempo dedica por dia?', opts: [['2 minutos','Duo Express'],['5 minutos','Trio Protocolo'],['10 minutos','Kit Completo 4x']] }
  ];
  let idx = 0; const picks = [];
  const segs = root.querySelectorAll('[data-seg] span');
  const body = root.querySelector('[data-body]');
  const draw = () => {
    segs.forEach((s, i) => s.classList.toggle('is-on', i <= idx));
    if (!body) return;
    if (idx < steps.length) {
      const st = steps[idx];
      body.innerHTML = '<h3 class="qz-question">' + st.q + '</h3><div class="qz-grid-2">' + st.opts.map((o, i) => '<button type="button" class="qz-opt-card" data-i="' + i + '"><strong>' + o[0] + '</strong><small>' + o[1] + '</small></button>').join('') + '</div>';
      body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { picks[idx] = Number(b.getAttribute('data-i')); idx++; draw(); }));
    } else {
      const kit = steps[2].opts[picks[2]][1];
      const msg = encodeURIComponent('Olá! Meu diagnóstico apontou: ' + steps[0].opts[picks[0]][1] + ' + ' + steps[1].opts[picks[1]][1] + ' (' + kit + ').');
      body.innerHTML = '<h3 class="qz-question">97% Compatível: ' + kit + '</h3><div class="qz-actions"><a href="#checkout" class="qz-primary-solid">Comprar Kit · R$ 189 →</a><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Pedir no WhatsApp</a></div>';
    }
  };
  draw();
})();
</script>`;

    case 'quiz-saas-tier-calculator':
      return `<!-- Calculadora SaaS B2B de Plano & Economia -->
<section class="qz-card" id="qzSaasCalc">
  <div class="qz-head-top"><span class="qz-eyebrow">DIMENSIONAMENTO SAAS</span><span data-cnt>1 / 4</span></div>
  <div class="qz-progress-track"><div class="qz-progress-fill" data-bar style="width:25%"></div></div>
  <div data-body></div>
</section>

<style>
.qz-card { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.qz-head-top { display: flex; justify-content: space-between; font-size: 11.5px; color: ${t.textSecondary}; }
.qz-eyebrow { font-weight: 700; letter-spacing: 0.08em; }
.qz-progress-track { width: 100%; height: 5px; border-radius: 999px; background: ${t.surface2}; overflow: hidden; }
.qz-progress-fill { height: 100%; background: ${t.textPrimary}; transition: width .3s ease; }
.qz-question { margin: 0 0 10px; font-size: 19px; font-weight: 700; }
.qz-list-stack { display: flex; flex-direction: column; gap: 8px; }
.qz-row-opt { display: flex; justify-content: space-between; padding: 12px 14px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; font-size: 13px; cursor: pointer; }
.qz-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.qz-primary-solid { padding: 10px 18px; border-radius: 999px; background: ${t.textPrimary}; color: ${t.pageBg}; text-decoration: none; font-size: 13px; font-weight: 600; }
.wa-specular-pill { padding: 10px 18px; border-radius: 999px; background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; text-decoration: none; font-size: 13px; font-weight: 600; }
</style>

<script>
(() => {
  const root = document.getElementById('qzSaasCalc');
  if (!root) return;
  const qs = [
    { q: 'Tamanho da equipe?', opts: [['1 a 3 pessoas','Growth Starter',18], ['4 a 12 pessoas','Scale Pro',42], ['13 a 35 pessoas','Business Ultra',95], ['+35 pessoas','Enterprise Custom',180]] },
    { q: 'Volume mensal de sessões?', opts: [['Até 5k/mês',1], ['5k a 25k/mês',1.5], ['25k a 100k/mês',2.2], ['+100k/mês',3]] },
    { q: 'Integrações essenciais?', opts: [['WhatsApp + Webhook'],['CRM + Checkout'],['API REST + SSO']] },
    { q: 'Nível de suporte?', opts: [['Chat Ágil'],['Canal WhatsApp VIP'],['Engenheiro 24/7']] }
  ];
  let step = 0; const ans = [];
  const cnt = root.querySelector('[data-cnt]');
  const bar = root.querySelector('[data-bar]');
  const body = root.querySelector('[data-body]');
  const draw = () => {
    if (!body) return;
    if (step < qs.length) {
      if (cnt) cnt.textContent = (step + 1) + ' / 4';
      if (bar) bar.style.width = ((step + 1) * 25) + '%';
      body.innerHTML = '<h3 class="qz-question">' + qs[step].q + '</h3><div class="qz-list-stack">' + qs[step].opts.map((o, i) => '<button type="button" class="qz-row-opt" data-i="' + i + '"><span>' + o[0] + '</span><span>→</span></button>').join('') + '</div>';
      body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { ans[step] = Number(b.getAttribute('data-i')); step++; draw(); }));
    } else {
      if (cnt) cnt.textContent = 'ROI Calculado';
      if (bar) bar.style.width = '100%';
      const tOpt = qs[0].opts[ans[0] || 1];
      const hrs = Math.round(tOpt[2] * qs[1].opts[ans[1] || 1][1]);
      const msg = encodeURIComponent('Olá! Calculadora SaaS indicou ' + tOpt[1] + ' (+' + hrs + 'h/mês economizadas).');
      body.innerHTML = '<h3 class="qz-question">' + tOpt[1] + ' · +' + hrs + 'h/mês economizadas</h3><div class="qz-actions"><a href="#checkout" class="qz-primary-solid">Ativar ' + tOpt[1] + '</a><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Falar com Engenheiro</a></div>';
    }
  };
  draw();
})();
</script>`;

    case 'quiz-agency-project-scoper':
      return `<!-- Qualificador de Escopo & Orçamento (5 Perguntas) -->
<section class="qz-card" id="qzScoper">
  <div class="qz-head-top"><span class="qz-eyebrow">SIMULADOR DE ESCOPO (5 ETAPAS)</span><span data-cnt>1 / 5</span></div>
  <div data-body></div>
</section>

<style>
.qz-card { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.qz-head-top { display: flex; justify-content: space-between; font-size: 11.5px; color: ${t.textSecondary}; }
.qz-question { margin: 0 0 12px; font-size: 19px; font-weight: 700; }
.qz-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.qz-opt-card { padding: 12px 14px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; font-size: 13px; text-align: left; cursor: pointer; }
.wa-specular-pill { display: inline-flex; margin-top: 12px; padding: 10px 20px; border-radius: 999px; background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; text-decoration: none; font-size: 13px; font-weight: 600; }
@media (max-width: 600px) { .qz-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('qzScoper');
  if (!root) return;
  const qs = [
    { q: 'O que vamos construir juntos?', opts: [['Landing Page Alta Conversão',2800], ['Institucional + Blog',4500], ['Funil Quiz + Checkout',6200], ['Web App / Dashboard',9800]] },
    { q: 'Quantas seções principais?', opts: [['Enxuta (4-6 blocos)',0], ['Completa (8-12 blocos)',1200], ['Multi-páginas',2600]] },
    { q: 'Recurso interativo extra?', opts: [['Reflexos 1.5px',400], ['Quiz Pré-Venda',950], ['CRM + WhatsApp API',1400]] },
    { q: 'Prazo desejado?', opts: [['Expresso (7 dias)',1.25], ['Padrão (15-20 dias)',1], ['Flexível (30 dias)',0.92]] },
    { q: 'Material e copy?', opts: [['Tudo pronto',0], ['Refinar copy',850], ['Criar do zero',1900]] }
  ];
  let step = 0; const ans = [];
  const cnt = root.querySelector('[data-cnt]');
  const body = root.querySelector('[data-body]');
  const draw = () => {
    if (!body) return;
    if (step < qs.length) {
      if (cnt) cnt.textContent = (step + 1) + ' / 5';
      body.innerHTML = '<h3 class="qz-question">' + qs[step].q + '</h3><div class="qz-grid-2">' + qs[step].opts.map((o, i) => '<button type="button" class="qz-opt-card" data-i="' + i + '">' + o[0] + '</button>').join('') + '</div>';
      body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { ans[step] = Number(b.getAttribute('data-i')); step++; draw(); }));
    } else {
      if (cnt) cnt.textContent = 'Briefing Compilado';
      const total = Math.round((qs[0].opts[ans[0]][1] + qs[1].opts[ans[1]][1] + qs[2].opts[ans[2]][1] + qs[4].opts[ans[4]][1]) * qs[3].opts[ans[3]][1]);
      const brl = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
      const msg = encodeURIComponent('Olá! Simulador de escopo deu ' + brl + '. Opções: ' + ans.map((o, i) => qs[i].opts[o][0]).join(' · '));
      body.innerHTML = '<h3 class="qz-question">Investimento estimado: ' + brl + '</h3><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Enviar Briefing no WhatsApp →</a>';
    }
  };
  draw();
})();
</script>`;

    case 'quiz-fitness-macro-protocol':
      return `<!-- Diagnóstico de Protocolo & Rotina (4 Perguntas) -->
<section class="qz-card" id="qzFitProtocol">
  <div class="qz-head-top"><span>PROTOCOLO PERSONALIZADO</span><span data-cnt>Passo 1 / 4</span></div>
  <div data-body></div>
</section>

<style>
.qz-card { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.qz-head-top { display: flex; justify-content: space-between; font-size: 11.5px; color: ${t.textSecondary}; font-weight: 700; }
.qz-question { margin: 0 0 10px; font-size: 19px; font-weight: 700; }
.qz-list-stack { display: flex; flex-direction: column; gap: 8px; }
.qz-row-opt { display: flex; justify-content: space-between; padding: 12px 14px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; font-size: 13px; cursor: pointer; }
.qz-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.qz-primary-solid { padding: 10px 18px; border-radius: 999px; background: ${t.textPrimary}; color: ${t.pageBg}; text-decoration: none; font-size: 13px; font-weight: 600; }
.wa-specular-pill { padding: 10px 18px; border-radius: 999px; background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; text-decoration: none; font-size: 13px; font-weight: 600; }
</style>

<script>
(() => {
  const root = document.getElementById('qzFitProtocol');
  if (!root) return;
  const qs = [
    { q: 'Qual objetivo físico prioritário?', opts: ['Ganho de Massa','Definição & Queima','Recomposição Corporal','Condicionamento'] },
    { q: 'Quantos dias por semana treina?', opts: ['3x (Full Body)','4x (Upper/Lower)','5x-6x (Push/Pull/Legs)'] },
    { q: 'Onde treina?', opts: ['Academia Completa','Halteres / Condomínio','Em Casa'] },
    { q: 'Nível atual?', opts: ['Iniciante','Intermediário','Avançado'] }
  ];
  let step = 0; const ans = [];
  const cnt = root.querySelector('[data-cnt]');
  const body = root.querySelector('[data-body]');
  const draw = () => {
    if (!body) return;
    if (step < qs.length) {
      if (cnt) cnt.textContent = 'Passo ' + (step + 1) + ' / 4';
      body.innerHTML = '<h3 class="qz-question">' + qs[step].q + '</h3><div class="qz-list-stack">' + qs[step].opts.map((o) => '<button type="button" class="qz-row-opt" data-v="' + o + '"><span>' + o + '</span><span>→</span></button>').join('') + '</div>';
      body.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { ans[step] = b.getAttribute('data-v'); step++; draw(); }));
    } else {
      if (cnt) cnt.textContent = 'Ficha Pronta';
      const msg = encodeURIComponent('Olá! Meu protocolo deu: ' + ans.join(' · '));
      body.innerHTML = '<h3 class="qz-question">' + ans[0] + ' · ' + ans[1] + '</h3><div class="qz-actions"><a href="#checkout" class="qz-primary-solid">Liberar Protocolo →</a><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Enviar no WhatsApp</a></div>';
    }
  };
  draw();
})();
</script>`;

    case 'quiz-liquid-glass-concierge':
      return `<!-- Quiz Concierge Liquid Glass (Estilo Apple 3 Etapas) -->
<section class="qz-glass-card" id="qzGlassConcierge">
  <div class="qz-head-top"><span data-cnt>Concierge Express · 1/3</span></div>
  <div data-body></div>
</section>

<style>
.qz-glass-card { padding: 24px; border-radius: ${radius}; background: ${t.isLight ? 'rgba(255,255,255,.72)' : 'rgba(20,22,28,.58)'}; -webkit-backdrop-filter: blur(22px) saturate(165%); backdrop-filter: blur(22px) saturate(165%); border: 1px solid ${t.isLight ? 'rgba(15,17,21,.14)' : 'rgba(255,255,255,.16)'}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.qz-head-top { font-size: 12px; font-weight: 600; }
.qz-question { margin: 0 0 10px; font-size: 19px; font-weight: 700; }
.qz-list-stack { display: flex; flex-direction: column; gap: 8px; }
.qz-glass-opt { display: flex; justify-content: space-between; padding: 12px 14px; border-radius: 12px; background: ${t.isLight ? 'rgba(15,17,21,.05)' : 'rgba(255,255,255,.08)'}; border: 1px solid ${t.isLight ? 'rgba(15,17,21,.12)' : 'rgba(255,255,255,.18)'}; color: ${t.textPrimary}; font: inherit; font-size: 13px; cursor: pointer; }
.wa-specular-pill { display: inline-flex; margin-top: 10px; padding: 10px 20px; border-radius: 999px; background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; text-decoration: none; font-size: 13px; font-weight: 600; }
</style>

<script>
(() => {
  const root = document.getElementById('qzGlassConcierge');
  if (!root) return;
  const qs = [
    { q: 'Qual experiência busca para sua marca?', opts: ['Minimalismo Arquitetônico','Estética Apple Liquid Glass','Alta Conversão Direta'] },
    { q: 'Canal principal de fechamento?', opts: ['Checkout Imediato','WhatsApp VIP','Ambos integrados'] },
    { q: 'Previsão para implementar?', opts: ['Hoje mesmo','Esta semana','Neste mês'] }
  ];
  let step = 0; const ans = [];
  const cnt = root.querySelector('[data-cnt]');
  const body = root.querySelector('[data-body]');
  const draw = () => {
    if (!body) return;
    if (step < qs.length) {
      if (cnt) cnt.textContent = 'Concierge Express · ' + (step + 1) + '/3';
      body.innerHTML = '<h3 class="qz-question">' + qs[step].q + '</h3><div class="qz-list-stack">' + qs[step].opts.map((o) => '<button type="button" class="qz-glass-opt" data-v="' + o + '"><span>' + o + '</span><span>→</span></button>').join('') + '</div>';
      body.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { ans[step] = b.getAttribute('data-v'); step++; draw(); }));
    } else {
      if (cnt) cnt.textContent = 'Concluído';
      const msg = encodeURIComponent('Olá! Concierge Liquid Glass: ' + ans.join(' · '));
      body.innerHTML = '<h3 class="qz-question">Pacote Curado para Você</h3><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Finalizar no WhatsApp →</a>';
    }
  };
  draw();
})();
</script>`;

    case 'quiz-objection-audit-score':
      return `<!-- Raio-X de Conversão com Score ao Vivo (4 Perguntas) -->
<section class="qz-card" id="qzAuditScore">
  <div class="qz-head-top"><span>RAIO-X DE CONVERSÃO</span><span data-score>Score atual: 0 / 100</span></div>
  <div data-body></div>
</section>

<style>
.qz-card { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.qz-head-top { display: flex; justify-content: space-between; font-size: 11.5px; color: ${t.textSecondary}; font-weight: 700; }
.qz-question { margin: 0 0 10px; font-size: 19px; font-weight: 700; }
.qz-list-stack { display: flex; flex-direction: column; gap: 8px; }
.qz-row-opt { display: flex; justify-content: space-between; padding: 12px 14px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; font-size: 13px; cursor: pointer; }
.wa-specular-pill { display: inline-flex; margin-top: 12px; padding: 10px 20px; border-radius: 999px; background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; text-decoration: none; font-size: 13px; font-weight: 600; }
</style>

<script>
(() => {
  const root = document.getElementById('qzAuditScore');
  if (!root) return;
  const qs = [
    { q: 'Carrega em menos de 1,5s no 4G?', opts: [['Sim, instantâneo',25],['2 a 4 segundos',14],['Fica pesada no celular',6]] },
    { q: 'Proposta de valor clara em 3s?', opts: [['Sim, headline + CTA + prova',25],['Sem CTA visível',15],['Texto longo antes da oferta',7]] },
    { q: 'Exibe garantia clara antes do preço?', opts: [['Sim, Risco Zero + provas',25],['Selo simples no rodapé',13],['Sem garantia visível',5]] },
    { q: 'Recupera quem rola ou hesita?', opts: [['Sim, gatilho + WhatsApp',25],['Botão fixo discreto',15],['Só link no rodapé',5]] }
  ];
  let step = 0; let score = 0;
  const scoreEl = root.querySelector('[data-score]');
  const body = root.querySelector('[data-body]');
  const draw = () => {
    if (scoreEl) scoreEl.textContent = 'Score atual: ' + score + ' / 100';
    if (!body) return;
    if (step < qs.length) {
      body.innerHTML = '<h3 class="qz-question">' + qs[step].q + '</h3><div class="qz-list-stack">' + qs[step].opts.map((o) => '<button type="button" class="qz-row-opt" data-p="' + o[1] + '"><span>' + o[0] + '</span><span>+' + o[1] + ' pts</span></button>').join('') + '</div>';
      body.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { score += Number(b.getAttribute('data-p')); step++; draw(); }));
    } else {
      const msg = encodeURIComponent('Olá! Meu Raio-X de Conversão deu ' + score + '/100.');
      body.innerHTML = '<h3 class="qz-question">Score Final: ' + score + ' / 100</h3><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Corrigir Gargalos no WhatsApp →</a>';
    }
  };
  draw();
})();
</script>`;

    case 'quiz-split-live-summary':
      return `<!-- Funil Split 2 Colunas com Resumo Vivo das Respostas -->
<section class="qz-split-shell" id="qzSplitLive">
  <div class="qz-split-main" data-main></div>
  <aside class="qz-split-aside" data-aside></aside>
</section>

<style>
.qz-split-shell { display: grid; grid-template-columns: 1.3fr 0.75fr; gap: 18px; padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; }
.qz-question { margin: 0 0 12px; font-size: 19px; font-weight: 700; }
.qz-list-stack { display: flex; flex-direction: column; gap: 8px; }
.qz-row-opt { display: flex; justify-content: space-between; padding: 12px 14px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; font-size: 13px; cursor: pointer; }
.qz-split-aside { padding: 14px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 8px; }
.qz-aside-row { padding: 8px 10px; border-radius: 8px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 2px; }
.qz-aside-row span { font-size: 10.5px; color: ${t.textSecondary}; }
.qz-aside-row strong { font-size: 12px; }
.wa-specular-pill { display: inline-flex; margin-top: 12px; padding: 10px 20px; border-radius: 999px; background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; text-decoration: none; font-size: 13px; font-weight: 600; }
@media (max-width: 640px) { .qz-split-shell { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('qzSplitLive');
  if (!root) return;
  const qs = [
    { lbl: 'Segmento', q: 'Modelo do negócio?', opts: ['Infoproduto','SaaS / Assinatura','E-commerce','Serviços / Agência'] },
    { lbl: 'Meta Mensal', q: 'Meta de faturamento?', opts: ['R$ 10k-30k/mês','R$ 30k-100k/mês','R$ 100k-300k/mês','+R$ 300k/mês'] },
    { lbl: 'Estrutura', q: 'Formato ideal?', opts: ['Checkout Direto','Qualificação WhatsApp','VSL / Demo','Funil Híbrido'] },
    { lbl: 'Prazo', q: 'Quando publicar?', opts: ['48 horas','Em 7 dias','Em 30 dias'] }
  ];
  let step = 0; const ans = [];
  const main = root.querySelector('[data-main]');
  const aside = root.querySelector('[data-aside]');
  const draw = () => {
    if (aside) {
      aside.innerHTML = qs.map((s, i) => '<div class="qz-aside-row"><span>' + s.lbl + '</span><strong>' + (ans[i] || 'Aguardando') + '</strong></div>').join('');
    }
    if (!main) return;
    if (step < qs.length) {
      main.innerHTML = '<h3 class="qz-question">' + qs[step].q + '</h3><div class="qz-list-stack">' + qs[step].opts.map((o) => '<button type="button" class="qz-row-opt" data-v="' + o + '"><span>' + o + '</span><span>→</span></button>').join('') + '</div>';
      main.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { ans[step] = b.getAttribute('data-v'); step++; draw(); }));
    } else {
      const msg = encodeURIComponent('Olá! Diagnóstico ao vivo: ' + qs.map((s, i) => s.lbl + ': ' + ans[i]).join(' | '));
      main.innerHTML = '<h3 class="qz-question">Funil Sob Medida Pronto</h3><a href="https://wa.me/5511999998888?text=' + msg + '" target="_blank" rel="noopener noreferrer" class="wa-specular-pill">Enviar Resumo no WhatsApp →</a>';
    }
  };
  draw();
})();
</script>`;

    case 'auth-logo-grid-static':
      return `<!-- Faixa Estática de Logotipos com Grade 1px -->
<section class="auth-box">
  <div class="auth-top-label">EMPRESAS & TIMES QUE CONFIAM EM NOSSA ARQUITETURA</div>
  <div class="auth-logo-grid">
    <div class="auth-logo-cell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3l8 16H4L12 3z"/></svg><span>VORTEX</span></div>
    <div class="auth-logo-cell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/><path d="M13 7h7M4 17h7"/></svg><span>NEXUS PAY</span></div>
    <div class="auth-logo-cell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></svg><span>KINETIC</span></div>
    <div class="auth-logo-cell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/></svg><span>AURA LAB</span></div>
    <div class="auth-logo-cell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg><span>ORBITAL</span></div>
  </div>
</section>

<style>
.auth-box { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.auth-top-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-logo-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border: 1px solid ${t.borderBase}; border-radius: 12px; overflow: hidden; background: ${t.surface2}; }
.auth-logo-cell { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 18px 12px; color: ${t.textSecondary}; border-right: 1px solid ${t.borderBase}; font-size: 12.5px; font-weight: 700; letter-spacing: 0.04em; transition: background-color .2s, color .2s; }
.auth-logo-cell:last-child { border-right: none; }
.auth-logo-cell:hover { background: ${t.compBgHover}; color: ${t.textPrimary}; }
@media (max-width: 640px) { .auth-logo-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .auth-logo-cell { border-bottom: 1px solid ${t.borderBase}; } }
</style>`;

    case 'auth-logo-marquee-smooth':
      return `<!-- Carrossel Infinito de Parceiros com Máscara Lateral -->
<section class="auth-box" id="authMarquee">
  <div class="auth-head-row">
    <span class="auth-top-label">PARCEIROS EM PRODUÇÃO DIÁRIA</span>
    <button type="button" class="auth-mini-btn" data-toggle>Pausar</button>
  </div>
  <div class="auth-marquee-mask" data-mask>
    <div class="auth-marquee-track">
      <div class="auth-marquee-item"><span>VORTEX</span><small>SaaS Cloud</small></div>
      <div class="auth-marquee-item"><span>NEXUS PAY</span><small>Fintech</small></div>
      <div class="auth-marquee-item"><span>KINETIC</span><small>Logística</small></div>
      <div class="auth-marquee-item"><span>AURA LAB</span><small>Healthtech</small></div>
      <div class="auth-marquee-item"><span>ORBITAL</span><small>AI Infra</small></div>
      <div class="auth-marquee-item"><span>VORTEX</span><small>SaaS Cloud</small></div>
      <div class="auth-marquee-item"><span>NEXUS PAY</span><small>Fintech</small></div>
      <div class="auth-marquee-item"><span>KINETIC</span><small>Logística</small></div>
      <div class="auth-marquee-item"><span>AURA LAB</span><small>Healthtech</small></div>
      <div class="auth-marquee-item"><span>ORBITAL</span><small>AI Infra</small></div>
    </div>
  </div>
</section>

<style>
@keyframes auth-marquee-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.auth-box { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.auth-head-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.auth-top-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-mini-btn { padding: 6px 12px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; }
.auth-marquee-mask { overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%); }
.auth-marquee-track { display: flex; gap: 12px; width: max-content; animation: auth-marquee-scroll 20s linear infinite; }
.auth-marquee-mask:hover .auth-marquee-track, .auth-marquee-mask.is-paused .auth-marquee-track { animation-play-state: paused; }
.auth-marquee-item { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; white-space: nowrap; }
.auth-marquee-item span { font-size: 12.5px; font-weight: 700; letter-spacing: 0.04em; }
.auth-marquee-item small { font-size: 11px; color: ${t.textSecondary}; }
</style>

<script>
(() => {
  const root = document.getElementById('authMarquee');
  if (!root) return;
  const btn = root.querySelector('[data-toggle]');
  const mask = root.querySelector('[data-mask]');
  btn?.addEventListener('click', () => {
    const paused = mask?.classList.toggle('is-paused');
    btn.textContent = paused ? 'Retomar' : 'Pausar';
  });
})();
</script>`;

    case 'auth-impact-counters':
      return `<!-- Grade de Métricas de Impacto com Contadores Animados -->
<section class="auth-box" id="authCounters">
  <div class="auth-head-row">
    <span class="auth-top-label">MÉTRICAS VERIFICADAS DE IMPACTO</span>
    <button type="button" class="auth-mini-btn" data-replay>↻ Animar novamente</button>
  </div>
  <div class="auth-kpi-grid">
    <div class="auth-kpi-card"><strong class="auth-kpi-val" data-target="14800" data-prefix="+" data-suffix="">+14.800</strong><span>Páginas publicadas</span></div>
    <div class="auth-kpi-card"><strong class="auth-kpi-val" data-target="99.98" data-decimals="2" data-suffix="%">99,98%</strong><span>Disponibilidade SLA</span></div>
    <div class="auth-kpi-card"><strong class="auth-kpi-val" data-target="42" data-prefix="+" data-suffix="%">+42%</strong><span>Ganho em conversão</span></div>
    <div class="auth-kpi-card"><strong class="auth-kpi-val" data-target="4.9" data-decimals="1" data-suffix="/5">4,9/5</strong><span>Nota verificada</span></div>
  </div>
</section>

<style>
.auth-box { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.auth-head-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.auth-top-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-mini-btn { padding: 6px 12px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; }
.auth-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.auth-kpi-card { padding: 16px 14px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 6px; }
.auth-kpi-val { font-size: clamp(22px, 2.5vw, 28px); font-weight: 700; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.auth-kpi-card span { font-size: 12px; color: ${t.textSecondary}; }
@media (max-width: 640px) { .auth-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>

<script>
(() => {
  const root = document.getElementById('authCounters');
  if (!root) return;
  const els = root.querySelectorAll('.auth-kpi-val');
  const animate = () => {
    const start = performance.now();
    const dur = 950;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      els.forEach((el) => {
        const target = Number(el.getAttribute('data-target') || 0);
        const dec = Number(el.getAttribute('data-decimals') || 0);
        const pre = el.getAttribute('data-prefix') || '';
        const suf = el.getAttribute('data-suffix') || '';
        const val = target * ease;
        const fmt = dec ? val.toFixed(dec).replace('.', ',') : Math.round(val).toLocaleString('pt-BR');
        el.textContent = pre + fmt + suf;
      });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  root.querySelector('[data-replay]')?.addEventListener('click', animate);
  animate();
})();
</script>`;

    case 'auth-press-glass-badges':
      return `<!-- Selos de Imprensa & Premiações em Liquid Glass -->
<section class="auth-glass-wrap">
  <div class="auth-press-header">DESTAQUE NA IMPRENSA & ANÁLISES INDEPENDENTES</div>
  <div class="auth-press-grid">
    <div class="auth-press-glass-card">
      <span class="auth-press-pub">TechReview</span>
      <p class="auth-press-quote">“Referência em velocidade e clareza acima da dobra.”</p>
    </div>
    <div class="auth-press-glass-card">
      <span class="auth-press-pub">ProductWeekly</span>
      <p class="auth-press-quote">“Acabamento comparável aos melhores SaaS globais.”</p>
    </div>
    <div class="auth-press-glass-card">
      <span class="auth-press-pub">SaaSIndex</span>
      <p class="auth-press-quote">“Líder em ganho real de conversão B2B.”</p>
    </div>
  </div>
</section>

<style>
.auth-glass-wrap { display: flex; flex-direction: column; gap: 12px; font-family: inherit; }
.auth-press-header { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-press-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.auth-press-glass-card { padding: 18px; border-radius: ${radius}; background: ${t.isLight ? 'rgba(255,255,255,0.74)' : 'rgba(20,22,28,0.56)'}; -webkit-backdrop-filter: blur(20px) saturate(165%); backdrop-filter: blur(20px) saturate(165%); border: 1px solid ${t.isLight ? 'rgba(15,17,21,0.14)' : 'rgba(255,255,255,0.16)'}; box-shadow: inset 0 1px 0 ${t.isLight ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.24)'}, 0 14px 32px rgba(0,0,0,0.18); color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 8px; }
.auth-press-pub { font-size: 13.5px; font-weight: 700; }
.auth-press-quote { margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t.textSecondary}; }
@media (max-width: 640px) { .auth-press-grid { grid-template-columns: 1fr; } }
</style>`;

    case 'auth-certifications-specular':
      return `<!-- Barra de Certificações & Segurança com Reflexo 1.5px -->
<section class="auth-specular-box" id="authCerts">
  <div class="auth-head-row">
    <span class="auth-top-label">CONFORMIDADE & SEGURANÇA AUDITADA</span>
    <span class="auth-verified-tag">✓ Verificado 2026</span>
  </div>
  <div class="auth-cert-row">
    <button type="button" class="auth-cert-pill is-active" data-detail="Dados criptografados com conformidade integral à Lei Geral de Proteção de Dados.">LGPD Compliant</button>
    <button type="button" class="auth-cert-pill" data-detail="Camada TLS 1.3 dedicada ponta a ponta em todas as transações.">SSL 256-Bit</button>
    <button type="button" class="auth-cert-pill" data-detail="Infraestrutura auditada trimestralmente com redundância multi-zona.">ISO / IEC 27001</button>
    <button type="button" class="auth-cert-pill" data-detail="Monitoramento contínuo 24/7 com failover automático.">SLA 99,99%</button>
  </div>
  <p class="auth-cert-detail" data-out>Dados criptografados com conformidade integral à Lei Geral de Proteção de Dados.</p>
</section>

<style>
@property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
.auth-specular-box { position: relative; padding: 22px; border-radius: ${radius}; background: ${t.compBg}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; isolation: isolate; }
.auth-specular-box::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: conic-gradient(from var(--angulo-reflexo), ${t.borderBase} 0%, ${t.borderBase} 68%, ${t.peak} 86%, ${t.borderBase} 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; animation: girar-reflexo ${speed} linear infinite; }
.auth-head-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.auth-top-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-verified-tag { font-size: 11.5px; font-weight: 600; color: #22c55e; }
.auth-cert-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.auth-cert-pill { padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.auth-cert-pill.is-active { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; }
.auth-cert-detail { margin: 0; padding: 12px 14px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; font-size: 13px; color: ${t.textSecondary}; }
@media (max-width: 640px) { .auth-cert-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>

<script>
(() => {
  const root = document.getElementById('authCerts');
  if (!root) return;
  const pills = root.querySelectorAll('.auth-cert-pill');
  const out = root.querySelector('[data-out]');
  pills.forEach((btn) => btn.addEventListener('click', () => {
    pills.forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    if (out) out.textContent = btn.getAttribute('data-detail') || '';
  }));
})();
</script>`;

    case 'auth-before-after-numbers':
      return `<!-- Bloco "Antes vs Depois" em Números com Deltas Destacados -->
<section class="auth-box" id="authBeforeAfter">
  <div class="auth-head-row">
    <span class="auth-top-label">COMPARATIVO ANTES VS. DEPOIS EM NÚMEROS</span>
    <div class="auth-seg-tabs">
      <button type="button" class="auth-seg-tab is-active" data-mode="landing">Landing Page</button>
      <button type="button" class="auth-seg-tab" data-mode="checkout">Checkout</button>
      <button type="button" class="auth-seg-tab" data-mode="whatsapp">Funil WhatsApp</button>
    </div>
  </div>
  <div class="auth-ba-list" data-list></div>
</section>

<style>
.auth-box { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.auth-head-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.auth-top-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-seg-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.auth-seg-tab { border: none; background: transparent; color: ${t.textSecondary}; font: inherit; font-size: 11.5px; font-weight: 600; padding: 6px 10px; border-radius: 7px; cursor: pointer; }
.auth-seg-tab.is-active { background: ${t.compBg}; color: ${t.textPrimary}; }
.auth-ba-list { border: 1px solid ${t.borderBase}; border-radius: 12px; overflow: hidden; background: ${t.surface2}; }
.auth-ba-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 16px; border-bottom: 1px solid ${t.borderBase}; font-variant-numeric: tabular-nums; }
.auth-ba-row:last-child { border-bottom: none; }
.auth-ba-nums { display: flex; align-items: center; gap: 10px; }
.auth-ba-before { font-size: 12.5px; color: ${t.textSecondary}; text-decoration: line-through; }
.auth-ba-delta { padding: 3px 8px; border-radius: 999px; background: rgba(34,197,94,0.14); border: 1px solid rgba(34,197,94,0.3); color: #22c55e; font-size: 11px; font-weight: 700; }
@media (max-width: 640px) { .auth-ba-row { flex-direction: column; align-items: flex-start; } }
</style>

<script>
(() => {
  const root = document.getElementById('authBeforeAfter');
  if (!root) return;
  const data = {
    landing: [['Tempo de carga (4G)','4,2s','0,6s','-85%'],['Taxa de conversão','1,4%','4,6%','+3,2x'],['Rejeição inicial','64%','29%','-35 pts']],
    checkout: [['Conclusão do pedido','41%','78%','+37 pts'],['Tempo até pagar','2m 15s','38s','-72%'],['Ticket médio','R$ 197','R$ 312','+58%']],
    whatsapp: [['Leads qualificados','22%','74%','+3,3x'],['Tempo de resposta','18 min','45s','-95%'],['Fechamento em 24h','9%','31%','+244%']]
  };
  const list = root.querySelector('[data-list]');
  const draw = (mode) => {
    if (!list) return;
    list.innerHTML = data[mode].map((r) => '<div class="auth-ba-row"><span>' + r[0] + '</span><div class="auth-ba-nums"><span class="auth-ba-before">' + r[1] + '</span><span>→</span><strong>' + r[2] + '</strong><span class="auth-ba-delta">' + r[3] + '</span></div></div>').join('');
  };
  const tabs = root.querySelectorAll('[data-mode]');
  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    draw(b.getAttribute('data-mode') || 'landing');
  }));
  draw('landing');
})();
</script>`;

    case 'auth-bento-kpi-mosaic':
      return `<!-- Mosaico Bento de Autoridade (Número Gigante + Provas Laterais) -->
<section class="auth-bento-grid">
  <div class="auth-bento-hero">
    <span class="auth-top-label">VOLUME PROCESSADO</span>
    <strong class="auth-bento-big">R$ 48M+</strong>
    <p class="auth-bento-sub">Movimentados pelos projetos publicados com nossa estrutura visual e fluxos de conversão.</p>
  </div>
  <div class="auth-bento-side">
    <div class="auth-bento-mini"><strong>14 países</strong><span>Equipes usando diariamente</span></div>
    <div class="auth-bento-mini"><strong>11 dias</strong><span>Payback médio após implementação</span></div>
    <div class="auth-bento-mini"><strong>94,2%</strong><span>Taxa anual de retenção ativa</span></div>
  </div>
</section>

<style>
.auth-bento-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 12px; font-family: inherit; color: ${t.textPrimary}; font-variant-numeric: tabular-nums; }
.auth-bento-hero { padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; justify-content: space-between; gap: 14px; }
.auth-top-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-bento-big { font-size: clamp(32px, 4.2vw, 46px); font-weight: 700; letter-spacing: -0.04em; line-height: 1; }
.auth-bento-sub { margin: 0; font-size: 13px; line-height: 1.5; color: ${t.textSecondary}; }
.auth-bento-side { display: flex; flex-direction: column; gap: 10px; }
.auth-bento-mini { flex: 1; padding: 14px 16px; border-radius: 12px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.auth-bento-mini strong { font-size: 17px; font-weight: 700; }
.auth-bento-mini span { font-size: 12px; color: ${t.textSecondary}; text-align: right; }
@media (max-width: 640px) { .auth-bento-grid { grid-template-columns: 1fr; } }
</style>`;

    case 'auth-split-authority-timeline':
      return `<!-- Linha de Marcos & Reconhecimento Anual -->
<section class="auth-box" id="authTimeline">
  <div class="auth-head-row">
    <span class="auth-top-label">EVOLUÇÃO & MARCOS DE AUTORIDADE</span>
    <div class="auth-year-pills">
      <button type="button" class="auth-year-pill" data-idx="0">2023</button>
      <button type="button" class="auth-year-pill" data-idx="1">2024</button>
      <button type="button" class="auth-year-pill" data-idx="2">2025</button>
      <button type="button" class="auth-year-pill is-active" data-idx="3">2026</button>
    </div>
  </div>
  <div class="auth-milestone-card">
    <div class="auth-milestone-stat" data-stat>14.800+</div>
    <div class="auth-milestone-info">
      <strong data-title>Referência Nacional em Velocidade</strong>
      <p data-note>Presente em SaaS, infoprodutos e marcas digitais de 14 países.</p>
    </div>
  </div>
</section>

<style>
.auth-box { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.auth-head-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.auth-top-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.auth-year-pills { display: inline-flex; gap: 6px; flex-wrap: wrap; }
.auth-year-pill { padding: 6px 12px; border-radius: 999px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; font-variant-numeric: tabular-nums; }
.auth-year-pill.is-active { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; }
.auth-milestone-card { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 20px; padding: 18px 20px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.auth-milestone-stat { font-size: clamp(24px, 3vw, 32px); font-weight: 700; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.auth-milestone-info strong { display: block; font-size: 14.5px; margin-bottom: 4px; }
.auth-milestone-info p { margin: 0; font-size: 12.5px; color: ${t.textSecondary}; line-height: 1.45; }
@media (max-width: 640px) { .auth-milestone-card { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('authTimeline');
  if (!root) return;
  const data = [
    ['3.200+','Lançamento da Arquitetura Base','Primeiros 3.200 projetos migrando para componentes modulares em HTML puro.'],
    ['+38%','Padrão Especular 1.5px','Adoção massiva em funis de alta conversão com ganho médio de 38% em cliques.'],
    ['R$ 29M','Ecossistema Liquid Glass & Quizzes','Mais de R$ 29 milhões transacionados diretamente pelos fluxos pré-venda.'],
    ['14.800+','Referência Nacional em Velocidade','Presente em SaaS, infoprodutos e marcas digitais de 14 países.']
  ];
  const stat = root.querySelector('[data-stat]');
  const title = root.querySelector('[data-title]');
  const note = root.querySelector('[data-note]');
  const pills = root.querySelectorAll('[data-idx]');
  pills.forEach((b) => b.addEventListener('click', () => {
    pills.forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    const m = data[Number(b.getAttribute('data-idx'))];
    if (stat) stat.textContent = m[0];
    if (title) title.textContent = m[1];
    if (note) note.textContent = m[2];
  }));
})();
</script>`;

    case 'lead-flagship-proposta':
      return `<!-- Formulário Completo de Proposta Sob Medida (Flagship · 100% Front-End) -->
<section id="proposta" class="lf-card">
  <div class="lf-header">
    <div class="lf-kicker-row">
      <span class="lf-kicker">01 · PROPOSTA SOB MEDIDA</span>
      <span class="lf-mono-badge">30s · SEM COMPROMISSO</span>
    </div>
    <h2 class="lf-title">Peça sua proposta</h2>
    <p class="lf-subtitle">Conte em 30 segundos o que você precisa. A gente responde no WhatsApp com uma proposta sob medida — sem compromisso.</p>
  </div>

  <form id="lead-form" class="lf-form" novalidate>
    <div class="lf-grid-2">
      <div class="lf-field" data-field="nome">
        <label for="lf-nome" class="lf-label">Nome *</label>
        <div class="lf-input-wrap">
          <input id="lf-nome" name="nome" type="text" class="lf-control" placeholder="Seu nome" required />
        </div>
        <span class="lf-error" data-err="nome"></span>
      </div>

      <div class="lf-field" data-field="whatsapp">
        <label for="lf-whatsapp" class="lf-label">WhatsApp *</label>
        <div class="lf-input-wrap">
          <input id="lf-whatsapp" name="whatsapp" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" required />
        </div>
        <span class="lf-error" data-err="whatsapp"></span>
      </div>
    </div>

    <div class="lf-grid-2">
      <div class="lf-field" data-field="segmento">
        <label for="lf-segmento" class="lf-label">Segmento *</label>
        <div class="lf-input-wrap">
          <select id="lf-segmento" name="segmento" class="lf-control" required>
            <option value="">Selecione seu segmento</option>
            <option value="Estética / Saúde">Estética / Saúde</option>
            <option value="Barbearia / Cuidados pessoais">Barbearia / Cuidados pessoais</option>
            <option value="Consultoria / B2B">Consultoria / B2B</option>
            <option value="Comércio / Loja">Comércio / Loja</option>
            <option value="Serviços">Serviços</option>
            <option value="Outro">Outro</option>
          </select>
        </div>
        <span class="lf-error" data-err="segmento"></span>
      </div>

      <div class="lf-field" data-field="objetivo">
        <label for="lf-objetivo" class="lf-label">Objetivo *</label>
        <div class="lf-input-wrap">
          <select id="lf-objetivo" name="objetivo" class="lf-control" required>
            <option value="">Qual seu objetivo?</option>
            <option value="Quero um site novo">Quero um site novo</option>
            <option value="Quero refazer meu site atual">Quero refazer meu site atual</option>
            <option value="Quero uma landing page para vender mais">Quero uma landing page para vender mais</option>
            <option value="Quero só o Link na Bio">Quero só o Link na Bio</option>
            <option value="Ainda estou avaliando">Ainda estou avaliando</option>
          </select>
        </div>
        <span class="lf-error" data-err="objetivo"></span>
      </div>
    </div>

    <div class="lf-field">
      <label for="lf-mensagem" class="lf-label">Mensagem <span class="lf-optional">(opcional)</span></label>
      <div class="lf-input-wrap">
        <textarea id="lf-mensagem" name="mensagem" rows="2" class="lf-control lf-textarea" placeholder="Conte em uma frase o que você precisa (opcional)"></textarea>
      </div>
    </div>

    <div class="lf-check-block" data-field="lgpd">
      <label for="lf-lgpd" class="lf-check-label">
        <input id="lf-lgpd" name="lgpd" type="checkbox" class="lf-checkbox" required />
        <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
      </label>
      <span class="lf-error" data-err="lgpd"></span>
    </div>

    <button type="submit" class="lf-btn-primary" data-submit>Enviar e receber proposta no WhatsApp</button>
  </form>

  <div class="lf-success-panel" id="lf-success" hidden>
    <strong>Recebemos seus dados!</strong>
    <p>Toque no botão abaixo se o WhatsApp não abriu.</p>
    <div class="lf-success-actions">
      <a href="https://wa.me/556174012179" target="_blank" rel="noopener noreferrer" class="lf-btn-primary" data-reopen>Abrir WhatsApp novamente ↗</a>
      <button type="button" class="lf-btn-ghost" data-reset>Enviar outra proposta</button>
    </div>
  </div>
</section>

<style>
#proposta { scroll-margin-top: 84px; }
.lf-card { padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 16px; }
.lf-kicker-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.lf-kicker { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${t.textSecondary}; }
.lf-mono-badge { font-family: ui-monospace, monospace; font-size: 10.5px; padding: 3px 8px; border-radius: 6px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; }
.lf-title { margin: 4px 0 0; font-size: clamp(19px, 2.2vw, 23px); font-weight: 700; letter-spacing: -0.02em; }
.lf-subtitle { margin: 4px 0 0; font-size: 13px; line-height: 1.5; color: ${t.textSecondary}; }
.lf-form { display: flex; flex-direction: column; gap: 14px; }
.lf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.lf-field { display: flex; flex-direction: column; gap: 6px; }
.lf-label { font-size: 12px; font-weight: 600; }
.lf-optional { font-weight: 400; color: ${t.textSecondary}; }
/* Filete luminoso de 1.5px exclusivamente no campo em foco */
.lf-input-wrap { position: relative; border-radius: 10px; background: ${t.surface2}; isolation: isolate; }
.lf-input-wrap::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; background: ${t.borderBase}; -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; transition: background .18s; }
.lf-input-wrap:focus-within::before { background: linear-gradient(110deg, ${t.borderStrong}, ${t.peak}, ${t.borderStrong}); }
.lf-field.has-error .lf-input-wrap::before { background: rgba(239, 68, 68, 0.85); }
.lf-control { width: 100%; min-height: 44px; padding: 10px 13px; border: none; border-radius: inherit; background: transparent; color: ${t.textPrimary}; font: inherit; font-size: 13.5px; outline: none; }
.lf-textarea { min-height: 68px; resize: vertical; }
.lf-error { font-size: 11.5px; color: #ef4444; min-height: 0; }
.lf-check-label { display: flex; align-items: flex-start; gap: 9px; font-size: 12.5px; color: ${t.textSecondary}; cursor: pointer; }
.lf-checkbox { width: 16px; height: 16px; margin-top: 2px; accent-color: ${t.textPrimary}; }
.lf-btn-primary, .lf-btn-ghost { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 11px 18px; border-radius: 10px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; }
.lf-btn-primary { width: 100%; background: ${t.textPrimary}; color: ${t.pageBg}; border: 1px solid ${t.textPrimary}; }
.lf-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.lf-btn-ghost { background: transparent; color: ${t.textSecondary}; border: 1px solid ${t.borderBase}; }
.lf-success-panel { padding: 18px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 10px; }
.lf-success-actions { display: flex; flex-wrap: wrap; gap: 8px; }
@media (max-width: 640px) { .lf-grid-2 { grid-template-columns: 1fr; } .lf-success-actions > * { width: 100%; } }
</style>

<script>
(() => {
  const form = document.getElementById('lead-form');
  const success = document.getElementById('lf-success');
  if (!form || !success) return;

  const phoneInput = form.querySelector('#lf-whatsapp');
  const submitBtn = form.querySelector('[data-submit]');
  const reopenLink = success.querySelector('[data-reopen]');
  const resetBtn = success.querySelector('[data-reset]');

  // Máscara automática (00) 00000-0000
  const maskPhone = (v) => {
    const d = v.replace(/\\D/g, '').slice(0, 11);
    if (!d) return '';
    if (d.length <= 2) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7, 11);
  };

  phoneInput?.addEventListener('input', (e) => {
    e.target.value = maskPhone(e.target.value);
  });

  const setErr = (key, msg) => {
    const wrap = form.querySelector('[data-field="' + key + '"]');
    const out = form.querySelector('[data-err="' + key + '"]');
    if (wrap) wrap.classList.toggle('has-error', Boolean(msg));
    if (out) out.textContent = msg || '';
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    const whatsapp = form.whatsapp.value.trim();
    const digits = whatsapp.replace(/\\D/g, '');
    const segmento = form.segmento.value;
    const objetivo = form.objetivo.value;
    const mensagem = form.mensagem.value.trim() || '-';
    const lgpd = form.lgpd.checked;

    let firstInvalid = null;
    setErr('nome', ''); setErr('whatsapp', ''); setErr('segmento', ''); setErr('objetivo', ''); setErr('lgpd', '');

    if (!nome) { setErr('nome', 'Informe seu nome.'); firstInvalid = form.nome; }
    if (digits.length !== 10 && digits.length !== 11) { setErr('whatsapp', 'WhatsApp inválido (10 ou 11 dígitos).'); if (!firstInvalid) firstInvalid = form.whatsapp; }
    if (!segmento) { setErr('segmento', 'Selecione seu segmento.'); if (!firstInvalid) firstInvalid = form.segmento; }
    if (!objetivo) { setErr('objetivo', 'Selecione seu objetivo.'); if (!firstInvalid) firstInvalid = form.objetivo; }
    if (!lgpd) { setErr('lgpd', 'Autorize o contato pelo WhatsApp.'); if (!firstInvalid) firstInvalid = form.lgpd; }

    if (firstInvalid) { firstInvalid.focus(); return; }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Preparando proposta...'; }

    const text = [
      'Olá! Quero um site profissional para minha empresa e gostaria de solicitar uma proposta.',
      'Nome: ' + nome,
      'WhatsApp: ' + whatsapp,
      'Segmento: ' + segmento,
      'Objetivo: ' + objetivo,
      'Mensagem: ' + mensagem
    ].join('\\n');

    const url = 'https://wa.me/556174012179?text=' + encodeURIComponent(text);
    if (reopenLink) reopenLink.href = url;
    window.open(url, '_blank', 'noopener,noreferrer');

    form.hidden = true;
    success.hidden = false;
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Enviar e receber proposta no WhatsApp'; }
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    success.hidden = true;
    form.nome.focus();
  });
})();
</script>`;

    case 'lead-stepper-3passos':
      return `<!-- Formulário Multi-Etapas em 3 Passos (Conversational Stepper) -->
<section class="lf-card" id="lfStepper">
  <div class="lf-progress-rail"><div class="lf-progress-fill" data-bar style="width:33%"></div></div>
  <div class="lf-kicker-row">
    <span class="lf-kicker" data-step-label>ETAPA 01 DE 03</span>
    <span class="lf-mono-badge" data-pct>33%</span>
  </div>
  <h3 class="lf-title" data-step-title>Qual estrutura você precisa?</h3>

  <form id="lfStepperForm" class="lf-form" novalidate>
    <div data-pane="1">
      <div class="lf-cards-grid-2">
        <button type="button" class="lf-choice-card is-active" data-obj="Quero uma landing page para vender mais"><strong>01 · Landing Page</strong><small>Foco em vendas e WhatsApp</small></button>
        <button type="button" class="lf-choice-card" data-obj="Quero um site novo"><strong>02 · Site Novo</strong><small>Presença completa sob medida</small></button>
        <button type="button" class="lf-choice-card" data-obj="Quero refazer meu site atual"><strong>03 · Redesign</strong><small>Mais velocidade e conversão</small></button>
        <button type="button" class="lf-choice-card" data-obj="Quero só o Link na Bio"><strong>04 · Link na Bio</strong><small>Cartão digital direto</small></button>
      </div>
      <label class="lf-label" for="ls-seg" style="margin-top:10px;display:block">Segmento *</label>
      <select id="ls-seg" class="lf-control">
        <option value="">Selecione seu segmento</option>
        <option value="Estética / Saúde">Estética / Saúde</option>
        <option value="Consultoria / B2B">Consultoria / B2B</option>
        <option value="Comércio / Loja">Comércio / Loja</option>
        <option value="Serviços">Serviços</option>
      </select>
      <span class="lf-error" data-err="1"></span>
      <button type="button" class="lf-btn-primary" data-next="2" style="margin-top:10px">Continuar →</button>
    </div>

    <div data-pane="2" hidden>
      <div class="lf-grid-2">
        <div><label class="lf-label" for="ls-nome">Nome *</label><input id="ls-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
        <div><label class="lf-label" for="ls-wa">WhatsApp *</label><input id="ls-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
      </div>
      <span class="lf-error" data-err="2"></span>
      <div class="lf-step-actions">
        <button type="button" class="lf-btn-ghost" data-prev="1">← Voltar</button>
        <button type="button" class="lf-btn-primary" data-next="3">Último passo →</button>
      </div>
    </div>

    <div data-pane="3" hidden>
      <label class="lf-label" for="ls-msg">Observação (opcional)</label>
      <textarea id="ls-msg" rows="2" class="lf-control" placeholder="Prazo ou detalhe específico"></textarea>
      <label class="lf-check-label" style="margin-top:8px"><input id="ls-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span></label>
      <span class="lf-error" data-err="3"></span>
      <div class="lf-step-actions">
        <button type="button" class="lf-btn-ghost" data-prev="2">← Voltar</button>
        <button type="submit" class="lf-btn-primary">Enviar para o WhatsApp</button>
      </div>
    </div>
  </form>

  <div class="lf-success-panel" data-success hidden>
    <strong>Proposta compilada!</strong>
    <a href="https://wa.me/556174012179" target="_blank" rel="noopener noreferrer" class="lf-btn-primary" data-reopen>Abrir WhatsApp novamente ↗</a>
    <button type="button" class="lf-btn-ghost" data-reset>Enviar outra proposta</button>
  </div>
</section>

<style>
.lf-card { padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.lf-progress-rail { width: 100%; height: 1.5px; background: ${t.borderBase}; overflow: hidden; }
.lf-progress-fill { height: 100%; background: ${t.textPrimary}; transition: width .3s; }
.lf-kicker-row { display: flex; justify-content: space-between; align-items: center; }
.lf-kicker { font-size: 11px; font-weight: 700; color: ${t.textSecondary}; letter-spacing: .08em; }
.lf-mono-badge { font-family: ui-monospace, monospace; font-size: 11px; padding: 3px 8px; border-radius: 6px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; }
.lf-title { margin: 0; font-size: 20px; font-weight: 700; }
.lf-cards-grid-2, .lf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.lf-choice-card { padding: 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textPrimary}; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 3px; font: inherit; }
.lf-choice-card.is-active { border: 1.5px solid ${t.textPrimary}; }
.lf-choice-card small { font-size: 11px; color: ${t.textSecondary}; }
.lf-label { font-size: 12px; font-weight: 600; margin-bottom: 4px; display: block; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-error { display: block; font-size: 11.5px; color: #ef4444; margin-top: 4px; }
.lf-check-label { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: ${t.textSecondary}; }
.lf-step-actions { display: flex; justify-content: space-between; gap: 10px; margin-top: 10px; }
.lf-btn-primary, .lf-btn-ghost { min-height: 44px; padding: 10px 18px; border-radius: 10px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; }
.lf-btn-primary { background: ${t.textPrimary}; color: ${t.pageBg}; border: 1px solid ${t.textPrimary}; }
.lf-btn-ghost { background: transparent; color: ${t.textSecondary}; border: 1px solid ${t.borderBase}; }
.lf-success-panel { padding: 16px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 10px; }
@media (max-width: 640px) { .lf-cards-grid-2, .lf-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('lfStepper');
  if (!root) return;
  let obj = 'Quero uma landing page para vender mais';
  const bar = root.querySelector('[data-bar]');
  const pct = root.querySelector('[data-pct]');
  const lbl = root.querySelector('[data-step-label]');
  const wa = root.querySelector('#ls-wa');
  const form = root.querySelector('#lfStepperForm');
  const suc = root.querySelector('[data-success]');

  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
  });

  const go = (s) => {
    root.querySelectorAll('[data-pane]').forEach((p) => p.hidden = p.getAttribute('data-pane') !== String(s));
    const p = s === 1 ? '33%' : s === 2 ? '67%' : '100%';
    if (bar) bar.style.width = p;
    if (pct) pct.textContent = p;
    if (lbl) lbl.textContent = 'ETAPA 0' + s + ' DE 03';
  };

  root.querySelectorAll('[data-obj]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-obj]').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    obj = b.getAttribute('data-obj') || obj;
  }));

  root.querySelector('[data-next="2"]')?.addEventListener('click', () => {
    const seg = root.querySelector('#ls-seg');
    if (!seg.value) { root.querySelector('[data-err="1"]').textContent = 'Selecione um segmento.'; seg.focus(); return; }
    root.querySelector('[data-err="1"]').textContent = ''; go(2);
  });

  root.querySelector('[data-next="3"]')?.addEventListener('click', () => {
    const nome = root.querySelector('#ls-nome');
    const digits = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { root.querySelector('[data-err="2"]').textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (digits.length !== 10 && digits.length !== 11) { root.querySelector('[data-err="2"]').textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    root.querySelector('[data-err="2"]').textContent = ''; go(3);
  });

  root.querySelectorAll('[data-prev]').forEach((b) => b.addEventListener('click', () => go(Number(b.getAttribute('data-prev')))));

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const lgpd = root.querySelector('#ls-lgpd');
    if (!lgpd.checked) { root.querySelector('[data-err="3"]').textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    const text = ['Olá! Quero um site profissional para minha empresa e gostaria de solicitar uma proposta.', 'Nome: ' + root.querySelector('#ls-nome').value.trim(), 'WhatsApp: ' + wa.value, 'Segmento: ' + root.querySelector('#ls-seg').value, 'Objetivo: ' + obj, 'Mensagem: ' + (root.querySelector('#ls-msg').value.trim() || '-')].join('\\n');
    const url = 'https://wa.me/556174012179?text=' + encodeURIComponent(text);
    root.querySelector('[data-reopen]').href = url;
    window.open(url, '_blank', 'noopener,noreferrer');
    form.hidden = true; suc.hidden = false;
  });

  root.querySelector('[data-reset]')?.addEventListener('click', () => { form.reset(); form.hidden = false; suc.hidden = true; go(1); });
})();
</script>`;

    case 'lead-split-live-preview':
      return `<!-- Captura Split com Prévia Viva da Mensagem -->
<section class="lf-split-shell" id="lfSplitLive">
  <form class="lf-form" id="lfSplitForm" novalidate>
    <h3 class="lf-title">Peça sua proposta</h3>
    <div><label class="lf-label" for="lsp-nome">Nome *</label><input id="lsp-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
    <div><label class="lf-label" for="lsp-wa">WhatsApp *</label><input id="lsp-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
    <div><label class="lf-label" for="lsp-seg">Segmento *</label><select id="lsp-seg" class="lf-control"><option value="">Selecionar</option><option>Estética / Saúde</option><option>Consultoria / B2B</option><option>Comércio / Loja</option><option>Serviços</option></select></div>
    <div><label class="lf-label" for="lsp-obj">Objetivo *</label><select id="lsp-obj" class="lf-control"><option value="">Selecionar</option><option>Quero um site novo</option><option>Quero uma landing page para vender mais</option><option>Quero refazer meu site atual</option></select></div>
    <label class="lf-check-label"><input id="lsp-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp.</span></label>
    <span class="lf-error" data-err></span>
    <button type="submit" class="lf-btn-primary">Enviar e receber proposta</button>
  </form>
  <aside class="lf-split-preview-col">
    <div class="lf-mono-head"><span>PREVIEW PAYLOAD · WA.ME</span><span data-digits>0/11 DÍGITOS</span></div>
    <pre class="lf-terminal-code" data-live></pre>
  </aside>
</section>

<style>
.lf-split-shell { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; }
.lf-form { display: flex; flex-direction: column; gap: 10px; }
.lf-title { margin: 0 0 4px; font-size: 20px; font-weight: 700; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.lf-control { width: 100%; min-height: 42px; padding: 9px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
.lf-btn-primary { min-height: 44px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-weight: 600; cursor: pointer; }
.lf-split-preview-col { padding: 16px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; display: flex; flex-direction: column; gap: 10px; }
.lf-mono-head { display: flex; justify-content: space-between; font-family: ui-monospace, monospace; font-size: 10.5px; color: ${t.textSecondary}; }
.lf-terminal-code { margin: 0; flex: 1; padding: 12px; border-radius: 8px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; font-family: ui-monospace, monospace; font-size: 11.5px; line-height: 1.55; color: ${t.textSecondary}; white-space: pre-wrap; }
@media (max-width: 640px) { .lf-split-shell { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const form = document.getElementById('lfSplitForm');
  const live = document.querySelector('#lfSplitLive [data-live]');
  const digEl = document.querySelector('#lfSplitLive [data-digits]');
  const errEl = document.querySelector('#lfSplitLive [data-err]');
  if (!form || !live) return;

  const update = () => {
    const waEl = form.querySelector('#lsp-wa');
    const d = waEl.value.replace(/\\D/g, '').slice(0, 11);
    waEl.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
    if (digEl) digEl.textContent = d.length + '/11 DÍGITOS';
    live.textContent = [
      'Olá! Quero um site profissional para minha empresa e gostaria de solicitar uma proposta.',
      'Nome: ' + (form.querySelector('#lsp-nome').value || '[Seu nome]'),
      'WhatsApp: ' + (waEl.value || '[(61) 99999-9999]'),
      'Segmento: ' + (form.querySelector('#lsp-seg').value || '[Segmento]'),
      'Objetivo: ' + (form.querySelector('#lsp-obj').value || '[Objetivo]'),
      'Mensagem: -'
    ].join('\\n');
  };

  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = form.querySelector('#lsp-nome');
    const wa = form.querySelector('#lsp-wa');
    const seg = form.querySelector('#lsp-seg');
    const obj = form.querySelector('#lsp-obj');
    const lgpd = form.querySelector('#lsp-lgpd');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { errEl.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { errEl.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!seg.value || !obj.value || !lgpd.checked) { errEl.textContent = 'Preencha segmento, objetivo e LGPD.'; return; }
    errEl.textContent = '';
    window.open('https://wa.me/556174012179?text=' + encodeURIComponent(live.textContent), '_blank', 'noopener,noreferrer');
  });
  update();
})();
</script>`;

    case 'lead-diagnostico-rapido':
      return `<!-- Mini-Form de Diagnóstico Rápido (Pílulas + 2 Campos) -->
<section class="lf-card" id="lfQuickDiag">
  <span class="lf-kicker">DIAGNÓSTICO RÁPIDO · PÓS-HERO</span>
  <h3 class="lf-title">Qual projeto você quer tirar do papel?</h3>
  <form class="lf-form" novalidate>
    <div class="lf-pills-wrap">
      <button type="button" class="lf-pill-btn is-active" data-pill>Quero uma landing page para vender mais</button>
      <button type="button" class="lf-pill-btn" data-pill>Quero um site novo</button>
      <button type="button" class="lf-pill-btn" data-pill>Quero refazer meu site atual</button>
      <button type="button" class="lf-pill-btn" data-pill>Quero só o Link na Bio</button>
    </div>
    <div class="lf-grid-2">
      <div><label class="lf-label" for="lqd-nome">Nome *</label><input id="lqd-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
      <div><label class="lf-label" for="lqd-wa">WhatsApp *</label><input id="lqd-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
    </div>
    <label class="lf-check-label"><input id="lqd-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span></label>
    <span class="lf-error" data-err></span>
    <button type="submit" class="lf-btn-primary">Receber diagnóstico no WhatsApp</button>
  </form>
</section>

<style>
.lf-card { padding: 22px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 12px; }
.lf-kicker { font-size: 11px; font-weight: 700; letter-spacing: .08em; color: ${t.textSecondary}; }
.lf-title { margin: 0; font-size: 19px; font-weight: 700; }
.lf-form { display: flex; flex-direction: column; gap: 12px; }
.lf-pills-wrap { display: flex; flex-wrap: wrap; gap: 7px; }
.lf-pill-btn { padding: 8px 12px; border-radius: 8px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 12px; cursor: pointer; }
.lf-pill-btn.is-active { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; }
.lf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
.lf-btn-primary { min-height: 44px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-weight: 600; cursor: pointer; }
@media (max-width: 640px) { .lf-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('lfQuickDiag');
  if (!root) return;
  let obj = 'Quero uma landing page para vender mais';
  const wa = root.querySelector('#lqd-wa');
  const err = root.querySelector('[data-err]');
  root.querySelectorAll('[data-pill]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-pill]').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    obj = b.textContent || obj;
  }));
  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
  });
  root.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = root.querySelector('#lqd-nome');
    const lgpd = root.querySelector('#lqd-lgpd');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { err.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { err.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!lgpd.checked) { err.textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    err.textContent = '';
    const msg = 'Olá! Quero um site profissional.\\nNome: ' + nome.value.trim() + '\\nWhatsApp: ' + wa.value + '\\nObjetivo: ' + obj;
    window.open('https://wa.me/556174012179?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  });
})();
</script>`;

    case 'lead-memoria-local':
      return `<!-- Formulário com Memória Inteligente (localStorage · Zero Backend) -->
<section class="lf-card" id="lfMemory">
  <span class="lf-kicker">MEMÓRIA INTELIGENTE · LOCALSTORAGE</span>
  <h3 class="lf-title">Peça sua proposta sem redigitar</h3>
  <div class="lf-memory-banner" data-banner hidden>
    <span>Bem-vindo de volta: dados restaurados deste navegador.</span>
    <button type="button" class="lf-clear-btn" data-clear>Limpar dados salvos</button>
  </div>
  <form class="lf-form" novalidate>
    <div class="lf-grid-2">
      <div><label class="lf-label" for="lm-nome">Nome *</label><input id="lm-nome" name="nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
      <div><label class="lf-label" for="lm-wa">WhatsApp *</label><input id="lm-wa" name="whatsapp" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
    </div>
    <label class="lf-check-label"><input id="lm-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span></label>
    <span class="lf-error" data-err></span>
    <button type="submit" class="lf-btn-primary">Enviar e receber proposta no WhatsApp</button>
  </form>
</section>

<style>
.lf-card { padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 12px; }
.lf-kicker { font-size: 11px; font-weight: 700; letter-spacing: .08em; color: ${t.textSecondary}; }
.lf-title { margin: 0; font-size: 20px; font-weight: 700; }
.lf-memory-banner { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; font-size: 12px; color: ${t.textSecondary}; flex-wrap: wrap; }
.lf-clear-btn { border: none; background: transparent; color: ${t.textPrimary}; font: inherit; font-weight: 600; text-decoration: underline; cursor: pointer; }
.lf-form { display: flex; flex-direction: column; gap: 12px; }
.lf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
.lf-btn-primary { min-height: 44px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-weight: 600; cursor: pointer; }
@media (max-width: 640px) { .lf-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  // Persistência local exclusiva no navegador do visitante (zero envio a servidor)
  const KEY = 'lead_memory_v1';
  const root = document.getElementById('lfMemory');
  if (!root) return;
  const form = root.querySelector('form');
  const banner = root.querySelector('[data-banner]');
  const err = root.querySelector('[data-err]');
  const nome = root.querySelector('#lm-nome');
  const wa = root.querySelector('#lm-wa');

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved.nome || saved.whatsapp) {
      if (saved.nome) nome.value = saved.nome;
      if (saved.whatsapp) wa.value = saved.whatsapp;
      if (banner) banner.hidden = false;
    }
  } catch {}

  const persist = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ nome: nome.value, whatsapp: wa.value })); } catch {}
  };

  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
    persist();
  });
  nome?.addEventListener('input', persist);

  root.querySelector('[data-clear]')?.addEventListener('click', () => {
    try { localStorage.removeItem(KEY); } catch {}
    form.reset();
    if (banner) banner.hidden = true;
    nome.focus();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const lgpd = root.querySelector('#lm-lgpd');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { err.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { err.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!lgpd.checked) { err.textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    err.textContent = '';
    const msg = 'Olá! Gostaria de solicitar uma proposta.\\nNome: ' + nome.value.trim() + '\\nWhatsApp: ' + wa.value;
    window.open('https://wa.me/556174012179?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  });
})();
</script>`;

    case 'lead-gaveta-deslizante':
      return `<!-- Gaveta Deslizante de Proposta (Slide-Over Desktop / Bottom Sheet Mobile) -->
<button type="button" class="lf-trigger-btn" data-open-lead-drawer>Prefiro preencher o formulário →</button>

<div class="lf-drawer-overlay" id="lfDrawer" hidden>
  <div class="lf-drawer-backdrop" data-close></div>
  <div class="lf-drawer-panel" role="dialog" aria-modal="true">
    <div class="lf-drawer-head">
      <div><span class="lf-kicker">PROPOSTA SOB MEDIDA</span><h3 class="lf-title">Peça sua proposta</h3></div>
      <button type="button" class="lf-drawer-close" data-close>×</button>
    </div>
    <form class="lf-form" novalidate>
      <div><label class="lf-label" for="ld-nome">Nome *</label><input id="ld-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
      <div><label class="lf-label" for="ld-wa">WhatsApp *</label><input id="ld-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
      <div><label class="lf-label" for="ld-obj">Objetivo *</label><select id="ld-obj" class="lf-control"><option value="">Selecione</option><option>Quero um site novo</option><option>Quero uma landing page para vender mais</option><option>Quero refazer meu site atual</option></select></div>
      <label class="lf-check-label"><input id="ld-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp.</span></label>
      <span class="lf-error" data-err></span>
      <button type="submit" class="lf-btn-primary">Enviar e receber proposta</button>
    </form>
  </div>
</div>

<style>
.lf-trigger-btn { padding: 12px 18px; border-radius: 10px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.lf-drawer-overlay { position: fixed; inset: 0; z-index: 999; display: flex; justify-content: flex-end; align-items: stretch; }
.lf-drawer-overlay[hidden] { display: none; }
.lf-drawer-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.72); }
.lf-drawer-panel { position: relative; z-index: 1; width: 100%; max-width: 440px; padding: 24px; background: ${t.compBg}; border-left: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; display: flex; flex-direction: column; gap: 14px; overflow-y: auto; }
.lf-drawer-head { display: flex; justify-content: space-between; align-items: flex-start; }
.lf-drawer-close { width: 34px; height: 34px; border-radius: 8px; border: 1px solid ${t.borderBase}; background: ${t.surface2}; color: ${t.textPrimary}; font-size: 18px; cursor: pointer; }
.lf-kicker { font-size: 11px; font-weight: 700; color: ${t.textSecondary}; letter-spacing: .08em; }
.lf-title { margin: 4px 0 0; font-size: 20px; font-weight: 700; }
.lf-form { display: flex; flex-direction: column; gap: 12px; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
.lf-btn-primary { min-height: 44px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-weight: 600; cursor: pointer; }
@media (max-width: 640px) { .lf-drawer-overlay { align-items: flex-end; } .lf-drawer-panel { max-width: 100%; border-left: none; border-top: 1px solid ${t.borderStrong}; border-radius: 16px 16px 0 0; } }
</style>

<script>
(() => {
  const drawer = document.getElementById('lfDrawer');
  if (!drawer) return;
  const nome = drawer.querySelector('#ld-nome');
  const wa = drawer.querySelector('#ld-wa');
  const err = drawer.querySelector('[data-err]');

  document.querySelectorAll('[data-open-lead-drawer]').forEach((btn) => btn.addEventListener('click', () => {
    drawer.hidden = false;
    setTimeout(() => nome?.focus(), 60);
  }));
  drawer.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', () => { drawer.hidden = true; }));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) drawer.hidden = true; });

  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
  });

  drawer.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const obj = drawer.querySelector('#ld-obj');
    const lgpd = drawer.querySelector('#ld-lgpd');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { err.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { err.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!obj.value) { err.textContent = 'Escolha o objetivo.'; obj.focus(); return; }
    if (!lgpd.checked) { err.textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    err.textContent = '';
    const msg = 'Olá! Quero solicitar uma proposta.\\nNome: ' + nome.value.trim() + '\\nWhatsApp: ' + wa.value + '\\nObjetivo: ' + obj.value;
    window.open('https://wa.me/556174012179?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  });
})();
</script>`;

    case 'lead-escopo-proposta':
      return `<!-- Formulário de Escopo + Proposta -->
<section class="lf-card" id="lfScope">
  <span class="lf-kicker">ESCOPO TÁTIL + PROPOSTA</span>
  <h3 class="lf-title">Configure o escopo da sua proposta</h3>
  <form class="lf-form" novalidate>
    <div class="lf-scope-block">
      <span class="lf-label">Número de páginas</span>
      <div class="lf-pills-wrap" data-group="paginas">
        <button type="button" class="lf-pill-btn" data-val="Página Única">Página Única</button>
        <button type="button" class="lf-pill-btn is-active" data-val="3 a 5 Páginas">3 a 5 Páginas</button>
        <button type="button" class="lf-pill-btn" data-val="Portal Sob Medida">Portal Sob Medida</button>
      </div>
    </div>
    <div class="lf-scope-block">
      <span class="lf-label">Prazo desejado</span>
      <div class="lf-pills-wrap" data-group="urgencia">
        <button type="button" class="lf-pill-btn" data-val="Imediata (48h)">Imediata (48h)</button>
        <button type="button" class="lf-pill-btn is-active" data-val="7 a 15 dias">7 a 15 dias</button>
        <button type="button" class="lf-pill-btn" data-val="Flexível">Flexível</button>
      </div>
    </div>
    <div class="lf-grid-2">
      <div><label class="lf-label" for="lsc-nome">Nome *</label><input id="lsc-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
      <div><label class="lf-label" for="lsc-wa">WhatsApp *</label><input id="lsc-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
    </div>
    <label class="lf-check-label"><input id="lsc-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp.</span></label>
    <span class="lf-error" data-err></span>
    <button type="submit" class="lf-btn-primary">Enviar escopo e receber proposta</button>
  </form>
</section>

<style>
.lf-card { padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.lf-kicker { font-size: 11px; font-weight: 700; color: ${t.textSecondary}; letter-spacing: .08em; }
.lf-title { margin: 0; font-size: 20px; font-weight: 700; }
.lf-form { display: flex; flex-direction: column; gap: 12px; }
.lf-pills-wrap { display: flex; flex-wrap: wrap; gap: 7px; }
.lf-pill-btn { padding: 8px 12px; border-radius: 8px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 12px; cursor: pointer; }
.lf-pill-btn.is-active { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; }
.lf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 5px; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
.lf-btn-primary { min-height: 44px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-weight: 600; cursor: pointer; }
@media (max-width: 640px) { .lf-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('lfScope');
  if (!root) return;
  const state = { paginas: '3 a 5 Páginas', urgencia: '7 a 15 dias' };
  root.querySelectorAll('[data-group]').forEach((grp) => {
    const key = grp.getAttribute('data-group');
    grp.querySelectorAll('[data-val]').forEach((b) => b.addEventListener('click', () => {
      grp.querySelectorAll('[data-val]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      state[key] = b.getAttribute('data-val');
    }));
  });
  const wa = root.querySelector('#lsc-wa');
  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
  });
  root.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = root.querySelector('#lsc-nome');
    const lgpd = root.querySelector('#lsc-lgpd');
    const err = root.querySelector('[data-err]');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { err.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { err.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!lgpd.checked) { err.textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    err.textContent = '';
    const msg = 'Olá! Quero um site sob medida.\\nNome: ' + nome.value.trim() + '\\nWhatsApp: ' + wa.value + '\\nEstrutura: ' + state.paginas + '\\nUrgência: ' + state.urgencia;
    window.open('https://wa.me/556174012179?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  });
})();
</script>`;

    case 'lead-resgate-desktop':
      return `<!-- Captura de Resgate Desktop (No-WhatsApp Fallback + Copiar Mensagem) -->
<section class="lf-card" id="lfDesktopRescue">
  <span class="lf-kicker">RESGATE DESKTOP · FALLBACK NO-WHATSAPP</span>
  <h3 class="lf-title">Sem WhatsApp Web aberto no computador?</h3>
  <form class="lf-form" novalidate>
    <div class="lf-grid-2">
      <div><label class="lf-label" for="ldr-nome">Nome *</label><input id="ldr-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
      <div><label class="lf-label" for="ldr-wa">WhatsApp *</label><input id="ldr-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
    </div>
    <label class="lf-check-label"><input id="ldr-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp.</span></label>
    <span class="lf-error" data-err></span>
    <button type="submit" class="lf-btn-primary">Gerar proposta estruturada</button>
  </form>
  <div class="lf-success-panel" data-success hidden>
    <strong>Resumo pronto!</strong>
    <pre class="lf-terminal-code" data-summary></pre>
    <div class="lf-success-actions">
      <a href="https://wa.me/556174012179" target="_blank" rel="noopener noreferrer" class="lf-btn-primary" data-reopen>Abrir WhatsApp ↗</a>
      <button type="button" class="lf-btn-secondary" data-copy>Copiar mensagem</button>
      <button type="button" class="lf-btn-ghost" data-reset>Novo envio</button>
    </div>
  </div>
</section>

<style>
.lf-card { padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.lf-kicker { font-size: 11px; font-weight: 700; letter-spacing: .08em; color: ${t.textSecondary}; }
.lf-title { margin: 0; font-size: 20px; font-weight: 700; }
.lf-form { display: flex; flex-direction: column; gap: 12px; }
.lf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
.lf-success-panel { padding: 16px; border-radius: 12px; background: ${t.surface2}; border: 1px solid ${t.borderStrong}; display: flex; flex-direction: column; gap: 10px; }
.lf-terminal-code { margin: 0; padding: 12px; border-radius: 8px; background: ${t.compBg}; border: 1px solid ${t.borderBase}; font-family: ui-monospace, monospace; font-size: 11.5px; white-space: pre-wrap; color: ${t.textSecondary}; }
.lf-success-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.lf-btn-primary, .lf-btn-secondary, .lf-btn-ghost { min-height: 44px; padding: 10px 16px; border-radius: 10px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; }
.lf-btn-primary { background: ${t.textPrimary}; color: ${t.pageBg}; border: 1px solid ${t.textPrimary}; }
.lf-btn-secondary { background: ${t.compBg}; color: ${t.textPrimary}; border: 1px solid ${t.borderStrong}; }
.lf-btn-ghost { background: transparent; color: ${t.textSecondary}; border: 1px solid ${t.borderBase}; }
@media (max-width: 640px) { .lf-grid-2 { grid-template-columns: 1fr; } .lf-success-actions > * { width: 100%; } }
</style>

<script>
(() => {
  const root = document.getElementById('lfDesktopRescue');
  if (!root) return;
  const form = root.querySelector('form');
  const suc = root.querySelector('[data-success]');
  const wa = root.querySelector('#ldr-wa');
  const copyBtn = root.querySelector('[data-copy]');
  let lastMsg = '';

  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = root.querySelector('#ldr-nome');
    const lgpd = root.querySelector('#ldr-lgpd');
    const err = root.querySelector('[data-err]');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { err.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { err.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!lgpd.checked) { err.textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    err.textContent = '';
    lastMsg = 'Olá! Quero solicitar uma proposta.\\nNome: ' + nome.value.trim() + '\\nWhatsApp: ' + wa.value;
    root.querySelector('[data-summary]').textContent = lastMsg;
    root.querySelector('[data-reopen]').href = 'https://wa.me/556174012179?text=' + encodeURIComponent(lastMsg);
    form.hidden = true; suc.hidden = false;
  });

  copyBtn?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(lastMsg); copyBtn.textContent = '✓ Mensagem copiada!'; } catch {}
  });
  root.querySelector('[data-reset]')?.addEventListener('click', () => { form.reset(); form.hidden = false; suc.hidden = true; if (copyBtn) copyBtn.textContent = 'Copiar mensagem'; });
})();
</script>`;

    case 'lead-barra-horizontal':
      return `<!-- Barra Horizontal de Captura (Inline Lead Strip) -->
<section class="lf-strip-card" id="lfInlineStrip">
  <form class="lf-form" novalidate>
    <div class="lf-strip-grid">
      <div><label class="lf-label" for="lst-nome">Nome *</label><input id="lst-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
      <div><label class="lf-label" for="lst-wa">WhatsApp *</label><input id="lst-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
      <div><label class="lf-label" for="lst-obj">Objetivo *</label><select id="lst-obj" class="lf-control"><option value="">Objetivo</option><option>Quero um site novo</option><option>Quero uma landing page</option><option>Quero refazer meu site</option></select></div>
      <button type="submit" class="lf-btn-primary">Solicitar →</button>
    </div>
    <span class="lf-error" data-err></span>
    <label class="lf-check-label"><input id="lst-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span></label>
  </form>
</section>

<style>
.lf-strip-card { padding: 18px 20px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; }
.lf-form { display: flex; flex-direction: column; gap: 10px; }
.lf-strip-grid { display: grid; grid-template-columns: 1fr 1fr 1.15fr auto; gap: 10px; align-items: end; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-btn-primary { min-height: 44px; padding: 10px 18px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-weight: 600; cursor: pointer; white-space: nowrap; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
@media (max-width: 640px) { .lf-strip-grid { grid-template-columns: 1fr; } .lf-btn-primary { width: 100%; } }
</style>

<script>
(() => {
  const root = document.getElementById('lfInlineStrip');
  if (!root) return;
  const wa = root.querySelector('#lst-wa');
  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
  });
  root.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = root.querySelector('#lst-nome');
    const obj = root.querySelector('#lst-obj');
    const lgpd = root.querySelector('#lst-lgpd');
    const err = root.querySelector('[data-err]');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { err.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { err.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!obj.value) { err.textContent = 'Escolha o objetivo.'; obj.focus(); return; }
    if (!lgpd.checked) { err.textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    err.textContent = '';
    const msg = 'Olá! Quero solicitar uma proposta.\\nNome: ' + nome.value.trim() + '\\nWhatsApp: ' + wa.value + '\\nObjetivo: ' + obj.value;
    window.open('https://wa.me/556174012179?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  });
})();
</script>`;

    case 'lead-briefing-turno':
      return `<!-- Formulário de Briefing com Janela de Atendimento -->
<section class="lf-card" id="lfBriefingShift">
  <span class="lf-kicker">BRIEFING + JANELA DE ATENDIMENTO</span>
  <h3 class="lf-title">Escolha o melhor horário para receber sua proposta</h3>
  <form class="lf-form" novalidate>
    <div class="lf-grid-2">
      <div>
        <span class="lf-label">Turno preferencial</span>
        <div class="lf-pills-wrap" data-group="shift">
          <button type="button" class="lf-pill-btn" data-val="Manhã (09h–12h)">Manhã · 09h–12h</button>
          <button type="button" class="lf-pill-btn is-active" data-val="Tarde (13h–18h)">Tarde · 13h–18h</button>
          <button type="button" class="lf-pill-btn" data-val="Noite (18h–21h)">Noite · 18h–21h</button>
        </div>
      </div>
      <div>
        <span class="lf-label">Nível de urgência</span>
        <div class="lf-pills-wrap" data-group="urgency">
          <button type="button" class="lf-pill-btn is-active" data-val="Atendimento hoje">Atendimento hoje</button>
          <button type="button" class="lf-pill-btn" data-val="Esta semana">Esta semana</button>
        </div>
      </div>
    </div>
    <div class="lf-grid-2">
      <div><label class="lf-label" for="lbt-nome">Nome *</label><input id="lbt-nome" type="text" class="lf-control" placeholder="Seu nome" /></div>
      <div><label class="lf-label" for="lbt-wa">WhatsApp *</label><input id="lbt-wa" type="tel" inputmode="tel" class="lf-control" placeholder="(61) 99999-9999" /></div>
    </div>
    <label class="lf-check-label"><input id="lbt-lgpd" type="checkbox" /> <span>Autorizo o contato pelo WhatsApp.</span></label>
    <span class="lf-error" data-err></span>
    <button type="submit" class="lf-btn-primary">Enviar briefing e janela para o WhatsApp</button>
  </form>
</section>

<style>
.lf-card { padding: 24px; border-radius: ${radius}; background: ${t.compBg}; border: 1px solid ${t.borderStrong}; color: ${t.textPrimary}; font-family: inherit; display: flex; flex-direction: column; gap: 14px; }
.lf-kicker { font-size: 11px; font-weight: 700; letter-spacing: .08em; color: ${t.textSecondary}; }
.lf-title { margin: 0; font-size: 20px; font-weight: 700; }
.lf-form { display: flex; flex-direction: column; gap: 12px; }
.lf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.lf-pills-wrap { display: flex; flex-wrap: wrap; gap: 7px; }
.lf-pill-btn { padding: 8px 11px; border-radius: 8px; background: ${t.surface2}; border: 1px solid ${t.borderBase}; color: ${t.textSecondary}; font: inherit; font-size: 12px; cursor: pointer; }
.lf-pill-btn.is-active { background: ${t.textPrimary}; border-color: ${t.textPrimary}; color: ${t.pageBg}; font-weight: 600; }
.lf-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 5px; }
.lf-control { width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px; background: ${t.surface2}; border: 1.5px solid ${t.borderBase}; color: ${t.textPrimary}; font: inherit; outline: none; }
.lf-control:focus { border-color: ${t.peak}; }
.lf-check-label { display: flex; gap: 8px; font-size: 12px; color: ${t.textSecondary}; }
.lf-error { font-size: 11.5px; color: #ef4444; }
.lf-btn-primary { min-height: 44px; border-radius: 10px; background: ${t.textPrimary}; color: ${t.pageBg}; border: none; font: inherit; font-weight: 600; cursor: pointer; }
@media (max-width: 640px) { .lf-grid-2 { grid-template-columns: 1fr; } }
</style>

<script>
(() => {
  const root = document.getElementById('lfBriefingShift');
  if (!root) return;
  const state = { shift: 'Tarde (13h–18h)', urgency: 'Atendimento hoje' };
  root.querySelectorAll('[data-group]').forEach((grp) => {
    const k = grp.getAttribute('data-group');
    grp.querySelectorAll('[data-val]').forEach((b) => b.addEventListener('click', () => {
      grp.querySelectorAll('[data-val]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      state[k] = b.getAttribute('data-val');
    }));
  });
  const wa = root.querySelector('#lbt-wa');
  wa?.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length > 10 ? 7 : 6) + '-' + d.slice(d.length > 10 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d;
  });
  root.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = root.querySelector('#lbt-nome');
    const lgpd = root.querySelector('#lbt-lgpd');
    const err = root.querySelector('[data-err]');
    const d = wa.value.replace(/\\D/g, '');
    if (!nome.value.trim()) { err.textContent = 'Informe seu nome.'; nome.focus(); return; }
    if (d.length !== 10 && d.length !== 11) { err.textContent = 'WhatsApp inválido.'; wa.focus(); return; }
    if (!lgpd.checked) { err.textContent = 'Autorize o contato pelo WhatsApp.'; lgpd.focus(); return; }
    err.textContent = '';
    const msg = 'Olá! Quero solicitar uma proposta.\\nNome: ' + nome.value.trim() + '\\nWhatsApp: ' + wa.value + '\\nMelhor turno: ' + state.shift + '\\nPrioridade: ' + state.urgency;
    window.open('https://wa.me/556174012179?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  });
})();
</script>`;

    default:
      return `<!-- Componente: ${templateKey} (Tema ${theme === 'light' ? 'Claro' : 'Escuro'}) -->
<div class="kit-component" data-component="${templateKey}">
  <!-- Tokens ativos: bg=${t.compBg}, text=${t.textPrimary}, border=${t.borderBase}, radius=${radius} -->
  <style>
    @property --angulo-reflexo { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
    :root {
      --page-bg: ${t.pageBg};
      --comp-bg: ${t.compBg};
      --text-primary: ${t.textPrimary};
      --text-secondary: ${t.textSecondary};
      --border-subtle: ${t.borderBase};
      --border-strong: ${t.borderStrong};
      --glint-peak: ${t.peak};
      --glint-duration: ${speed};
    }
    @keyframes girar-reflexo { to { --angulo-reflexo: 360deg; } }
  </style>
</div>`;
  }
}

function extractBalancedAtRules(
  css: string,
  directive: '@property' | '@keyframes' | ':root',
  store: Map<string, string>
): string {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const idx = css.indexOf(directive, i);
    if (idx === -1) {
      out += css.slice(i);
      break;
    }
    // Ensure :root isn't matching inside a longer identifier
    if (directive === ':root' && idx > 0 && /[a-zA-Z0-9_-]/.test(css[idx - 1])) {
      out += css.slice(i, idx + directive.length);
      i = idx + directive.length;
      continue;
    }
    out += css.slice(i, idx);
    const braceStart = css.indexOf('{', idx);
    if (braceStart === -1) {
      out += css.slice(idx);
      break;
    }
    const header = css.slice(idx, braceStart).trim();
    const key = header.replace(/\s+/g, ' ');
    let depth = 0;
    let end = braceStart;
    while (end < css.length) {
      if (css[end] === '{') depth++;
      else if (css[end] === '}') {
        depth--;
        if (depth === 0) {
          end++;
          break;
        }
      }
      end++;
    }
    const fullRule = css.slice(idx, end).trim();
    if (!store.has(key)) {
      store.set(key, fullRule);
    }
    i = end;
  }
  return out;
}

function splitSnippetParts(snippet: string): { html: string; css: string; js: string } {
  const styles: string[] = [];
  const scripts: string[] = [];

  const withoutStyles = snippet.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_m, body) => {
    styles.push(String(body).trim());
    return '';
  });

  const htmlOnly = withoutStyles.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (_m, body) => {
    const trimmed = String(body).trim();
    if (trimmed) scripts.push(trimmed);
    return '';
  });

  return {
    html: htmlOnly.trim(),
    css: styles.join('\n').trim(),
    js: scripts.join('\n').trim(),
  };
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = (hex || '#ffffff').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function hexToRgbString(hex: string): string {
  const [r, g, b] = hexToRgbTuple(hex);
  return `${r}, ${g}, ${b}`;
}

function shiftHexColor(hex: string, delta: number): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${toHex(r + delta)}${toHex(g + delta)}${toHex(b + delta)}`;
}

function customizerToComponentConfig(
  baseConfig: ComponentConfig,
  customizer?: SessionCustomizerState
): ComponentConfig {
  if (!customizer) return baseConfig;
  const radius =
    customizer.radiusMode === 'pill' ? '999px' : `${customizer.radiusPx}px`;
  const intensity =
    customizer.glintIntensity >= 0.9
      ? 'strong'
      : customizer.glintIntensity <= 0.42
      ? 'subtle'
      : 'medium';
  return {
    ...baseConfig,
    radius,
    intensity,
    speed: `${customizer.glintSpeed}s`,
  };
}

function applyCustomizerToParts(
  html: string,
  css: string,
  js: string,
  theme: ThemeMode,
  customizer?: SessionCustomizerState
): { html: string; css: string; js: string } {
  if (!customizer) return { html, css, js };

  const isLight = theme === 'light';
  const defCompBg = isLight ? '#ffffff' : '#141417';
  const defPageBg = isLight ? '#f4f4f6' : '#09090b';
  const defTextPrimary = isLight ? '#18181b' : '#f4f4f5';
  const defTextSecondary = isLight ? '#52525b' : '#a1a1aa';
  const defGlint = isLight ? '#18181b' : '#ffffff';

  const glintRgb = hexToRgbString(customizer.glintColor);
  const [gr, gg, gb] = hexToRgbTuple(customizer.glintColor);
  const onAccent = (0.299 * gr + 0.587 * gg + 0.114 * gb) / 255 > 0.62 ? '#09090b' : '#ffffff';
  const peakAlpha = customizer.glintIntensity.toFixed(2);
  const secAlpha = Math.max(0.08, customizer.glintIntensity * 0.26).toFixed(2);
  const peakRgba = `rgba(${glintRgb}, ${peakAlpha})`;
  const secRgba = `rgba(${glintRgb}, ${secAlpha})`;
  const softRgba = `rgba(${glintRgb}, 0.13)`;
  const midRgba = `rgba(${glintRgb}, 0.36)`;
  const borderBaseRgba = `rgba(${glintRgb}, 0.11)`;

  let nextCss = css;

  // Replace surface/background/text hexes when user altered palette
  if (customizer.compBg.toLowerCase() !== defCompBg.toLowerCase()) {
    nextCss = nextCss.replace(new RegExp(defCompBg, 'gi'), customizer.compBg);
    if (!isLight) {
      nextCss = nextCss.replace(/#16161b/gi, shiftHexColor(customizer.compBg, 6));
      nextCss = nextCss.replace(/#1b1b20/gi, shiftHexColor(customizer.compBg, 9));
    } else {
      nextCss = nextCss.replace(/#fafafa/gi, shiftHexColor(customizer.compBg, -5));
      nextCss = nextCss.replace(/#f8f8fa/gi, shiftHexColor(customizer.compBg, -6));
    }
  }
  if (customizer.pageBg.toLowerCase() !== defPageBg.toLowerCase()) {
    nextCss = nextCss.replace(new RegExp(defPageBg, 'gi'), customizer.pageBg);
  }
  if (customizer.textPrimary.toLowerCase() !== defTextPrimary.toLowerCase()) {
    nextCss = nextCss.replace(new RegExp(defTextPrimary, 'gi'), customizer.textPrimary);
  }
  if (customizer.textSecondary.toLowerCase() !== defTextSecondary.toLowerCase()) {
    nextCss = nextCss.replace(new RegExp(defTextSecondary, 'gi'), customizer.textSecondary);
  }

  // Replace border thickness if changed
  if (Math.abs(customizer.borderThickness - 1.5) > 0.01) {
    const px = `${customizer.borderThickness}px`;
    nextCss = nextCss
      .replace(/inset:\s*-1\.5px/g, `inset: -${px}`)
      .replace(/padding:\s*1\.5px/g, `padding: ${px}`);
  }

  // Standardize all secondary emerald/green/amber/rainbow accents to selected glintColor
  nextCss = nextCss
    .replace(/rgba\(\s*(?:37\s*,\s*211\s*,\s*102|34\s*,\s*197\s*,\s*94|22\s*,\s*163\s*,\s*74|16\s*,\s*185\s*,\s*129|245\s*,\s*158\s*,\s*11)\s*,\s*([^)]+)\s*\)/gi, `rgba(${glintRgb}, $1)`)
    .replace(/#(?:25D366|2ce06e|1fb858|22c55e|16a34a|15803d|10b981|f59e0b)/gi, customizer.glintColor)
    .replace(/rgba\(\s*(?:125\s*,\s*211\s*,\s*252|196\s*,\s*181\s*,\s*253|253\s*,\s*224\s*,\s*171|165\s*,\s*243\s*,\s*252)\s*,/gi, `rgba(${glintRgb},`)
    .replace(/(var\(--border-base\))/g, borderBaseRgba);

  // Replace glint highlight color / intensity when customized
  if (
    customizer.glintColor.toLowerCase() !== defGlint.toLowerCase() ||
    Math.abs(customizer.glintIntensity - 0.85) > 0.02
  ) {
    nextCss = nextCss
      .replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(0\.45|0\.52|0\.72|0\.82|0\.85|0\.9|0\.95|1)\s*\)/g, peakRgba)
      .replace(/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*(0\.30|0\.55|0\.88)\s*\)/g, peakRgba)
      .replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(0\.22|0\.28|0\.4)\s*\)/g, secRgba)
      .replace(/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*(0\.16|0\.28)\s*\)/g, secRgba)
      .replace(/rgba\(\s*(?:255\s*,\s*255\s*,\s*255|24\s*,\s*24\s*,\s*27)\s*,\s*(?:calc\([^;)]*(?:\([^;)]*\)[^;)]*)+\)|var\(--(?:db-peak|faq-[^,)]+|bonus-peak)[^)]*\))\s*\)/g, peakRgba)
      .replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.08\s*\)/g, borderBaseRgba)
      .replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(0\.13|0\.16)\s*\)/g, softRgba)
      .replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(0\.34|0\.45)\s*\)/g, midRgba);
  }

  // Ensure contrast inside filled badges/buttons when using custom glintColor
  nextCss = nextCss
    .replace(/(\.ft-nl-check\s*\{[^}]*?color:\s*)#09090b/g, `$1${onAccent}`)
    .replace(/(\.(?:btn-magnetic|wa-specular-pill|wa-liquid-icon-badge|wa-fab-trigger|wa-action-btn|wa-chatbar-send|wa-vip-cta|wa-split-main|wa-sticky-cta|wa-dual-primary|wa-magnetic-offer-btn|wa-glass-beam-btn|scta-morph-btn\.is-cta|scta-thumb-full)\s*\{[^}]*?color:\s*)(?:#07140d|#ffffff)/g, `$1${onAccent}`);

  // Replace custom radius mode on cards/containers when user picks explicit radius
  if (customizer.radiusMode === 'custom') {
    const r = `${customizer.radiusPx}px`;
    nextCss = nextCss
      .replace(/border-radius:\s*(999px|18px|16px|14px|12px)/g, `border-radius: ${r}`)
      .replace(/--btn-radius:\s*[^;]+;/g, `--btn-radius: ${r};`)
      .replace(/--card-r:\s*[^;]+;/g, `--card-r: ${r};`);
  }

  // Replace explicit animation durations with custom speed
  nextCss = nextCss
    .replace(/3\.6s linear infinite/g, `${customizer.glintSpeed}s linear infinite`)
    .replace(/4\.2s linear infinite/g, `${customizer.glintSpeed}s linear infinite`);

  // Content & inline SVG accent overrides (HTML & JS)
  let nextHtml = html
    .replace(/#(?:25D366|2ce06e|1fb858|22c55e|16a34a|10b981|f59e0b)/gi, customizer.glintColor)
    .replace(/rgba\(\s*(?:37\s*,\s*211\s*,\s*102|34\s*,\s*197\s*,\s*94|16\s*,\s*185\s*,\s*129)\s*,\s*([^)]+)\s*\)/gi, `rgba(${glintRgb}, $1)`);
  let nextJs = js;

  const cleanPhone = customizer.waPhone.replace(/\D/g, '');
  if (cleanPhone) {
    nextHtml = nextHtml.replace(/wa\.me\/\d+/g, `wa.me/${cleanPhone}`);
    nextJs = nextJs.replace(/wa\.me\/\d+/g, `wa.me/${cleanPhone}`);
  }

  if (customizer.waMessage.trim()) {
    const encoded = encodeURIComponent(customizer.waMessage.trim());
    nextHtml = nextHtml.replace(
      /(wa\.me\/\d+\?text=)[^"'\s&)]+/g,
      `$1${encoded}`
    );
    nextJs = nextJs.replace(/(wa\.me\/\d+\?text=)[^"'\s&)]+/g, `$1${encoded}`);
  }

  if (customizer.voucherCode.trim()) {
    const safeCode = escapeHtmlText(customizer.voucherCode.trim().toUpperCase());
    nextHtml = nextHtml.replace(/\b(STUDIO30|VIP30|PRO20|CUPOM20|WELCOME15|OURO30|VIP25|SORTE15|PREMIO40|KITPRO)\b/g, safeCode);
    nextJs = nextJs.replace(/\b(STUDIO30|VIP30|PRO20|CUPOM20|WELCOME15|OURO30|VIP25|SORTE15|PREMIO40|KITPRO)\b/g, safeCode);
  }

  if (customizer.headlineTitle.trim()) {
    const safeTitle = escapeHtmlText(customizer.headlineTitle.trim());
    nextHtml = nextHtml.replace(
      /(<(?:h1|h2)[^>]*>)([\s\S]*?)(<\/(?:h1|h2)>)/i,
      `$1${safeTitle}$3`
    );
  }

  if (customizer.ctaLabel.trim()) {
    const safeCta = escapeHtmlText(customizer.ctaLabel.trim());
    nextHtml = nextHtml.replace(
      /(<(?:button|a)[^>]*class="[^"]*(?:btn-reflexo|btn-magnetic|btn-liquid|btn-apple-liquid|btn-dual-beam|wa-specular-pill|ft-cta-btn|nav-cta|hl-cta|hero2-cta-primary)[^"]*"[^>]*>(?:\s*<svg[\s\S]*?<\/svg>)?\s*<span>)([\s\S]*?)(<\/span>)/gi,
      `$1${safeCta}$3`
    );
    nextHtml = nextHtml.replace(
      /(<(?:button|a)[^>]*class="[^"]*(?:ft-cta-btn|nav-cta|hl-cta|hero2-cta-primary)[^"]*"[^>]*>)([^<]+)(<\/(?:button|a)>)/gi,
      `$1${safeCta}$3`
    );
  }

  if (customizer.ctaHref.trim()) {
    const safeHref = escapeHtmlText(customizer.ctaHref.trim());
    nextHtml = nextHtml.replace(
      /(href=")(#[^"]*)(")/gi,
      `$1${safeHref}$3`
    );
  }

  return { html: nextHtml, css: nextCss, js: nextJs };
}

export function generateCustomizedSnippet(
  templateKey: string,
  theme: ThemeMode,
  config: ComponentConfig = {},
  customizer?: SessionCustomizerState
): string {
  const effectiveConfig = customizerToComponentConfig(config, customizer);
  const raw = generateComponentSnippet(templateKey, theme, effectiveConfig);
  if (!customizer) return raw;

  const { html, css, js } = splitSnippetParts(raw);
  const patched = applyCustomizerToParts(html, css, js, theme, customizer);
  const glintRgb = hexToRgbString(customizer.glintColor);
  const peakRgba = `rgba(${glintRgb}, ${customizer.glintIntensity.toFixed(2)})`;
  const secRgba = `rgba(${glintRgb}, ${Math.max(0.08, customizer.glintIntensity * 0.26).toFixed(2)})`;
  const radiusVal =
    customizer.radiusMode === 'pill' ? '999px' : `${customizer.radiusPx}px`;

  const tokenBlock = `:root {
  --page-bg: ${customizer.pageBg};
  --comp-bg: ${customizer.compBg};
  --comp-bg-hover: ${shiftHexColor(customizer.compBg, theme === 'light' ? -5 : 8)};
  --text-primary: ${customizer.textPrimary};
  --text-secondary: ${customizer.textSecondary};
  --border-base: rgba(${glintRgb}, 0.11);
  --border-subtle: rgba(${glintRgb}, 0.11);
  --border-strong: rgba(${glintRgb}, 0.26);
  --btn-radius: ${radiusVal};
  --glint-peak: ${peakRgba};
  --glint-secondary: ${secRgba};
  --glint-duration: ${customizer.glintSpeed}s;
  --border-thickness: ${customizer.borderThickness}px;
}`;

  const parts: string[] = [];
  if (patched.html) parts.push(patched.html);
  const combinedCss = [tokenBlock, patched.css].filter(Boolean).join('\n\n');
  parts.push(`<style>\n${combinedCss}\n</style>`);
  if (patched.js) parts.push(`<script>\n${patched.js}\n</script>`);
  return parts.join('\n\n');
}

export interface ExportCodeTab {
  id: string;
  label: string;
  templateKey?: string;
  isBundle: boolean;
  code: string;
}

export function generateProjectBundle(
  session: ProjectSession,
  catalogMap: Map<string, ComponentItem>,
  customizerOverride?: SessionCustomizerState
): string {
  const customizer = customizerOverride ?? session.customizer;
  const studioCfg = session.studioConfig ?? {};
  const intensity = studioCfg.intensity ?? 'medium';
  const t = getTokens(session.theme, intensity);

  const activeItems = session.items.filter((item) => item.enabled !== false);

  const pageBg = customizer?.pageBg ?? t.pageBg;
  const compBg = customizer?.compBg ?? t.compBg;
  const compBgHover = customizer
    ? shiftHexColor(customizer.compBg, session.theme === 'light' ? -5 : 8)
    : t.compBgHover;
  const surface2 = customizer
    ? shiftHexColor(customizer.compBg, session.theme === 'light' ? -4 : 6)
    : t.surface2;
  const textPrimary = customizer?.textPrimary ?? t.textPrimary;
  const textSecondary = customizer?.textSecondary ?? t.textSecondary;
  const radius = customizer
    ? customizer.radiusMode === 'pill'
      ? '999px'
      : `${customizer.radiusPx}px`
    : studioCfg.radius ?? '999px';
  const speed = customizer ? `${customizer.glintSpeed}s` : studioCfg.speed ?? '3.6s';
  const borderThickness = customizer ? `${customizer.borderThickness}px` : '1.5px';
  const glintRgb = customizer
    ? hexToRgbString(customizer.glintColor)
    : session.theme === 'light'
    ? '0, 0, 0'
    : '255, 255, 255';
  const glintPeak = customizer
    ? `rgba(${glintRgb}, ${customizer.glintIntensity.toFixed(2)})`
    : t.peak;
  const glintSecondary = customizer
    ? `rgba(${glintRgb}, ${Math.max(0.08, customizer.glintIntensity * 0.26).toFixed(2)})`
    : t.secondary;
  const sectionGap = customizer?.compactMode ? '18px' : '28px';

  const propertyRules = new Map<string, string>();
  const keyframeRules = new Map<string, string>();
  const rootRules = new Map<string, string>();
  const componentCssBlocks: string[] = [];
  const componentHtmlBlocks: string[] = [];
  const componentJsBlocks: string[] = [];
  const seenJsSet = new Set<string>();

  activeItems.forEach((saved, index) => {
    const meta = catalogMap.get(saved.templateKey);
    const title = meta?.title ?? saved.templateKey;
    const effectiveConfig = customizerToComponentConfig(saved.config, customizer);
    const rawSnippet = generateComponentSnippet(
      saved.templateKey,
      session.theme,
      effectiveConfig
    );
    const { html, css, js } = splitSnippetParts(rawSnippet);
    const patched = applyCustomizerToParts(html, css, js, session.theme, customizer);

    if (patched.css) {
      let cleanedCss = extractBalancedAtRules(patched.css, '@property', propertyRules);
      cleanedCss = extractBalancedAtRules(cleanedCss, '@keyframes', keyframeRules);
      cleanedCss = extractBalancedAtRules(cleanedCss, ':root', rootRules);
      cleanedCss = cleanedCss.trim();
      if (cleanedCss) {
        componentCssBlocks.push(
          `/* ${String(index + 1).padStart(2, '0')}. ${title} */\n${cleanedCss}`
        );
      }
    }

    if (patched.html) {
      componentHtmlBlocks.push(
        `    <!-- ${String(index + 1).padStart(2, '0')}. ${title} -->\n    <section class="project-block" data-component="${saved.templateKey}">\n${patched.html
          .split('\n')
          .map((line) => `      ${line}`)
          .join('\n')}\n    </section>`
      );
    }

    if (patched.js && !seenJsSet.has(patched.js)) {
      seenJsSet.add(patched.js);
      componentJsBlocks.push(
        `    /* ${String(index + 1).padStart(2, '0')}. ${title} */\n    (() => {\n${patched.js
          .split('\n')
          .map((line) => `      ${line}`)
          .join('\n')}\n    })();`
      );
    }
  });

  const safeTitle = escapeHtmlText(session.name);
  const dedupedProperties = Array.from(propertyRules.values()).join('\n');
  const dedupedKeyframes = Array.from(keyframeRules.values()).join('\n');

  return `<!DOCTYPE html>
<html lang="pt-BR"${session.theme === 'light' ? ' data-theme="light"' : ''}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} · Projeto Exportado</title>
  <style>
${dedupedProperties ? `${dedupedProperties}\n` : ''}
    :root {
      --page-bg: ${pageBg};
      --comp-bg: ${compBg};
      --comp-bg-hover: ${compBgHover};
      --surface-2: ${surface2};
      --text-primary: ${textPrimary};
      --text-secondary: ${textSecondary};
      --border-base: ${customizer ? `rgba(${glintRgb}, 0.11)` : t.borderBase};
      --border-subtle: ${customizer ? `rgba(${glintRgb}, 0.11)` : t.borderBase};
      --border-strong: ${customizer ? `rgba(${glintRgb}, 0.26)` : t.borderStrong};
      --border-thickness: ${borderThickness};
      --btn-radius: ${radius};
      --glint-rgb: ${glintRgb};
      --glint-peak: ${glintPeak};
      --glint-secondary: ${glintSecondary};
      --glint-duration: ${speed};
      --section-gap: ${sectionGap};
    }

    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background-color: var(--page-bg);
      color: var(--text-primary);
      -webkit-font-smoothing: antialiased;
    }
    .project-shell {
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
      padding: clamp(20px, 4vw, 48px) 16px;
      display: flex;
      flex-direction: column;
      gap: var(--section-gap);
    }
    .project-block {
      width: 100%;
      display: flex;
      justify-content: center;
    }

${dedupedKeyframes ? `${dedupedKeyframes}\n` : ''}
${componentCssBlocks.join('\n\n')}
  </style>
</head>
<body>
  <main class="project-shell">
${componentHtmlBlocks.length > 0 ? componentHtmlBlocks.join('\n\n') : '    <!-- Nenhum componente ativo selecionado para exportação -->'}
  </main>
${
  componentJsBlocks.length > 0
    ? `\n  <script>\n${componentJsBlocks.join('\n\n')}\n  </script>`
    : ''
}
</body>
</html>`;
}

export function generateExportTabs(
  session: ProjectSession,
  catalogMap: Map<string, ComponentItem>,
  customizerOverride?: SessionCustomizerState
): ExportCodeTab[] {
  const customizer = customizerOverride ?? session.customizer;
  const activeItems = session.items.filter((item) => item.enabled !== false);

  const tabs: ExportCodeTab[] = [
    {
      id: 'bundle',
      label: `Código Completo (${activeItems.length})`,
      isBundle: true,
      code: generateProjectBundle(session, catalogMap, customizer),
    },
  ];

  activeItems.forEach((saved, index) => {
    const meta = catalogMap.get(saved.templateKey);
    const title = meta?.title ?? saved.templateKey;
    tabs.push({
      id: saved.id,
      label: `${String(index + 1).padStart(2, '0')}. ${title}`,
      templateKey: saved.templateKey,
      isBundle: false,
      code: generateCustomizedSnippet(
        saved.templateKey,
        session.theme,
        saved.config,
        customizer
      ),
    });
  });

  return tabs;
}

