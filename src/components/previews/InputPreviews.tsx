import React, { useRef, useState } from 'react';
import { copyToClipboard } from '../../utils/codeGenerator';

interface InputPreviewProps {
  templateKey: string;
  onToast: (msg: string) => void;
}

const SELECT_OPTIONS = [
  'Ambiente: Produção',
  'Ambiente: Homologação',
  'Ambiente: Desenvolvimento',
];

export const InputPreview: React.FC<InputPreviewProps> = ({ templateKey, onToast }) => {
  const [email, setEmail] = useState('');
  const [showToken, setShowToken] = useState(false);
  const tokenVal = 'sk_live_98a7f6c4d2e1b0';

  const [otp, setOtp] = useState<string[]>(['4', '8', '', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [tags, setTags] = useState<string[]>(['Design', 'UI Kit']);
  const [tagDraft, setTagDraft] = useState('');

  const [selectOpen, setSelectOpen] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState(SELECT_OPTIONS[0]);

  const [sliderVal, setSliderVal] = useState(72);

  const handleOtpChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = clean;
    setOtp(next);
    if (clean && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, i) => {
      next[i] = ch;
    });
    setOtp(next);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
    onToast('Código OTP colado!');
  };

  switch (templateKey) {
    case 'reflexo-input':
      return (
        <form
          className="input-reflexo-wrap"
          onSubmit={(e) => {
            e.preventDefault();
            onToast(`E-mail inscrito: ${email || 'seu@email.com'}`);
            setEmail('');
          }}
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-reflexo-field"
            placeholder="seu@email.com"
            required
          />
          <button type="submit" className="input-reflexo-btn">
            Assinar
          </button>
        </form>
      );

    case 'liquid-input':
      return (
        <div className="input-liquid-glass">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input type="text" placeholder="Buscar no sistema..." aria-label="Buscar no sistema" />
        </div>
      );

    case 'floating-input':
      return (
        <div className="floating-field">
          <input type="text" className="floating-input" placeholder=" " aria-label="Nome completo" />
          <label className="floating-label">Nome completo</label>
        </div>
      );

    case 'command-input':
      return (
        <div className="command-input-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input type="text" placeholder="Ir para..." aria-label="Busca rápida" />
          <kbd className="kbd-shortcut">⌘ K</kbd>
        </div>
      );

    case 'token-input':
      return (
        <div className="token-input-box">
          <input
            type={showToken ? 'text' : 'password'}
            value={tokenVal}
            readOnly
            aria-label="Chave de API"
          />
          <button
            type="button"
            className="icon-action-btn"
            title={showToken ? 'Ocultar' : 'Mostrar'}
            aria-label={showToken ? 'Ocultar chave' : 'Mostrar chave'}
            onClick={() => setShowToken((s) => !s)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
          <button
            type="button"
            className="icon-action-btn"
            title="Copiar chave"
            aria-label="Copiar chave"
            onClick={async () => {
              await copyToClipboard(tokenVal);
              onToast('Token de API copiado!');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect width="14" height="14" x="8" y="8" rx="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          </button>
        </div>
      );

    case 'otp-input':
      return (
        <div className="otp-group" aria-label="Código de verificação">
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                otpRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              placeholder="•"
              aria-label={`Dígito ${idx + 1}`}
              className="otp-digit tabular-nums"
              onChange={(e) => handleOtpChange(idx, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
              onPaste={handleOtpPaste}
            />
          ))}
        </div>
      );

    case 'tags-input':
      return (
        <div className="tags-input-box">
          {tags.map((tag, i) => (
            <span key={`${tag}-${i}`} className="tag-chip">
              {tag}
              <button
                type="button"
                aria-label={`Remover ${tag}`}
                onClick={() => setTags((prev) => prev.filter((_, idx) => idx !== i))}
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="text"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            placeholder="+ Tag (Enter)"
            aria-label="Adicionar tag"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && tagDraft.trim()) {
                e.preventDefault();
                setTags((prev) => [...prev, tagDraft.trim()]);
                setTagDraft('');
              } else if (e.key === 'Backspace' && !tagDraft && tags.length > 0) {
                setTags((prev) => prev.slice(0, -1));
              }
            }}
          />
        </div>
      );

    case 'select-input':
      return (
        <div className={`custom-select ${selectOpen ? 'open' : ''}`}>
          <button
            type="button"
            className="select-trigger"
            aria-expanded={selectOpen}
            onClick={() => setSelectOpen((o) => !o)}
          >
            <span>{selectedOpt}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {selectOpen && (
            <div className="select-menu" role="listbox">
              {SELECT_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`select-option ${selectedOpt === opt ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedOpt(opt);
                    setSelectOpen(false);
                    onToast(`Selecionado: ${opt}`);
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      );

    case 'slider-input':
      return (
        <div className="slider-widget">
          <div className="slider-head">
            <span>Intensidade do brilho</span>
            <span className="slider-val-pill tabular-nums">{sliderVal}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="specular-range"
            style={{
              background: `linear-gradient(90deg, var(--text-primary) ${sliderVal}%, var(--surface-2) ${sliderVal}%)`,
            }}
            aria-label="Intensidade do brilho"
          />
        </div>
      );

    default:
      return null;
  }
};
