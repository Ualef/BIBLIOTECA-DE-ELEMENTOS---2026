# Raspadinha Acetinada Digital — Código & Análise de UI

Este documento reúne o **código completo e autocontido** da **Raspadinha Acetinada Digital** (com textura metálica escovada, traço contínuo, contador percentual ao vivo, auto-revelação e cupom copiável) e explica em detalhes tanto a **arquitetura técnica (HTML5 Canvas, Pointer Events e CSS)** quanto os **princípios de UI/UX** aplicados no componente.

---

## 1. Código Completo (HTML + CSS + JavaScript)

Basta colar este bloco em qualquer página. Ele não depende de bibliotecas externas, funciona tanto com mouse no computador quanto com toque no celular e já traz o botão de resetar a camada e copiar o cupom revelado.

```html
<!-- ==========================================================================
     RASPADINHA ACETINADA DIGITAL (CANVAS + TOUCH + AUTO-REVEAL)
     ========================================================================== -->
<div class="scratch-box-wrap">
  <!-- Cabeçalho com indicador de progresso e botão de reset -->
  <div class="scratch-header-row">
    <div class="scratch-title-meta">
      <span>Raspadinha Acetinada</span>
      <span class="scratch-progress-pill" id="scratchProgressLabel">0% raspado</span>
    </div>
    <button type="button" class="scratch-reset-btn" id="resetScratchBtn">Resetar camada</button>
  </div>

  <!-- Palco principal: camada de prêmio (fundo) + camada raspável (frente) -->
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

    <!-- Canvas em resolução 2x (720x304) para nitidez Retina/HiDPI -->
    <canvas id="scratchCanvas" width="720" height="304"></canvas>
  </section>
</div>

<style>
  /* 1. Propriedade tipada para animar o reflexo na borda após revelar */
  @property --angulo-reflexo {
    syntax: '<angle>';
    initial-value: 0deg;
    inherits: false;
  }

  @keyframes girar-reflexo {
    to {
      --angulo-reflexo: 360deg;
    }
  }

  /* 2. Container geral */
  .scratch-box-wrap {
    max-width: 440px;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #f4f4f5;
  }

  /* 3. Barra superior com progresso e ação de reset */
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
    color: #a1a1aa;
  }

  .scratch-progress-pill {
    font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    font-size: 11px;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #f4f4f5;
    transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
  }

  .scratch-progress-pill.done {
    background: rgba(34, 197, 94, 0.16);
    border-color: rgba(34, 197, 94, 0.38);
    color: #4ade80;
  }

  .scratch-reset-btn {
    font-family: inherit;
    font-size: 11.5px;
    color: #a1a1aa;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 8px;
    padding: 5px 10px;
    cursor: pointer;
    transition: color 0.15s ease, background-color 0.15s ease;
  }

  .scratch-reset-btn:hover {
    color: #f4f4f5;
    background: rgba(255, 255, 255, 0.1);
  }

  /* 4. Palco da raspadinha */
  .scratch-stage {
    position: relative;
    width: 100%;
    height: 152px;
    border-radius: 16px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.12), #141417 75%);
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: #f4f4f5;
    isolation: isolate;
    transition: box-shadow 0.35s ease, border-color 0.35s ease;
  }

  /* Borda especular ativada automaticamente ao concluir a raspagem */
  .scratch-stage.is-revealed {
    border-color: transparent;
    box-shadow: 0 14px 32px -12px rgba(0, 0, 0, 0.8);
  }

  .scratch-stage.is-revealed::before {
    content: "";
    position: absolute;
    inset: -1.5px;
    border-radius: inherit;
    padding: 1.5px;
    background: conic-gradient(
      from var(--angulo-reflexo),
      rgba(255, 255, 255, 0.08) 0%,
      rgba(255, 255, 255, 0.08) 74%,
      rgba(255, 255, 255, 0.85) 88%,
      rgba(255, 255, 255, 0.08) 100%
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
    animation: girar-reflexo 3.6s linear infinite;
  }

  /* 5. Camada interna de recompensa */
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
    color: #4ade80;
    background: rgba(34, 197, 94, 0.14);
    border: 1px solid rgba(34, 197, 94, 0.3);
    padding: 2px 9px;
    border-radius: 999px;
  }

  .scratch-prize strong {
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .scratch-coupon-btn {
    margin-top: 2px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    font-size: 11.5px;
    font-weight: 500;
    color: #f4f4f5;
    background: rgba(255, 255, 255, 0.07);
    border: 1px dashed rgba(255, 255, 255, 0.22);
    border-radius: 8px;
    padding: 5px 11px;
    cursor: pointer;
    transition: background-color 0.2s ease, transform 0.15s ease;
  }

  .scratch-coupon-btn:hover {
    background: rgba(255, 255, 255, 0.14);
    transform: translateY(-1px);
  }

  /* 6. Camada superior raspável (Canvas) */
  #scratchCanvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    cursor: grab;
    touch-action: none;
    transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  }

  #scratchCanvas:active {
    cursor: grabbing;
  }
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

      // 1. Gradiente metálico acetinado escuro
      ctx.globalCompositeOperation = 'source-over';
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#1f1f25');
      grad.addColorStop(0.28, '#2d2d36');
      grad.addColorStop(0.5, '#3b3b46');
      grad.addColorStop(0.72, '#2a2a32');
      grad.addColorStop(1, '#1c1c21');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Micro-textura escovada diagonal
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let i = -canvas.height; i < canvas.width + canvas.height; i += 8) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - canvas.height * 0.45, canvas.height);
        ctx.stroke();
      }

      // 3. Moldura interna sutil
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

      // 4. Tipografia instrucional nítida
      ctx.fillStyle = '#f4f4f5';
      ctx.font = '600 24px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Raspe aqui para revelar seu bônus', canvas.width / 2, canvas.height / 2 - 14);

      ctx.fillStyle = '#a1a1aa';
      ctx.font = '500 17px Inter, sans-serif';
      ctx.fillText('Deslize com o mouse ou o dedo', canvas.width / 2, canvas.height / 2 + 20);
    }

    function evaluateProgress() {
      if (isRevealed) return;
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      let sampled = 0;

      // Lê o canal Alpha a cada 8 pixels (32 bytes) para manter 60 FPS
      for (let i = 3; i < pixels.length; i += 32) {
        sampled++;
        if (pixels[i] < 128) transparent++;
      }

      const percent = Math.min(100, Math.round((transparent / sampled) * 100));
      if (progressLabel) {
        progressLabel.textContent = `${percent}% raspado`;
      }

      // Auto-revelação ao atingir 50% da área limpa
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
      } else {
        ctx.arc(point.x, point.y, 27, 0, Math.PI * 2);
      }
      ctx.stroke();
      lastPoint = point;

      strokeCounter++;
      if (strokeCounter % 6 === 0) {
        evaluateProgress();
      }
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
      navigator.clipboard?.writeText('VIP30');
      const label = this.querySelector('span');
      if (label) {
        label.textContent = 'Cupom VIP30 copiado!';
        setTimeout(() => {
          label.textContent = 'Cupom: VIP30';
        }, 1800);
      }
    });

    initScratchLayer();
  })();
</script>
```

---

## 2. Como o Código Funciona (Arquitetura Técnica)

### A. Superfície Acetinada em Resolução HiDPI (`720x304`)
Um erro comum em raspadinhas na web é criar o `<canvas>` com a mesma medida em pixels CSS do container (ex.: `$360 \times 152\text{px}$`), o que deixa o texto borrado em telas Retina/celulares.
* **Densidade Dobrada ($2\times$):** O `<canvas>` possui resolução interna de `$720 \times 304$`, enquanto o CSS o exibe em `$152\text{px}$` de altura. A função `getCanvasCoords` converte proporcionalmente a posição do ponteiro na tela para a matriz interna do Canvas.
* **Textura Metálica Procedural:** Em vez de carregar uma imagem externa (`.png` ou `.jpg`), o JavaScript desenha a tinta metálica em tempo real usando um `createLinearGradient` de $5$ paradas de cinza grafite combinado com dezenas de micro-linhas diagonais (`rgba(255, 255, 255, 0.04)`) espaçadas a cada $8\text{px}$, simulando alumínio escovado acetinado com $0\text{ KB}$ de download extra.

### B. Apagamento Contínuo com `destination-out` e Interpolação Linear
Quando o usuário desliza o dedo rapidamente, o navegador dispara eventos `pointermove` a cada poucos milímetros. Se desenhássemos apenas círculos isolados (`ctx.arc`) em cada ponto capturado, o rastro ficaria cheio de "bolinhas separadas".
* **Modo de Composição `destination-out`:** Transforma qualquer traço desenhado no Canvas em uma borracha transparente, revelando o HTML posicionado imediatamente abaixo (`.scratch-prize`).
* **Traço Contínuo (`moveTo` $\rightarrow$ `lineTo`):** O script armazena `lastPoint` e conecta cada coordenada à anterior com uma linha espessa (`lineWidth = 54`) de pontas arredondadas (`lineCap = 'round'`), criando um corte limpo e contínuo mesmo em gestos velozes.
* **Captura de Ponteiro (`setPointerCapture`):** Garante que, mesmo que o cursor ou o dedo saia ligeiramente para fora das bordas do cartão enquanto está pressionado, o movimento continue sendo rastreado até o usuário soltar (`pointerup`).

### C. Cálculo de Área Raspada a $60\text{ FPS}$ (Subamostragem de Pixels)
A matriz de `$720 \times 304$ possui $218.880\text{ pixels}$, totalizando $875.520\text{ bytes}$ no array `RGBA` retornado por `ctx.getImageData()`. Ler todos esses bytes a cada milímetro causaria engasgos em celulares intermediários.
* **Subamostragem Inteligente:** O loop avança de $32$ em $32$ posições no array (`i += 32`), inspecionando apenas o canal **Alpha** (opacidade) de $1$ a cada $8\text{ pixels}$ e apenas a cada $6$ eventos de movimento (`strokeCounter % 6 === 0`). Isso reduz a carga de CPU em mais de $95\%$ mantendo precisão estatística quase idêntica.

### D. Auto-Revelação e Transição para Borda Especular
Ao atingir `$50\%$` da área limpa:
1. O Canvas recebe `opacity: 0` com transição cúbica (`0.45s`) e `pointer-events: none`, liberando imediatamente o clique no botão do cupom abaixo dele.
2. A classe `.is-revealed` ativa o pseudo-elemento `::before` com `@property --angulo-reflexo` e `mask-composite: exclude`, acendendo uma borda luminosa giratória que celebra a conquista do prêmio.

---

## 3. Análise Detalhada de UI & Design

### 1. Gamificação e Efeito Curiosidade (Psicologia de Conversão)
Diferente de um banner estático que exibe um desconto passivamente, a raspadinha introduz **agência e recompensa variável**:
* **Micro-investimento motor:** O ato físico de deslizar o dedo ou o cursor cria senso de conquista (*Efeito IKEA* / *Efeito Dotação*). Quando o usuário "descobre" o cupom `VIP30` por conta própria, a taxa de memorização e uso do código no checkout sobe significativamente em comparação a um texto comum.

### 2. Ergonomia Tátil e Prevenção de Conflitos no Celular
Em dispositivos móveis, arrastar o dedo sobre um elemento pode acionar acidentalmente a rolagem vertical da página ou o gesto de "voltar" do navegador.
* **`touch-action: none`:** Aplicado diretamente no `#scratchCanvas`, instrui o navegador a entregar $100\%$ do gesto tátil ao script da raspadinha sem rolar a tela enquanto o dedo estiver dentro do cartão.
* **Cursores Semânticos (`grab` / `grabbing`):** No desktop, o cursor de mão aberta indica interatividade tátil imediata antes mesmo do primeiro clique, mudando para mão fechada durante o arraste.

### 3. Feedback Progressivo e Regra dos $50\%$ (Zero Frustração)
Obrigar o usuário a raspar $95\%$ ou $100\%$ de um cartão digital para liberar o prêmio gera irritação ao tentar limpar os cantinhos.
* **Contador ao vivo (`0% raspado`):** A pílula monoespaçada no topo responde instantaneamente ao movimento, confirmando que a interação está funcionando.
* **Limiar de $50\%$:** Assim que a metade central já foi revelada e o usuário consegue ler o prêmio, o sistema limpa automaticamente o restante da película metálica, entregando uma transição fluida e satisfatória.

### 4. Hierarquia Visual em 3 Estágios
* **Estágio 1 (Intacto):** Superfície acetinada escura com contraste controlado (`#2d2d36` $\rightarrow$ `#3b3b46`), destacando o convite em branco (`#f4f4f5`) e a instrução secundária em cinza neutro (`#a1a1aa`), integrando-se ao tema escuro sem parecer um elemento publicitário agressivo.
* **Estágio 2 (Durante a Raspagem):** A borda interna sutil (`14px` de recuo) delimita a área útil de raspagem enquanto o fundo radial escuro começa a surgir por baixo.
* **Estágio 3 (Revelado):** O selo verde esmeralda (`Prêmio desbloqueado`), o benefício em destaque (`+30 dias grátis · Pack VIP`), a borda especular animada e o botão tracejado de cópia rápida (`Cupom: VIP30`) guiam o olhar exatamente para a próxima ação de conversão.