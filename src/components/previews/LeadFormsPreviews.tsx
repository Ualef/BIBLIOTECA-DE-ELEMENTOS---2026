import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import { copyToClipboard } from '../../utils/codeGenerator';

interface LeadFormsPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
  isLive?: boolean;
  onDismissLive?: () => void;
}

const WA_PHONE = '556174012179';
const LOCAL_MEMORY_KEY = 'studio_lead_memory_v1';

const SEGMENTO_OPTIONS = [
  'Estética / Saúde',
  'Barbearia / Cuidados pessoais',
  'Consultoria / B2B',
  'Comércio / Loja',
  'Serviços',
  'Outro',
] as const;

const OBJETIVO_OPTIONS = [
  'Quero um site novo',
  'Quero refazer meu site atual',
  'Quero uma landing page para vender mais',
  'Quero só o Link na Bio',
  'Ainda estou avaliando',
] as const;

const QUICK_PILLS = [
  'Quero uma landing page para vender mais',
  'Quero um site novo',
  'Quero refazer meu site atual',
  'Quero só o Link na Bio',
] as const;

const STEPPER_CARDS = [
  {
    code: '01',
    title: 'Quero uma landing page para vender mais',
    hint: 'Foco em tráfego pago, velocidade e WhatsApp',
  },
  {
    code: '02',
    title: 'Quero um site novo',
    hint: 'Presença institucional completa sob medida',
  },
  {
    code: '03',
    title: 'Quero refazer meu site atual',
    hint: 'Redesign focado em clareza e conversão',
  },
  {
    code: '04',
    title: 'Quero só o Link na Bio',
    hint: 'Cartão digital rápido para redes sociais',
  },
] as const;

const SCOPE_PAGES = ['Página Única', '3 a 5 Páginas', 'Portal Sob Medida'] as const;
const SCOPE_URGENCY = ['Imediata (48h)', '7 a 15 dias', 'Flexível'] as const;
const SCOPE_INTEGRATIONS = ['WhatsApp + Pixel', 'CRM / Webhook', 'Checkout Direto'] as const;

const SHIFT_OPTIONS = [
  { id: 'Manhã (09h–12h)', label: 'Manhã · 09h–12h' },
  { id: 'Tarde (13h–18h)', label: 'Tarde · 13h–18h' },
  { id: 'Noite (18h–21h)', label: 'Noite · 18h–21h' },
] as const;

const URGENCY_LEVELS = ['Atendimento hoje', 'Esta semana', 'Ainda planejando'] as const;

function formatPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

function getPhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

function isValidWhatsapp(phone: string): boolean {
  const len = getPhoneDigits(phone).length;
  return len === 10 || len === 11;
}

function buildWaMessage(fields: {
  nome: string;
  whatsapp: string;
  segmento?: string;
  objetivo?: string;
  mensagem?: string;
  extras?: Array<[string, string]>;
}): string {
  const lines = [
    'Olá! Quero um site profissional para minha empresa e gostaria de solicitar uma proposta.',
    `Nome: ${fields.nome.trim()}`,
    `WhatsApp: ${fields.whatsapp.trim()}`,
  ];
  if (fields.segmento) lines.push(`Segmento: ${fields.segmento}`);
  if (fields.objetivo) lines.push(`Objetivo: ${fields.objetivo}`);
  if (fields.extras && fields.extras.length > 0) {
    fields.extras.forEach(([k, v]) => {
      if (v) lines.push(`${k}: ${v}`);
    });
  }
  lines.push(`Mensagem: ${fields.mensagem?.trim() ? fields.mensagem.trim() : '-'}`);
  return lines.join('\n');
}

function buildWaUrl(message: string): string {
  return `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;
}

interface SandboxResult {
  message: string;
  url: string;
  nome: string;
}

interface FormErrors {
  nome?: string;
  whatsapp?: string;
  segmento?: string;
  objetivo?: string;
  lgpd?: string;
}

export const LeadFormsPreview: React.FC<LeadFormsPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
  isLive = false,
  onDismissLive,
}) => {
  const uid = useId().replace(/:/g, '');
  const radius = config.radius ?? '14px';
  const intensity = config.intensity ?? 'medium';

  // Common form states
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [segmento, setSegmento] = useState('');
  const [objetivo, setObjetivo] = useState(
    templateKey === 'lead-diagnostico-rapido'
      ? 'Quero uma landing page para vender mais'
      : templateKey === 'lead-stepper-3passos'
      ? 'Quero uma landing page para vender mais'
      : ''
  );
  const [mensagem, setMensagem] = useState('');
  const [lgpd, setLgpd] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SandboxResult | null>(null);

  // Variant-specific states
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [hasSavedMemory, setHasSavedMemory] = useState(false);
  const [memoryLoadedBanner, setMemoryLoadedBanner] = useState(false);

  // Scope form (#7)
  const [scopePages, setScopePages] = useState<string>('3 a 5 Páginas');
  const [scopeUrgency, setScopeUrgency] = useState<string>('7 a 15 dias');
  const [scopeIntegration, setScopeIntegration] = useState<string>('WhatsApp + Pixel');

  // Briefing shift (#10)
  const [prefShift, setPrefShift] = useState<string>('Tarde (13h–18h)');
  const [urgencyLevel, setUrgencyLevel] = useState<string>('Atendimento hoje');

  // Drawer (#6)
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Refs for auto-focus on first invalid field
  const nomeRef = useRef<HTMLInputElement | null>(null);
  const whatsappRef = useRef<HTMLInputElement | null>(null);
  const segmentoRef = useRef<HTMLSelectElement | null>(null);
  const objetivoRef = useRef<HTMLSelectElement | null>(null);
  const lgpdRef = useRef<HTMLInputElement | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    };
  }, []);

  // Load saved localStorage memory for #5
  useEffect(() => {
    if (templateKey !== 'lead-memoria-local') return;
    try {
      const raw = window.localStorage.getItem(LOCAL_MEMORY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<{
        nome: string;
        whatsapp: string;
        segmento: string;
        objetivo: string;
        mensagem: string;
      }>;
      if (parsed.nome || parsed.whatsapp || parsed.segmento || parsed.objetivo) {
        if (parsed.nome) setNome(parsed.nome);
        if (parsed.whatsapp) setWhatsapp(formatPhoneMask(parsed.whatsapp));
        if (parsed.segmento) setSegmento(parsed.segmento);
        if (parsed.objetivo) setObjetivo(parsed.objetivo);
        if (parsed.mensagem) setMensagem(parsed.mensagem);
        setHasSavedMemory(true);
        setMemoryLoadedBanner(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, [templateKey]);

  // Persist changes to localStorage for #5
  useEffect(() => {
    if (templateKey !== 'lead-memoria-local') return;
    if (!nome && !whatsapp && !segmento && !objetivo && !mensagem) return;
    try {
      window.localStorage.setItem(
        LOCAL_MEMORY_KEY,
        JSON.stringify({ nome, whatsapp, segmento, objetivo, mensagem })
      );
      setHasSavedMemory(true);
    } catch {
      // Ignore storage errors
    }
  }, [templateKey, nome, whatsapp, segmento, objetivo, mensagem]);

  // ESC closes inline drawer when open
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const clearSavedMemory = () => {
    try {
      window.localStorage.removeItem(LOCAL_MEMORY_KEY);
    } catch {
      // Ignore
    }
    setNome('');
    setWhatsapp('');
    setSegmento('');
    setObjetivo('');
    setMensagem('');
    setLgpd(false);
    setErrors({});
    setHasSavedMemory(false);
    setMemoryLoadedBanner(false);
    onToast('Dados locais removidos do navegador.');
    window.setTimeout(() => nomeRef.current?.focus(), 30);
  };

  const resetForm = () => {
    setResult(null);
    setErrors({});
    setIsSubmitting(false);
    setStep(1);
    if (templateKey !== 'lead-memoria-local') {
      setNome('');
      setWhatsapp('');
      setSegmento('');
      setObjetivo(
        templateKey === 'lead-diagnostico-rapido' || templateKey === 'lead-stepper-3passos'
          ? 'Quero uma landing page para vender mais'
          : ''
      );
      setMensagem('');
      setLgpd(false);
    }
    window.setTimeout(() => nomeRef.current?.focus(), 40);
  };

  const runValidatedSubmit = (
    e: React.FormEvent,
    options: {
      requireSegmento?: boolean;
      requireObjetivo?: boolean;
      extras?: Array<[string, string]>;
    } = {}
  ) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: FormErrors = {};
    let firstInvalidRef: React.RefObject<
      HTMLInputElement | HTMLSelectElement | null
    > | null = null;

    if (!nome.trim()) {
      nextErrors.nome = 'Informe seu nome para personalizar a proposta.';
      if (!firstInvalidRef) firstInvalidRef = nomeRef;
    }

    if (!isValidWhatsapp(whatsapp)) {
      nextErrors.whatsapp = 'Digite um WhatsApp válido com DDD (10 ou 11 dígitos).';
      if (!firstInvalidRef) firstInvalidRef = whatsappRef;
    }

    if (options.requireSegmento && !segmento) {
      nextErrors.segmento = 'Selecione o segmento da sua empresa.';
      if (!firstInvalidRef) firstInvalidRef = segmentoRef;
    }

    if (options.requireObjetivo && !objetivo) {
      nextErrors.objetivo = 'Escolha qual é o seu objetivo principal.';
      if (!firstInvalidRef) firstInvalidRef = objetivoRef;
    }

    if (!lgpd) {
      nextErrors.lgpd = 'Marque a autorização de contato pelo WhatsApp (LGPD).';
      if (!firstInvalidRef) firstInvalidRef = lgpdRef;
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      firstInvalidRef?.current?.focus();
      return;
    }

    setIsSubmitting(true);
    submitTimerRef.current = window.setTimeout(() => {
      const msg = buildWaMessage({
        nome,
        whatsapp,
        segmento: segmento || undefined,
        objetivo: objetivo || undefined,
        mensagem,
        extras: options.extras,
      });
      const url = buildWaUrl(msg);
      setIsSubmitting(false);
      setResult({ message: msg, url, nome: nome.trim() });
      onToast('Sandbox: proposta validada e pronta para WhatsApp!');
    }, 260);
  };

  const focusAlpha =
    intensity === 'strong' ? 0.98 : intensity === 'subtle' ? 0.45 : 0.78;

  const lfVars = {
    '--lf-radius': radius,
    '--lf-focus-peak':
      theme === 'light'
        ? `rgba(15, 17, 21, ${focusAlpha})`
        : `rgba(255, 255, 255, ${focusAlpha})`,
  } as React.CSSProperties;

  const handleCopyText = async (text: string, label: string) => {
    const ok = await copyToClipboard(text);
    onToast(ok ? `${label} copiada!` : 'Não foi possível copiar automaticamente.');
  };

  const renderSuccessBox = (
    res: SandboxResult,
    opts?: { compact?: boolean; showCopyMsg?: boolean }
  ) => (
    <div className={`lf-success-panel ${opts?.compact ? 'is-compact' : ''}`} role="status" aria-live="polite">
      <div className="lf-success-head">
        <span className="lf-success-mark" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m20 6-11 11-5-5" />
          </svg>
        </span>
        <div className="lf-success-texts">
          <strong>Recebemos seus dados, {res.nome}!</strong>
          <p>Toque no botão abaixo se o WhatsApp não abriu.</p>
        </div>
      </div>

      <div className="lf-sandbox-preview">
        <div className="lf-sandbox-bar">
          <span className="lf-mono-tag">SANDBOX · URL E MENSAGEM GERADAS</span>
          <span className="lf-mono-tag tabular-nums">556174012179</span>
        </div>
        <pre className="lf-sandbox-msg">{res.message}</pre>
        <div className="lf-sandbox-url" title={res.url}>
          {res.url}
        </div>
      </div>

      <div className="lf-success-actions">
        <button
          type="button"
          className="lf-btn-primary"
          onClick={() =>
            onToast('Modo Sandbox: no código exportado, este botão abre o WhatsApp em nova aba.')
          }
        >
          <span>Abrir WhatsApp novamente</span>
          <span aria-hidden="true">↗</span>
        </button>

        {opts?.showCopyMsg && (
          <button
            type="button"
            className="lf-btn-secondary"
            onClick={() => handleCopyText(res.message, 'Mensagem estruturada')}
          >
            Copiar mensagem
          </button>
        )}

        <button type="button" className="lf-btn-ghost" onClick={resetForm}>
          Enviar outra proposta
        </button>
      </div>
    </div>
  );

  switch (templateKey) {
    // 1. Formulário Completo de Proposta Sob Medida (Flagship)
    case 'lead-flagship-proposta':
      return (
        <section className="lf-card" style={lfVars} aria-labelledby={`${uid}-title`}>
          <div className="lf-header">
            <div className="lf-kicker-row">
              <span className="lf-kicker">01 · PROPOSTA SOB MEDIDA</span>
              <span className="lf-mono-badge tabular-nums">30s · SEM COMPROMISSO</span>
            </div>
            <h3 id={`${uid}-title`} className="lf-title">
              Peça sua proposta
            </h3>
            <p className="lf-subtitle">
              Conte em 30 segundos o que você precisa. A gente responde no WhatsApp com uma proposta sob medida — sem compromisso.
            </p>
          </div>

          {result ? (
            renderSuccessBox(result)
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) =>
                runValidatedSubmit(e, { requireSegmento: true, requireObjetivo: true })
              }
            >
              <div className="lf-grid-2">
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-nome`} className="lf-label">
                    Nome <span aria-hidden="true">*</span>
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-nome`}
                      name="nome"
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      aria-invalid={Boolean(errors.nome)}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                  {errors.nome && <span className="lf-error">{errors.nome}</span>}
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-wa`} className="lf-label">
                    WhatsApp <span aria-hidden="true">*</span>
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-wa`}
                      name="whatsapp"
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      aria-invalid={Boolean(errors.whatsapp)}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                  {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                </div>
              </div>

              <div className="lf-grid-2">
                <div className={`lf-field ${errors.segmento ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-seg`} className="lf-label">
                    Segmento <span aria-hidden="true">*</span>
                  </label>
                  <div className="lf-input-wrap">
                    <select
                      ref={segmentoRef}
                      id={`${uid}-seg`}
                      name="segmento"
                      value={segmento}
                      aria-invalid={Boolean(errors.segmento)}
                      onChange={(e) => {
                        setSegmento(e.target.value);
                        if (errors.segmento) setErrors((p) => ({ ...p, segmento: undefined }));
                      }}
                      className="lf-control lf-select"
                    >
                      <option value="">Selecione seu segmento</option>
                      {SEGMENTO_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.segmento && <span className="lf-error">{errors.segmento}</span>}
                </div>

                <div className={`lf-field ${errors.objetivo ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-obj`} className="lf-label">
                    Objetivo <span aria-hidden="true">*</span>
                  </label>
                  <div className="lf-input-wrap">
                    <select
                      ref={objetivoRef}
                      id={`${uid}-obj`}
                      name="objetivo"
                      value={objetivo}
                      aria-invalid={Boolean(errors.objetivo)}
                      onChange={(e) => {
                        setObjetivo(e.target.value);
                        if (errors.objetivo) setErrors((p) => ({ ...p, objetivo: undefined }));
                      }}
                      className="lf-control lf-select"
                    >
                      <option value="">Qual seu objetivo?</option>
                      {OBJETIVO_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.objetivo && <span className="lf-error">{errors.objetivo}</span>}
                </div>
              </div>

              <div className="lf-field">
                <label htmlFor={`${uid}-msg`} className="lf-label">
                  Mensagem <span className="lf-optional">(opcional)</span>
                </label>
                <div className="lf-input-wrap">
                  <textarea
                    id={`${uid}-msg`}
                    name="mensagem"
                    rows={2}
                    placeholder="Conte em uma frase o que você precisa (opcional)"
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    className="lf-control lf-textarea"
                  />
                </div>
              </div>

              <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-lgpd`} className="lf-check-label">
                  <input
                    ref={lgpdRef}
                    id={`${uid}-lgpd`}
                    name="lgpd"
                    type="checkbox"
                    checked={lgpd}
                    aria-invalid={Boolean(errors.lgpd)}
                    onChange={(e) => {
                      setLgpd(e.target.checked);
                      if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                    }}
                    className="lf-checkbox"
                  />
                  <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                </label>
                {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
              </div>

              <div className="lf-submit-row">
                <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                  {isSubmitting ? 'Preparando proposta...' : 'Enviar e receber proposta no WhatsApp'}
                </button>
              </div>
            </form>
          )}
        </section>
      );

    // 2. Formulário Multi-Etapas em 3 Passos (Conversational Stepper)
    case 'lead-stepper-3passos':
      return (
        <section className="lf-card" style={lfVars} aria-labelledby={`${uid}-step-title`}>
          <div className="lf-progress-rail" aria-hidden="true">
            <div
              className="lf-progress-fill"
              style={{ width: `${result ? 100 : Math.round((step / 3) * 100)}%` }}
            />
          </div>

          <div className="lf-header">
            <div className="lf-kicker-row">
              <span className="lf-kicker">ETAPA 0{result ? 3 : step} DE 03</span>
              <span className="lf-mono-badge tabular-nums">
                {result ? '100%' : `${Math.round((step / 3) * 100)}%`}
              </span>
            </div>
            <h3 id={`${uid}-step-title`} className="lf-title">
              {result
                ? 'Briefing compilado'
                : step === 1
                ? 'Qual estrutura você precisa?'
                : step === 2
                ? 'Onde enviamos a proposta?'
                : 'Detalhes finais & autorização'}
            </h3>
          </div>

          {result ? (
            renderSuccessBox(result)
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) => runValidatedSubmit(e, { requireSegmento: false, requireObjetivo: true })}
            >
              {step === 1 && (
                <div className="lf-step-panel">
                  <div className="lf-cards-grid-2">
                    {STEPPER_CARDS.map((card) => {
                      const active = objetivo === card.title;
                      return (
                        <button
                          key={card.code}
                          type="button"
                          onClick={() => {
                            setObjetivo(card.title);
                            setErrors((p) => ({ ...p, objetivo: undefined }));
                          }}
                          className={`lf-choice-card ${active ? 'is-active' : ''}`}
                        >
                          <span className="lf-choice-code tabular-nums">{card.code}</span>
                          <div className="lf-choice-body">
                            <strong>{card.title}</strong>
                            <small>{card.hint}</small>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className={`lf-field ${errors.segmento ? 'has-error' : ''}`}>
                    <label htmlFor={`${uid}-s-seg`} className="lf-label">
                      Segmento da empresa <span aria-hidden="true">*</span>
                    </label>
                    <div className="lf-input-wrap">
                      <select
                        ref={segmentoRef}
                        id={`${uid}-s-seg`}
                        value={segmento}
                        onChange={(e) => {
                          setSegmento(e.target.value);
                          setErrors((p) => ({ ...p, segmento: undefined }));
                        }}
                        className="lf-control lf-select"
                      >
                        <option value="">Selecione seu segmento</option>
                        {SEGMENTO_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.segmento && <span className="lf-error">{errors.segmento}</span>}
                  </div>

                  <div className="lf-step-actions">
                    <span className="lf-mono-tag">Passo 1 de 3</span>
                    <button
                      type="button"
                      className="lf-btn-primary"
                      onClick={() => {
                        if (!segmento) {
                          setErrors({ segmento: 'Selecione um segmento antes de avançar.' });
                          segmentoRef.current?.focus();
                          return;
                        }
                        setErrors({});
                        setStep(2);
                        window.setTimeout(() => nomeRef.current?.focus(), 40);
                      }}
                    >
                      Continuar →
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="lf-step-panel">
                  <div className="lf-grid-2">
                    <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                      <label htmlFor={`${uid}-s-nome`} className="lf-label">
                        Seu nome <span aria-hidden="true">*</span>
                      </label>
                      <div className="lf-input-wrap">
                        <input
                          ref={nomeRef}
                          id={`${uid}-s-nome`}
                          type="text"
                          placeholder="Seu nome"
                          value={nome}
                          onChange={(e) => {
                            setNome(e.target.value);
                            if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                          }}
                          className="lf-control"
                        />
                      </div>
                      {errors.nome && <span className="lf-error">{errors.nome}</span>}
                    </div>

                    <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                      <label htmlFor={`${uid}-s-wa`} className="lf-label">
                        WhatsApp <span aria-hidden="true">*</span>
                      </label>
                      <div className="lf-input-wrap">
                        <input
                          ref={whatsappRef}
                          id={`${uid}-s-wa`}
                          type="tel"
                          inputMode="tel"
                          placeholder="(61) 99999-9999"
                          value={whatsapp}
                          onChange={(e) => {
                            setWhatsapp(formatPhoneMask(e.target.value));
                            if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                          }}
                          className="lf-control tabular-nums"
                        />
                      </div>
                      {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                    </div>
                  </div>

                  <div className="lf-step-actions">
                    <button type="button" className="lf-btn-ghost" onClick={() => setStep(1)}>
                      ← Voltar
                    </button>
                    <button
                      type="button"
                      className="lf-btn-primary"
                      onClick={() => {
                        const err: FormErrors = {};
                        let focusTarget: React.RefObject<HTMLInputElement | null> | null = null;
                        if (!nome.trim()) {
                          err.nome = 'Informe seu nome.';
                          focusTarget = nomeRef;
                        }
                        if (!isValidWhatsapp(whatsapp)) {
                          err.whatsapp = 'WhatsApp inválido (10 ou 11 dígitos).';
                          if (!focusTarget) focusTarget = whatsappRef;
                        }
                        setErrors(err);
                        if (focusTarget) {
                          focusTarget.current?.focus();
                          return;
                        }
                        setStep(3);
                      }}
                    >
                      Último passo →
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="lf-step-panel">
                  <div className="lf-field">
                    <label htmlFor={`${uid}-s-msg`} className="lf-label">
                      Observação <span className="lf-optional">(opcional)</span>
                    </label>
                    <div className="lf-input-wrap">
                      <textarea
                        id={`${uid}-s-msg`}
                        rows={2}
                        placeholder="Referências, prazo ou detalhe específico (opcional)"
                        value={mensagem}
                        onChange={(e) => setMensagem(e.target.value)}
                        className="lf-control lf-textarea"
                      />
                    </div>
                  </div>

                  <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                    <label htmlFor={`${uid}-s-lgpd`} className="lf-check-label">
                      <input
                        ref={lgpdRef}
                        id={`${uid}-s-lgpd`}
                        type="checkbox"
                        checked={lgpd}
                        onChange={(e) => {
                          setLgpd(e.target.checked);
                          if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                        }}
                        className="lf-checkbox"
                      />
                      <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                    </label>
                    {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
                  </div>

                  <div className="lf-step-actions">
                    <button type="button" className="lf-btn-ghost" onClick={() => setStep(2)}>
                      ← Voltar
                    </button>
                    <button type="submit" disabled={isSubmitting} className="lf-btn-primary">
                      {isSubmitting ? 'Preparando...' : 'Enviar e receber proposta no WhatsApp'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </section>
      );

    // 3. Captura Split com Prévia Viva da Mensagem
    case 'lead-split-live-preview': {
      const liveMessage = buildWaMessage({
        nome: nome || '[Seu nome]',
        whatsapp: whatsapp || '[(61) 99999-9999]',
        segmento: segmento || '[Segmento]',
        objetivo: objetivo || '[Objetivo]',
        mensagem: mensagem || '-',
      });
      const digitsLen = getPhoneDigits(whatsapp).length;
      const readyCount = [
        Boolean(nome.trim()),
        isValidWhatsapp(whatsapp),
        Boolean(segmento),
        Boolean(objetivo),
        lgpd,
      ].filter(Boolean).length;

      return (
        <section className="lf-split-shell" style={lfVars}>
          <div className="lf-split-form-col">
            <div className="lf-kicker-row">
              <span className="lf-kicker">CAPTURA SPLIT + PAYLOAD AO VIVO</span>
              <span className="lf-mono-badge tabular-nums">{readyCount}/5 PRONTO</span>
            </div>
            <h3 className="lf-title">Peça sua proposta</h3>

            {result ? (
              renderSuccessBox(result)
            ) : (
              <form
                className="lf-form"
                noValidate
                onSubmit={(e) =>
                  runValidatedSubmit(e, { requireSegmento: true, requireObjetivo: true })
                }
              >
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-sp-nome`} className="lf-label">
                    Nome *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-sp-nome`}
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                  {errors.nome && <span className="lf-error">{errors.nome}</span>}
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-sp-wa`} className="lf-label">
                    WhatsApp *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-sp-wa`}
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                  {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                </div>

                <div className="lf-grid-2">
                  <div className={`lf-field ${errors.segmento ? 'has-error' : ''}`}>
                    <label htmlFor={`${uid}-sp-seg`} className="lf-label">
                      Segmento *
                    </label>
                    <div className="lf-input-wrap">
                      <select
                        ref={segmentoRef}
                        id={`${uid}-sp-seg`}
                        value={segmento}
                        onChange={(e) => {
                          setSegmento(e.target.value);
                          if (errors.segmento) setErrors((p) => ({ ...p, segmento: undefined }));
                        }}
                        className="lf-control lf-select"
                      >
                        <option value="">Selecionar</option>
                        {SEGMENTO_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.segmento && <span className="lf-error">{errors.segmento}</span>}
                  </div>

                  <div className={`lf-field ${errors.objetivo ? 'has-error' : ''}`}>
                    <label htmlFor={`${uid}-sp-obj`} className="lf-label">
                      Objetivo *
                    </label>
                    <div className="lf-input-wrap">
                      <select
                        ref={objetivoRef}
                        id={`${uid}-sp-obj`}
                        value={objetivo}
                        onChange={(e) => {
                          setObjetivo(e.target.value);
                          if (errors.objetivo) setErrors((p) => ({ ...p, objetivo: undefined }));
                        }}
                        className="lf-control lf-select"
                      >
                        <option value="">Selecionar</option>
                        {OBJETIVO_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.objetivo && <span className="lf-error">{errors.objetivo}</span>}
                  </div>
                </div>

                <div className="lf-field">
                  <label htmlFor={`${uid}-sp-msg`} className="lf-label">
                    Mensagem <span className="lf-optional">(opcional)</span>
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      id={`${uid}-sp-msg`}
                      type="text"
                      placeholder="Conte em uma frase o que você precisa"
                      value={mensagem}
                      onChange={(e) => setMensagem(e.target.value)}
                      className="lf-control"
                    />
                  </div>
                </div>

                <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-sp-lgpd`} className="lf-check-label">
                    <input
                      ref={lgpdRef}
                      id={`${uid}-sp-lgpd`}
                      type="checkbox"
                      checked={lgpd}
                      onChange={(e) => {
                        setLgpd(e.target.checked);
                        if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                      }}
                      className="lf-checkbox"
                    />
                    <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                  </label>
                  {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
                </div>

                <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                  {isSubmitting ? 'Compilando...' : 'Enviar e receber proposta no WhatsApp'}
                </button>
              </form>
            )}
          </div>

          <aside className="lf-split-preview-col" aria-label="Prévia técnica em tempo real">
            <div className="lf-terminal-head">
              <span className="lf-mono-tag">PREVIEW PAYLOAD · WA.ME</span>
              <span className="lf-mono-tag tabular-nums">
                {digitsLen}/11 DÍGITOS
              </span>
            </div>
            <pre className="lf-terminal-code">{liveMessage}</pre>
            <div className="lf-terminal-foot tabular-nums">
              <span>Destino: wa.me/{WA_PHONE}</span>
              <span>{liveMessage.length} caracteres</span>
            </div>
          </aside>
        </section>
      );
    }

    // 4. Mini-Form de Diagnóstico Rápido (Pílulas + 2 Campos)
    case 'lead-diagnostico-rapido':
      return (
        <section className="lf-card" style={lfVars}>
          <div className="lf-header">
            <div className="lf-kicker-row">
              <span className="lf-kicker">DIAGNÓSTICO RÁPIDO · PÓS-HERO</span>
              <span className="lf-mono-badge">2 CAMPOS</span>
            </div>
            <h3 className="lf-title">Qual projeto você quer tirar do papel?</h3>
          </div>

          {result ? (
            renderSuccessBox(result, { compact: true })
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) => runValidatedSubmit(e, { requireObjetivo: true })}
            >
              <div className="lf-field">
                <span className="lf-label">Selecione o objetivo principal</span>
                <div className="lf-pills-wrap" role="radiogroup" aria-label="Objetivo">
                  {QUICK_PILLS.map((pill) => (
                    <button
                      key={pill}
                      type="button"
                      role="radio"
                      aria-checked={objetivo === pill}
                      onClick={() => setObjetivo(pill)}
                      className={`lf-pill-btn ${objetivo === pill ? 'is-active' : ''}`}
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lf-grid-2">
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-qr-nome`} className="lf-label">
                    Nome *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-qr-nome`}
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                  {errors.nome && <span className="lf-error">{errors.nome}</span>}
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-qr-wa`} className="lf-label">
                    WhatsApp *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-qr-wa`}
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                  {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                </div>
              </div>

              <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-qr-lgpd`} className="lf-check-label">
                  <input
                    ref={lgpdRef}
                    id={`${uid}-qr-lgpd`}
                    type="checkbox"
                    checked={lgpd}
                    onChange={(e) => {
                      setLgpd(e.target.checked);
                      if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                    }}
                    className="lf-checkbox"
                  />
                  <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                </label>
                {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
              </div>

              <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                {isSubmitting ? 'Enviando...' : 'Receber diagnóstico no WhatsApp'}
              </button>
            </form>
          )}
        </section>
      );

    // 5. Formulário com Memória Inteligente (localStorage)
    case 'lead-memoria-local':
      return (
        <section className="lf-card" style={lfVars}>
          <div className="lf-header">
            <div className="lf-kicker-row">
              <span className="lf-kicker">MEMÓRIA INTELIGENTE · LOCALSTORAGE</span>
              <span className="lf-mono-badge">ZERO SERVIDOR</span>
            </div>
            <h3 className="lf-title">Peça sua proposta sem redigitar</h3>
            <p className="lf-subtitle">
              Seus campos ficam salvos localmente no navegador para preenchimento automático em próximas visitas.
            </p>
          </div>

          {hasSavedMemory && (
            <div className="lf-memory-banner">
              <span>
                {memoryLoadedBanner
                  ? 'Bem-vindo de volta: dados restaurados do navegador.'
                  : 'Rascunho salvo automaticamente neste navegador.'}
              </span>
              <button type="button" className="lf-memory-clear" onClick={clearSavedMemory}>
                Limpar dados salvos
              </button>
            </div>
          )}

          {result ? (
            renderSuccessBox(result)
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) =>
                runValidatedSubmit(e, { requireSegmento: true, requireObjetivo: true })
              }
            >
              <div className="lf-grid-2">
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-mem-nome`} className="lf-label">
                    Nome *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-mem-nome`}
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                  {errors.nome && <span className="lf-error">{errors.nome}</span>}
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-mem-wa`} className="lf-label">
                    WhatsApp *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-mem-wa`}
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                  {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                </div>
              </div>

              <div className="lf-grid-2">
                <div className={`lf-field ${errors.segmento ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-mem-seg`} className="lf-label">
                    Segmento *
                  </label>
                  <div className="lf-input-wrap">
                    <select
                      ref={segmentoRef}
                      id={`${uid}-mem-seg`}
                      value={segmento}
                      onChange={(e) => {
                        setSegmento(e.target.value);
                        if (errors.segmento) setErrors((p) => ({ ...p, segmento: undefined }));
                      }}
                      className="lf-control lf-select"
                    >
                      <option value="">Selecione</option>
                      {SEGMENTO_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.segmento && <span className="lf-error">{errors.segmento}</span>}
                </div>

                <div className={`lf-field ${errors.objetivo ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-mem-obj`} className="lf-label">
                    Objetivo *
                  </label>
                  <div className="lf-input-wrap">
                    <select
                      ref={objetivoRef}
                      id={`${uid}-mem-obj`}
                      value={objetivo}
                      onChange={(e) => {
                        setObjetivo(e.target.value);
                        if (errors.objetivo) setErrors((p) => ({ ...p, objetivo: undefined }));
                      }}
                      className="lf-control lf-select"
                    >
                      <option value="">Selecione</option>
                      {OBJETIVO_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.objetivo && <span className="lf-error">{errors.objetivo}</span>}
                </div>
              </div>

              <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-mem-lgpd`} className="lf-check-label">
                  <input
                    ref={lgpdRef}
                    id={`${uid}-mem-lgpd`}
                    type="checkbox"
                    checked={lgpd}
                    onChange={(e) => {
                      setLgpd(e.target.checked);
                      if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                    }}
                    className="lf-checkbox"
                  />
                  <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                </label>
                {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
              </div>

              <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                {isSubmitting ? 'Validando...' : 'Enviar e receber proposta no WhatsApp'}
              </button>
            </form>
          )}
        </section>
      );

    // 6. Gaveta Deslizante de Proposta (Slide-Over / Bottom Sheet)
    case 'lead-gaveta-deslizante': {
      const drawerContent = (
        <div className="lf-drawer-panel" role="dialog" aria-modal="true" aria-labelledby={`${uid}-drw-t`} style={lfVars}>
          <div className="lf-drawer-head">
            <div>
              <span className="lf-kicker">GAVETA DE PROPOSTA</span>
              <h3 id={`${uid}-drw-t`} className="lf-title" style={{ marginTop: 4 }}>
                Peça sua proposta
              </h3>
            </div>
            <button
              type="button"
              className="lf-drawer-close"
              aria-label="Fechar gaveta"
              onClick={() => {
                setDrawerOpen(false);
                if (isLive && onDismissLive) onDismissLive();
              }}
            >
              ×
            </button>
          </div>

          <p className="lf-subtitle">
            Conte em 30 segundos o que você precisa. A gente responde no WhatsApp com uma proposta sob medida.
          </p>

          {result ? (
            renderSuccessBox(result, { compact: true })
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) =>
                runValidatedSubmit(e, { requireSegmento: true, requireObjetivo: true })
              }
            >
              <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-d-nome`} className="lf-label">
                  Nome *
                </label>
                <div className="lf-input-wrap">
                  <input
                    ref={nomeRef}
                    id={`${uid}-d-nome`}
                    type="text"
                    placeholder="Seu nome"
                    value={nome}
                    onChange={(e) => {
                      setNome(e.target.value);
                      if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                    }}
                    className="lf-control"
                  />
                </div>
                {errors.nome && <span className="lf-error">{errors.nome}</span>}
              </div>

              <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-d-wa`} className="lf-label">
                  WhatsApp *
                </label>
                <div className="lf-input-wrap">
                  <input
                    ref={whatsappRef}
                    id={`${uid}-d-wa`}
                    type="tel"
                    inputMode="tel"
                    placeholder="(61) 99999-9999"
                    value={whatsapp}
                    onChange={(e) => {
                      setWhatsapp(formatPhoneMask(e.target.value));
                      if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                    }}
                    className="lf-control tabular-nums"
                  />
                </div>
                {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
              </div>

              <div className={`lf-field ${errors.segmento ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-d-seg`} className="lf-label">
                  Segmento *
                </label>
                <div className="lf-input-wrap">
                  <select
                    ref={segmentoRef}
                    id={`${uid}-d-seg`}
                    value={segmento}
                    onChange={(e) => {
                      setSegmento(e.target.value);
                      if (errors.segmento) setErrors((p) => ({ ...p, segmento: undefined }));
                    }}
                    className="lf-control lf-select"
                  >
                    <option value="">Selecione seu segmento</option>
                    {SEGMENTO_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.segmento && <span className="lf-error">{errors.segmento}</span>}
              </div>

              <div className={`lf-field ${errors.objetivo ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-d-obj`} className="lf-label">
                  Objetivo *
                </label>
                <div className="lf-input-wrap">
                  <select
                    ref={objetivoRef}
                    id={`${uid}-d-obj`}
                    value={objetivo}
                    onChange={(e) => {
                      setObjetivo(e.target.value);
                      if (errors.objetivo) setErrors((p) => ({ ...p, objetivo: undefined }));
                    }}
                    className="lf-control lf-select"
                  >
                    <option value="">Selecione seu objetivo</option>
                    {OBJETIVO_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.objetivo && <span className="lf-error">{errors.objetivo}</span>}
              </div>

              <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-d-lgpd`} className="lf-check-label">
                  <input
                    ref={lgpdRef}
                    id={`${uid}-d-lgpd`}
                    type="checkbox"
                    checked={lgpd}
                    onChange={(e) => {
                      setLgpd(e.target.checked);
                      if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                    }}
                    className="lf-checkbox"
                  />
                  <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                </label>
                {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
              </div>

              <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                {isSubmitting ? 'Preparando...' : 'Enviar e receber proposta no WhatsApp'}
              </button>
            </form>
          )}
        </div>
      );

      if (isLive) {
        return drawerContent;
      }

      return (
        <>
          <section className="lf-card" style={lfVars}>
            <div className="lf-drawer-trigger-bar">
              <div className="lf-drawer-copy">
                <span className="lf-kicker">GATILHO SECUNDÁRIO · DATA-OPEN-LEAD-DRAWER</span>
                <h3 className="lf-title" style={{ marginTop: 4 }}>
                  Não quer abrir o WhatsApp agora?
                </h3>
                <p className="lf-subtitle">
                  Aciona uma gaveta lateral no desktop ou bottom sheet tátil no mobile mantendo o visitante na página.
                </p>
              </div>
              <button
                type="button"
                data-open-lead-drawer="true"
                onClick={() => {
                  setDrawerOpen(true);
                  window.setTimeout(() => nomeRef.current?.focus(), 80);
                }}
                className="lf-btn-secondary"
              >
                Prefiro preencher o formulário →
              </button>
            </div>
          </section>

          {drawerOpen &&
            typeof document !== 'undefined' &&
            createPortal(
              <div
                className="lf-drawer-overlay"
                data-theme={theme === 'light' ? 'light' : undefined}
              >
                <div
                  className="lf-drawer-backdrop"
                  onClick={() => setDrawerOpen(false)}
                  aria-hidden="true"
                />
                <div className="lf-drawer-dock">{drawerContent}</div>
              </div>,
              document.body
            )}
        </>
      );
    }

    // 7. Formulário de Escopo + Proposta
    case 'lead-escopo-proposta':
      return (
        <section className="lf-card" style={lfVars}>
          <div className="lf-header">
            <div className="lf-kicker-row">
              <span className="lf-kicker">ESCOPO TÁTIL + PROPOSTA</span>
              <span className="lf-mono-badge">3 PARÂMETROS</span>
            </div>
            <h3 className="lf-title">Configure o escopo da sua proposta</h3>
          </div>

          {result ? (
            renderSuccessBox(result)
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) =>
                runValidatedSubmit(e, {
                  requireObjetivo: false,
                  extras: [
                    ['Estrutura', scopePages],
                    ['Urgência', scopeUrgency],
                    ['Integrações', scopeIntegration],
                  ],
                })
              }
            >
              <div className="lf-scope-groups">
                <div className="lf-scope-block">
                  <span className="lf-label">Número de páginas</span>
                  <div className="lf-pills-wrap">
                    {SCOPE_PAGES.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setScopePages(opt)}
                        className={`lf-pill-btn ${scopePages === opt ? 'is-active' : ''}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lf-scope-block">
                  <span className="lf-label">Prazo desejado</span>
                  <div className="lf-pills-wrap">
                    {SCOPE_URGENCY.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setScopeUrgency(opt)}
                        className={`lf-pill-btn ${scopeUrgency === opt ? 'is-active' : ''}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lf-scope-block">
                  <span className="lf-label">Integrações</span>
                  <div className="lf-pills-wrap">
                    {SCOPE_INTEGRATIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setScopeIntegration(opt)}
                        className={`lf-pill-btn ${scopeIntegration === opt ? 'is-active' : ''}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lf-grid-2">
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-sc-nome`} className="lf-label">
                    Nome *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-sc-nome`}
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                  {errors.nome && <span className="lf-error">{errors.nome}</span>}
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-sc-wa`} className="lf-label">
                    WhatsApp *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-sc-wa`}
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                  {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                </div>
              </div>

              <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-sc-lgpd`} className="lf-check-label">
                  <input
                    ref={lgpdRef}
                    id={`${uid}-sc-lgpd`}
                    type="checkbox"
                    checked={lgpd}
                    onChange={(e) => {
                      setLgpd(e.target.checked);
                      if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                    }}
                    className="lf-checkbox"
                  />
                  <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                </label>
                {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
              </div>

              <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                {isSubmitting ? 'Compilando escopo...' : 'Enviar escopo e receber proposta'}
              </button>
            </form>
          )}
        </section>
      );

    // 8. Captura de Resgate Desktop (No-WhatsApp Fallback)
    case 'lead-resgate-desktop':
      return (
        <section className="lf-card" style={lfVars}>
          <div className="lf-header">
            <div className="lf-kicker-row">
              <span className="lf-kicker">RESGATE DESKTOP · FALLBACK NO-WHATSAPP</span>
              <span className="lf-mono-badge">CÓPIA 1-CLIQUE</span>
            </div>
            <h3 className="lf-title">Sem WhatsApp Web aberto no computador?</h3>
            <p className="lf-subtitle">
              Deixe seus dados abaixo: geramos o resumo estruturado da proposta para enviar agora ou copiar em 1 clique para o celular.
            </p>
          </div>

          {result ? (
            renderSuccessBox(result, { showCopyMsg: true })
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) =>
                runValidatedSubmit(e, { requireSegmento: true, requireObjetivo: true })
              }
            >
              <div className="lf-grid-2">
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-dk-nome`} className="lf-label">
                    Nome *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-dk-nome`}
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                  {errors.nome && <span className="lf-error">{errors.nome}</span>}
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-dk-wa`} className="lf-label">
                    WhatsApp *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-dk-wa`}
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                  {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                </div>
              </div>

              <div className="lf-grid-2">
                <div className={`lf-field ${errors.segmento ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-dk-seg`} className="lf-label">
                    Segmento *
                  </label>
                  <div className="lf-input-wrap">
                    <select
                      ref={segmentoRef}
                      id={`${uid}-dk-seg`}
                      value={segmento}
                      onChange={(e) => {
                        setSegmento(e.target.value);
                        if (errors.segmento) setErrors((p) => ({ ...p, segmento: undefined }));
                      }}
                      className="lf-control lf-select"
                    >
                      <option value="">Selecione</option>
                      {SEGMENTO_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.segmento && <span className="lf-error">{errors.segmento}</span>}
                </div>

                <div className={`lf-field ${errors.objetivo ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-dk-obj`} className="lf-label">
                    Objetivo *
                  </label>
                  <div className="lf-input-wrap">
                    <select
                      ref={objetivoRef}
                      id={`${uid}-dk-obj`}
                      value={objetivo}
                      onChange={(e) => {
                        setObjetivo(e.target.value);
                        if (errors.objetivo) setErrors((p) => ({ ...p, objetivo: undefined }));
                      }}
                      className="lf-control lf-select"
                    >
                      <option value="">Selecione</option>
                      {OBJETIVO_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.objetivo && <span className="lf-error">{errors.objetivo}</span>}
                </div>
              </div>

              <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-dk-lgpd`} className="lf-check-label">
                  <input
                    ref={lgpdRef}
                    id={`${uid}-dk-lgpd`}
                    type="checkbox"
                    checked={lgpd}
                    onChange={(e) => {
                      setLgpd(e.target.checked);
                      if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                    }}
                    className="lf-checkbox"
                  />
                  <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                </label>
                {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
              </div>

              <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                {isSubmitting ? 'Gerando resumo...' : 'Gerar proposta estruturada'}
              </button>
            </form>
          )}
        </section>
      );

    // 9. Barra Horizontal de Captura (Inline Lead Strip)
    case 'lead-barra-horizontal':
      return (
        <section className="lf-strip-card" style={lfVars}>
          <div className="lf-kicker-row">
            <span className="lf-kicker">INLINE LEAD STRIP · LINHA ÚNICA</span>
            <span className="lf-mono-badge">RESPONSIVO</span>
          </div>

          {result ? (
            renderSuccessBox(result, { compact: true })
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) => runValidatedSubmit(e, { requireObjetivo: true })}
            >
              <div className="lf-strip-grid">
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-st-nome`} className="lf-label">
                    Nome *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-st-nome`}
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-st-wa`} className="lf-label">
                    WhatsApp *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-st-wa`}
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                </div>

                <div className={`lf-field ${errors.objetivo ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-st-obj`} className="lf-label">
                    Objetivo *
                  </label>
                  <div className="lf-input-wrap">
                    <select
                      ref={objetivoRef}
                      id={`${uid}-st-obj`}
                      value={objetivo}
                      onChange={(e) => {
                        setObjetivo(e.target.value);
                        if (errors.objetivo) setErrors((p) => ({ ...p, objetivo: undefined }));
                      }}
                      className="lf-control lf-select"
                    >
                      <option value="">Objetivo</option>
                      {OBJETIVO_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="lf-strip-cta-cell">
                  <button type="submit" disabled={isSubmitting} className="lf-btn-primary">
                    {isSubmitting ? '...' : 'Solicitar →'}
                  </button>
                </div>
              </div>

              {(errors.nome || errors.whatsapp || errors.objetivo || errors.lgpd) && (
                <div className="lf-strip-errors" role="alert">
                  {errors.nome || errors.whatsapp || errors.objetivo || errors.lgpd}
                </div>
              )}

              <label htmlFor={`${uid}-st-lgpd`} className="lf-check-label">
                <input
                  ref={lgpdRef}
                  id={`${uid}-st-lgpd`}
                  type="checkbox"
                  checked={lgpd}
                  onChange={(e) => {
                    setLgpd(e.target.checked);
                    if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                  }}
                  className="lf-checkbox"
                />
                <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
              </label>
            </form>
          )}
        </section>
      );

    // 10. Formulário de Briefing com Janela de Atendimento
    case 'lead-briefing-turno':
    default:
      return (
        <section className="lf-card" style={lfVars}>
          <div className="lf-header">
            <div className="lf-kicker-row">
              <span className="lf-kicker">BRIEFING + JANELA DE ATENDIMENTO</span>
              <span className="lf-mono-badge tabular-nums">AGENDA DIRETA</span>
            </div>
            <h3 className="lf-title">Escolha o melhor horário para receber sua proposta</h3>
          </div>

          {result ? (
            renderSuccessBox(result)
          ) : (
            <form
              className="lf-form"
              noValidate
              onSubmit={(e) =>
                runValidatedSubmit(e, {
                  extras: [
                    ['Melhor turno', prefShift],
                    ['Prioridade', urgencyLevel],
                  ],
                })
              }
            >
              <div className="lf-grid-2">
                <div className="lf-scope-block">
                  <span className="lf-label">Turno preferencial</span>
                  <div className="lf-pills-wrap">
                    {SHIFT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPrefShift(opt.id)}
                        className={`lf-pill-btn tabular-nums ${prefShift === opt.id ? 'is-active' : ''}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lf-scope-block">
                  <span className="lf-label">Nível de urgência</span>
                  <div className="lf-pills-wrap">
                    {URGENCY_LEVELS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setUrgencyLevel(opt)}
                        className={`lf-pill-btn ${urgencyLevel === opt ? 'is-active' : ''}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lf-grid-2">
                <div className={`lf-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-br-nome`} className="lf-label">
                    Nome *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={nomeRef}
                      id={`${uid}-br-nome`}
                      type="text"
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        if (errors.nome) setErrors((p) => ({ ...p, nome: undefined }));
                      }}
                      className="lf-control"
                    />
                  </div>
                  {errors.nome && <span className="lf-error">{errors.nome}</span>}
                </div>

                <div className={`lf-field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <label htmlFor={`${uid}-br-wa`} className="lf-label">
                    WhatsApp *
                  </label>
                  <div className="lf-input-wrap">
                    <input
                      ref={whatsappRef}
                      id={`${uid}-br-wa`}
                      type="tel"
                      inputMode="tel"
                      placeholder="(61) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatPhoneMask(e.target.value));
                        if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                      }}
                      className="lf-control tabular-nums"
                    />
                  </div>
                  {errors.whatsapp && <span className="lf-error">{errors.whatsapp}</span>}
                </div>
              </div>

              <div className={`lf-check-block ${errors.lgpd ? 'has-error' : ''}`}>
                <label htmlFor={`${uid}-br-lgpd`} className="lf-check-label">
                  <input
                    ref={lgpdRef}
                    id={`${uid}-br-lgpd`}
                    type="checkbox"
                    checked={lgpd}
                    onChange={(e) => {
                      setLgpd(e.target.checked);
                      if (errors.lgpd) setErrors((p) => ({ ...p, lgpd: undefined }));
                    }}
                    className="lf-checkbox"
                  />
                  <span>Autorizo o contato pelo WhatsApp para receber minha proposta.</span>
                </label>
                {errors.lgpd && <span className="lf-error">{errors.lgpd}</span>}
              </div>

              <button type="submit" disabled={isSubmitting} className="lf-btn-primary lf-btn-full">
                {isSubmitting ? 'Agendando...' : 'Enviar briefing e janela para o WhatsApp'}
              </button>
            </form>
          )}
        </section>
      );
  }
};
