import React, { useEffect } from 'react';

interface CodeInspectorModalProps {
  open: boolean;
  title: string;
  code: string;
  onClose: () => void;
  onCopy: () => void;
}

export const CodeInspectorModal: React.FC<CodeInspectorModalProps> = ({
  open,
  title,
  code,
  onClose,
  onCopy,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="code-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[700px] max-h-[85vh] bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-[18px] flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <h3 id="code-modal-title" className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {title}
          </h3>
          <div className="inline-flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCopy}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer"
            >
              Copiar código
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
        <div className="p-4 overflow-auto bg-[var(--page-bg)]">
          <pre className="font-['JetBrains_Mono',monospace] text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre overflow-x-auto">
            {code}
          </pre>
        </div>
      </div>
    </div>
  );
};
