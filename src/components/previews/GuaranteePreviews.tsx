import React, { useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface GuaranteePreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

export const GuaranteePreview: React.FC<GuaranteePreviewProps> = ({
  templateKey,
  config,
  onToast,
}) => {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [flipped, setFlipped] = useState(false);

  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4s';
  const maxTilt = intensity === 'strong' ? 17 : intensity === 'subtle' ? 8 : 13;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = zoneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * maxTilt * 2).toFixed(2)),
      ry: Number((x * maxTilt * 2).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  switch (templateKey) {
    // 1. Garantia de 7 Dias 3D Prata Flutuante (Blueprint exato)
    case 'g7-silver-floating':
      return (
        <section
          className="g7-floating-unit"
          aria-label="Garantia incondicional de 7 dias"
          style={{ ['--g7-spd' as string]: speed }}
        >
          <div
            ref={zoneRef}
            className="g7-3d-zone"
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
          >
            <div className="g7-levitate-rig">
              <div
                className="g7-text-3d"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <span className="g7-layer g7-depth-5" aria-hidden="true">7 DIAS</span>
                <span className="g7-layer g7-depth-4" aria-hidden="true">7 DIAS</span>
                <span className="g7-layer g7-depth-3" aria-hidden="true">7 DIAS</span>
                <span className="g7-layer g7-depth-2" aria-hidden="true">7 DIAS</span>
                <span className="g7-layer g7-depth-1" aria-hidden="true">7 DIAS</span>
                <span className="g7-layer g7-face">7 DIAS</span>
              </div>
            </div>
            <div className="g7-floor-shadow" aria-hidden="true" />
          </div>

          <span className="g7-eyebrow">GARANTIA INCONDICIONAL</span>
          <h4 className="g7-title">Garantia blindada de 7 dias</h4>
          <p className="g7-desc">
            Teste todo o acesso com risco zero. Se não for o que esperava, devolvemos 100% do seu investimento em até 7 dias.
          </p>
        </section>
      );

    // 2. Garantia Blindada 30 Dias 3D Ouro Metálico 24k
    case 'g7-gold-30days':
      return (
        <section
          className="g7-floating-unit is-gold"
          aria-label="Garantia blindada de 30 dias"
          style={{ ['--g7-spd' as string]: speed }}
        >
          <div
            ref={zoneRef}
            className="g7-3d-zone"
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
          >
            <div className="g7-levitate-rig">
              <div
                className="g7-text-3d is-gold"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <span className="g7-layer g7-depth-5" aria-hidden="true">30 DIAS</span>
                <span className="g7-layer g7-depth-4" aria-hidden="true">30 DIAS</span>
                <span className="g7-layer g7-depth-3" aria-hidden="true">30 DIAS</span>
                <span className="g7-layer g7-depth-2" aria-hidden="true">30 DIAS</span>
                <span className="g7-layer g7-depth-1" aria-hidden="true">30 DIAS</span>
                <span className="g7-layer g7-face is-gold">30 DIAS</span>
              </div>
            </div>
            <div className="g7-floor-shadow" aria-hidden="true" />
          </div>

          <span className="g7-eyebrow">PROTEÇÃO ESTENDIDA</span>
          <h4 className="g7-title">30 dias para validar na prática</h4>
          <p className="g7-desc">
            Aplique o método completo por um mês inteiro. Se não enxergar retorno claro, reembolsamos sem burocracia.
          </p>
        </section>
      );

    // 3. Escudo Liquid Glass 3D Flutuante (Risco Zero)
    case 'g7-liquid-shield':
      return (
        <section
          className="g7-floating-unit"
          aria-label="Escudo Liquid Glass de Risco Zero"
          style={{ ['--g7-spd' as string]: speed }}
        >
          <div
            ref={zoneRef}
            className="g7-3d-zone"
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
          >
            <div className="g7-levitate-rig">
              <div
                className="g-shield-3d"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <div className="g-shield-glass-body">
                  <svg
                    className="g-shield-svg"
                    viewBox="0 0 64 74"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M32 4L8 14v20c0 17.5 10.4 30.8 24 36 13.6-5.2 24-18.5 24-36V14L32 4Z"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      fill="rgba(255,255,255,0.06)"
                    />
                    <path
                      d="M22 36.5 29 43.5 43 29"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="g-shield-badge">7D</span>
                </div>
              </div>
            </div>
            <div className="g7-floor-shadow" aria-hidden="true" />
          </div>

          <span className="g7-eyebrow">SELO LIQUID GLASS 3D</span>
          <h4 className="g7-title">Risco zero na sua contratação</h4>
          <p className="g7-desc">
            Compra protegida com reembolso automático em 1 clique direto pela plataforma dentro do prazo legal.
          </p>
        </section>
      );

    // 4. Garantia 14 Dias Titânio Black + Feixe Especular Contínuo
    case 'g7-14days-titanium':
      return (
        <section
          className="g7-floating-unit"
          aria-label="Garantia de 14 dias Titânio"
          style={{ ['--g7-spd' as string]: speed }}
        >
          <div
            ref={zoneRef}
            className="g7-3d-zone"
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
          >
            <div className="g7-levitate-rig">
              <div
                className="g-titanium-emblem"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <span className="g-titanium-num">14</span>
                <div className="g-titanium-meta">
                  <strong>DIAS</strong>
                  <span>GARANTIDO</span>
                </div>
              </div>
            </div>
            <div className="g7-floor-shadow" aria-hidden="true" />
          </div>

          <span className="g7-eyebrow">GARANTIA TITÂNIO</span>
          <h4 className="g7-title">14 dias de teste irrestrito</h4>
          <p className="g7-desc">
            Duas semanas completas para explorar templates, fluxos e suporte prioritário sem nenhum risco financeiro.
          </p>
        </section>
      );

    // 5. Medalhão 3D Reembolso 100% Giratório (Clique para Ver Termo)
    case 'g7-instant-refund-coin':
      return (
        <section
          className="g7-floating-unit"
          aria-label="Selo 3D de Reembolso 100%"
          style={{ ['--g7-spd' as string]: speed }}
        >
          <div
            ref={zoneRef}
            className="g7-3d-zone"
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
          >
            <div className="g7-levitate-rig">
              <button
                type="button"
                className={`g-coin-3d ${flipped ? 'is-flipped' : ''}`}
                aria-pressed={flipped}
                onClick={() => {
                  const next = !flipped;
                  setFlipped(next);
                  onToast(next ? 'Verso do selo: Reembolso em 1 clique!' : 'Frente do selo 3D');
                }}
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${flipped ? 180 + tilt.ry : tilt.ry}deg)`,
                }}
              >
                <span className="g-coin-face is-front">
                  <strong>100%</strong>
                  <span>REEMBOLSO</span>
                </span>
                <span className="g-coin-face is-back">
                  <strong>SEM LETRA MIÚDA</strong>
                  <span>Pix ou estorno em 24h úteis</span>
                </span>
              </button>
            </div>
            <div className="g7-floor-shadow" aria-hidden="true" />
          </div>

          <span className="g7-eyebrow">CLIQUE NO MEDALHÃO 3D</span>
          <h4 className="g7-title">Reembolso imediato e transparente</h4>
          <p className="g7-desc">
            Toque no selo para conferir a cláusula de devolução integral — sem ligações, formulários ou perguntas.
          </p>
        </section>
      );

    default:
      return null;
  }
};
