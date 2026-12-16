# Ideias de Botões Criativos e Efeitos de Rolagem para o Design System

Todos os conceitos abaixo foram projetados para se integrar nativamente aos tokens do seu sistema (`#141417`, `#09090b`, `--glint-color-rgb`, `--border-thickness`) sem depender de frameworks pesados.

---

# Parte I · Botões Criativos

## 1. Botão "Segure para Confirmar" com Borda de Progresso (`Hold-to-Unlock`)

### Conceito & UI

Em vez de o gradiente cônico na borda girar em loop infinito, ele passa a funcionar como um **medidor de progresso real**. Quando o usuário pressiona e segura o botão (com mouse ou dedo), a borda luminosa preenche de `0%` a `100%` ao redor da pílula; ao completar, o botão dispara a ação e muda para o estado desbloqueado.

* **Por que combina com o sistema:** Usa exatamente a mesma técnica de `@property` + `conic-gradient` + `mask-composite: exclude` dos seus cards, mas transforma o reflexo decorativo em **gamificação funcional** (ótimo para liberar cupons VIP ou confirmar checkout sem cliques acidentais).

### Código Pronto

```html
<button class="btn-hold-confirm" type="button" id="btnHoldVip">
  <span class="hold-led" aria-hidden="true"></span>
  <span class="hold-label">Segure para liberar VIP</span>
</button>

<style>
  @property --hold-progress {
    syntax: '<percentage>';
    initial-value: 0%;
    inherits: false;
  }

  .btn-hold-confirm {
    --hold-progress: 0%;
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 14px 26px;
    border-radius: 999px;
    border: none;
    background: var(--comp-bg, #141417);
    color: var(--text-primary, #f4f4f5);
    font: 600 14px inherit;
    cursor: pointer;
    user-select: none;
    touch-action: none;
    isolation: isolate;
    transition: transform 0.2s ease, background-color 0.25s ease;
  }

  .btn-hold-confirm::before {
    content: "";
    position: absolute;
    inset: -1.5px;
    border-radius: inherit;
    padding: 1.5px;
    background: conic-gradient(
      from 0deg,
      rgba(var(--glint-color-rgb, 255, 255, 255), 0.95) var(--hold-progress),
      rgba(255, 255, 255, 0.1) var(--hold-progress)
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }

  .btn-hold-confirm:active {
    transform: scale(0.97);
  }

  .hold-led {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #52525b;
    transition: background-color 0.2s ease, box-shadow 0.2s ease;
  }

  .btn-hold-confirm.is-holding .hold-led {
    background: #facc15;
    box-shadow: 0 0 10px rgba(250, 204, 21, 0.8);
  }

  .btn-hold-confirm.is-unlocked {
    background: rgba(34, 197, 94, 0.14);
    color: #4ade80;
  }

  .btn-hold-confirm.is-unlocked .hold-led {
    background: #22c55e;
    box-shadow: 0 0 10px rgba(34, 197, 94, 0.9);
  }
</style>

<script>
  (() => {
    const btn = document.getElementById('btnHoldVip');
    const label = btn?.querySelector('.hold-label');
    if (!btn || !label) return;

    let rafId = null;
    let progress = 0;
    let holding = false;
    let unlocked = false;

    const tick = () => {
      if (unlocked) return;
      progress = holding ? Math.min(100, progress + 2.2) : Math.max(0, progress - 4);
      btn.style.setProperty('--hold-progress', `${progress}%`);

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

    const stop = () => {
      holding = false;
      btn.classList.remove('is-holding');
    };

    btn.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
  })();
</script>
```

---

## 2. Botão "Lanterna Especular" (`Cursor-Tracking Border Glint`)

### Conceito & UI

Ao passar o mouse perto ou sobre o botão, um ponto de luz radial acompanha exatamente a coordenada `(X, Y)` do cursor tanto na **borda** quanto em um brilho acetinado sutil na superfície interna — como uma lanterna deslizando sobre alumínio anodizado.

* **Por que combina com o sistema:** Evolui a técnica do `btn-reflexo`, trocando a rotação automática por resposta tátil direta ao ponteiro (ideal para barras de ferramentas, cards Bento ou CTAs secundários).

### Código Pronto

```html
<button class="btn-spotlight-edge" type="button">
  <span>Explorar arquitetura</span>
</button>

<style>
  .btn-spotlight-edge {
    --mx: 50%;
    --my: 50%;
    position: relative;
    padding: 13px 26px;
    border-radius: 12px;
    border: none;
    background:
      radial-gradient(110px circle at var(--mx) var(--my), rgba(var(--glint-color-rgb, 255, 255, 255), 0.08), transparent 70%),
      var(--comp-bg, #141417);
    color: var(--text-primary, #f4f4f5);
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
      rgba(var(--glint-color-rgb, 255, 255, 255), 0.9),
      rgba(255, 255, 255, 0.08) 75%
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }

  .btn-spotlight-edge:hover {
    transform: translateY(-1px);
  }
</style>

<script>
  document.querySelectorAll('.btn-spotlight-edge').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', `${e.clientX - r.left}px`);
      btn.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
</script>
```

---

## 3. Botão Interruptor Mecânico 3D (`Tactile Anodized Keycap`)

### Conceito & UI

Inspirado em sintetizadores de hardware e na extrusão 3D do selo de **Garantia de 7 Dias**, este botão possui uma base metálica usinada (`box-shadow` sólido) que **afunda fisicamente** ao ser clicado, acompanhado por um micro-LED que acende.

* **Por que combina com o sistema:** Dialoga diretamente com o fundo `.bg-anodized-grain` (textura fosca granulada) e com a estética industrial escura.

### Código Pronto

```html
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
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: linear-gradient(180deg, #1e1e24 0%, #141417 100%);
    color: #f4f4f5;
    font: 600 13.5px inherit;
    cursor: pointer;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.16),
      0 5px 0 #070709,
      0 10px 20px rgba(0, 0, 0, 0.65);
    transition: transform 0.1s ease, box-shadow 0.1s ease, border-color 0.2s ease;
  }

  .btn-tactile-key:hover {
    border-color: rgba(255, 255, 255, 0.26);
  }

  .btn-tactile-key:active {
    transform: translateY(4px);
    box-shadow:
      inset 0 1px 2px rgba(0, 0, 0, 0.6),
      0 1px 0 #070709,
      0 3px 8px rgba(0, 0, 0, 0.5);
  }

  .key-indicator {
    width: 6px;
    height: 14px;
    border-radius: 99px;
    background: #3f3f46;
    transition: background-color 0.2s ease, box-shadow 0.2s ease;
  }

  .btn-tactile-key:hover .key-indicator,
  .btn-tactile-key.is-on .key-indicator {
    background: #22c55e;
    box-shadow: 0 0 10px rgba(34, 197, 94, 0.85);
  }
</style>
```

---

## 4. Botão Rolagem Cinética (`Kinetic Dual-Label Roll`)

### Conceito & UI

Um botão minimalista em formato pílula onde, ao passar o mouse, o texto principal desliza verticalmente para cima e desaparece enquanto uma **segunda frase de reforço ou urgência** sobe por baixo (ex.: `"Garantir acesso"` → `"Liberar agora →"`).

* **Por que combina com o sistema:** Zero JavaScript necessário, micro-interação de alta conversão para o Header ou Footer Split.

### Código Pronto

```html
<button class="btn-kinetic-roll" type="button">
  <span class="roll-viewport">
    <span class="roll-primary">Garantir acesso</span>
    <span class="roll-secondary" aria-hidden="true">Liberar agora →</span>
  </span>
</button>

<style>
  @property --angulo-reflexo {
    syntax: '<angle>';
    initial-value: 0deg;
    inherits: false;
  }

  .btn-kinetic-roll {
    position: relative;
    padding: 13px 28px;
    border-radius: 999px;
    border: none;
    background: var(--comp-bg, #141417);
    color: #f4f4f5;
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
  }

  .roll-secondary {
    position: absolute;
    inset: 0;
    transform: translateY(115%);
    color: #ffffff;
  }

  .btn-kinetic-roll:hover .roll-primary {
    transform: translateY(-115%);
  }

  .btn-kinetic-roll:hover .roll-secondary {
    transform: translateY(0%);
  }
</style>
```

---

## 5. Botão "Deslize para Desbloquear" (`Slide-to-Action Track`)

### Conceito & UI

Um trilho escuro em formato pílula com um manipulador brilhante (`puck`) na esquerda. O usuário arrasta o manipulador até o final direito para confirmar uma ação importante (excelente no celular para substituir botões de compra comuns).

* **Por que combina com o sistema:** Reaproveita exatamente a mesma lógica de `Pointer Events` (`setPointerCapture` + `touch-action: none`) da **Raspadinha Acetinada**, além da estética de cápsula do **Dock Mobile**.

### Código Pronto

```html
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
    border-radius: 999px;
    background: var(--comp-bg, #141417);
    border: 1px solid rgba(255, 255, 255, 0.12);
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
    color: #a1a1aa;
    pointer-events: none;
    transition: opacity 0.2s ease;
  }

  .slide-puck {
    position: relative;
    z-index: 2;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: #f4f4f5;
    color: #09090b;
    font-weight: 700;
    display: grid;
    place-items: center;
    cursor: grab;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6);
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease;
  }

  .slide-action-track.is-dragging .slide-puck {
    transition: none;
    cursor: grabbing;
  }

  .slide-action-track.is-done {
    border-color: rgba(34, 197, 94, 0.45);
    background: rgba(34, 197, 94, 0.12);
  }

  .slide-action-track.is-done .slide-puck {
    background: #22c55e;
    color: #052e16;
  }

  .slide-action-track.is-done .slide-track-label {
    padding-left: 0;
    color: #4ade80;
    font-weight: 600;
  }
</style>

<script>
  (() => {
    const track = document.getElementById('slideTrack');
    const puck = document.getElementById('slidePuck');
    const label = track?.querySelector('.slide-track-label');
    if (!track || !puck || !label) return;

    let dragging = false;
    let startX = 0;
    let currentX = 0;
    let done = false;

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
      puck.style.transform = `translateX(${currentX}px)`;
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
        puck.style.transform = `translateX(${max}px)`;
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
</script>
```

---

## 6. Botão Mira Técnica (`Corner-Bracket Reticle Button`)

### Conceito & UI

Um botão de estética de engenharia de precisão com **4 cantoneiras metálicas** nos vértices que se expandem para fora no `:hover` enquanto o fundo ganha destaque sutil.

* **Por que combina com o sistema:** Harmoniza perfeitamente com os rótulos em `JetBrains Mono` (`01 · Arquitetura Bento`) e dá uma opção mais geométrica/quadrada ao lado das pílulas arredondadas.

### Código Pronto

```html
<button class="btn-reticle" type="button">
  <span class="reticle-corners" aria-hidden="true"></span>
  <span>Inspecionar Tokens</span>
</button>

<style>
  .btn-reticle {
    position: relative;
    padding: 13px 26px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: var(--comp-bg, #141417);
    color: #f4f4f5;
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
    border-color: rgba(var(--glint-color-rgb, 255, 255, 255), 0.75);
    border-style: solid;
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    pointer-events: none;
  }

  .btn-reticle::before { top: -1px; left: -1px; border-width: 1.5px 0 0 1.5px; }
  .btn-reticle::after { top: -1px; right: -1px; border-width: 1.5px 1.5px 0 0; }
  .reticle-corners::before { bottom: -1px; left: -1px; border-width: 0 0 1.5px 1.5px; }
  .reticle-corners::after { bottom: -1px; right: -1px; border-width: 0 1.5px 1.5px 0; }

  .btn-reticle:hover {
    background: #1b1b20;
    border-color: rgba(255, 255, 255, 0.2);
  }

  .btn-reticle:hover::before { transform: translate(-3px, -3px); }
  .btn-reticle:hover::after { transform: translate(3px, -3px); }
  .btn-reticle:hover .reticle-corners::before { transform: translate(-3px, 3px); }
  .btn-reticle:hover .reticle-corners::after { transform: translate(3px, 3px); }
</style>
```

---
---

# Parte II · Ideias de Rolagem da Página (`Scroll Experience`)

## 1. Rolagem Suave com Inércia (`Lenis Smooth Scroll` — Base Física)

### Conceito & UI

O efeito de rolagem suave com física e inércia (*momentum scrolling*) usado em sites de design e arquitetura de alto padrão é feito com a biblioteca leve **Lenis**. Ele substitui a rolagem travada padrão do navegador por uma curva exponencial fluida e sincronizada com a taxa de atualização da tela (`60fps` / `120fps`).

### Passo 1: Importar a Biblioteca (CDN)

Cole as linhas abaixo dentro da tag `<head>` do seu arquivo HTML para carregar os estilos base e o script do Lenis:

```html
<!-- Estilos base do Lenis -->
<link rel="stylesheet" href="https://unpkg.com/lenis@1.1.18/dist/lenis.css">

<!-- Biblioteca JavaScript do Lenis -->
<script src="https://unpkg.com/lenis@1.1.18/dist/lenis.min.js"></script>
```

### Passo 2: Adicionar o CSS Recomendado

No seu arquivo `.css` ou dentro de uma tag `<style>`, adicione as regras abaixo para garantir que o comportamento nativo do navegador não entre em conflito com o cálculo de inércia do Lenis:

```css
html.lenis, html.lenis body {
  height: auto;
}

.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}

.lenis.lenis-smooth [data-lenis-prevent] {
  overscroll-behavior: contain;
}

.lenis.lenis-stopped {
  overflow: hidden;
}
```

### Passo 3: Inicializar via JavaScript

Antes de fechar a tag `</body>`, adicione o script que inicia o motor de rolagem, define a suavidade (curva exponencial) e faz os links de menu (`#secao` e o **Dock Mobile**) deslizarem suavemente até o alvo:

```html
<script>
  // 1. Inicializa o Lenis com calibração de inércia
  const lenis = new Lenis({
    duration: 1.4, // Tempo da inércia em segundos (quanto maior, mais suave e "pesado")
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Curva de desaceleração exponencial
    smoothWheel: true, // Ativa suavização no scroll do mouse
    wheelMultiplier: 1, // Velocidade da roda do mouse
    touchMultiplier: 1.5 // Sensibilidade no touch (celulares/tablets)
  });

  // 2. Loop de atualização contínua a 60fps/120fps
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // 3. Intercepta cliques em links internos (#ancoras) para rolar suavemente
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          lenis.scrollTo(targetElement, {
            offset: -60, // Compensação para menus fixos no topo (em pixels)
            duration: 1.4
          });
        }
      }
    });
  });
</script>
```

### Dicas de Ajuste Fino

* **Mais leve ou mais pesado?** Altere o valor `duration: 1.4`. Valores entre `1.0` e `1.2` deixam a rolagem mais ágil; valores entre `1.5` e `1.8` deixam mais lenta e cinematográfica.
* **Pausar a rolagem ao abrir um modal:** Sempre que abrir um popup ou menu tela cheia, chame `lenis.stop()`. Quando fechar, chame `lenis.start()`.
* **Ignorar o efeito em caixas internas:** Se você tiver uma caixa de texto ou menu lateral com barra de rolagem própria (como `.code-box`), adicione o atributo `data-lenis-prevent` na `<div>` dela para que a rolagem interna funcione normalmente.

---

## 2. Reflexo na Borda Reativo à Velocidade do Scroll (`Velocity-Reactive Glint`)

### Conceito & UI

Conecta diretamente o motor físico do **Lenis** às bordas especulares do seu Design System: quando a página está parada, o feixe de luz gira suavemente no ritmo padrão (`3.6s`). Quando o usuário rola a página rapidamente, a **velocidade do scroll acelera o giro do reflexo** em todos os cards, botões e na navbar, desacelerando de volta quando a página para.

* **Por que combina com o sistema:** Cria uma sensação física de "dínamo" — a página responde energeticamente ao impulso do dedo ou do mouse sem poluir o layout.

### Código Pronto

```html
<script>
  // Requer a instância `lenis` criada no Passo 1
  if (typeof lenis !== 'undefined') {
    let targetBoost = 0;
    let currentBoost = 0;

    lenis.on('scroll', ({ velocity }) => {
      // Converte a velocidade do scroll em impulso extra de ângulo
      targetBoost = Math.min(8, Math.abs(velocity) * 0.22);
    });

    const updateSpecularVelocity = () => {
      // Suaviza o retorno à velocidade normal (amortecimento)
      currentBoost += (targetBoost - currentBoost) * 0.1;
      targetBoost *= 0.9;

      // Acelera proporcionalmente a duração base do reflexo
      const baseDuration = 3.6;
      const dynamicDuration = Math.max(0.85, baseDuration / (1 + currentBoost));
      document.documentElement.style.setProperty('--glint-duration', `${dynamicDuration.toFixed(2)}s`);

      requestAnimationFrame(updateSpecularVelocity);
    };

    requestAnimationFrame(updateSpecularVelocity);
  }
</script>
```

---

## 3. Barra de Progresso de Leitura Especular (`Specular Top Progress`)

### Conceito & UI

Um filete ultrafino (`2px`) fixado no topo absoluto da janela (`top: 0`) que preenche da esquerda para a direita indicando exatamente quanto da página já foi lido, finalizado com uma **ponta luminosa** na cor `--glint-color-rgb`.

* **Por que combina com o sistema:** Discreto, elegante e ajuda o usuário a perceber a extensão da landing page mesmo quando a Navbar retrátil encolhe.

### Código Pronto

```html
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
    background: rgba(255, 255, 255, 0.05);
    z-index: 90;
    pointer-events: none;
  }

  .scroll-specular-fill {
    display: block;
    height: 100%;
    width: 100%;
    transform-origin: left center;
    transform: scaleX(0);
    background: linear-gradient(
      90deg,
      rgba(var(--glint-color-rgb, 255, 255, 255), 0.18) 0%,
      rgba(var(--glint-color-rgb, 255, 255, 255), 0.95) 100%
    );
    box-shadow: 0 0 12px rgba(var(--glint-color-rgb, 255, 255, 255), 0.65);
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
      fill.style.transform = `scaleX(${progress})`;
    };

    window.addEventListener('scroll', updateBar, { passive: true });
    window.addEventListener('resize', updateBar, { passive: true });
    updateBar();
  })();
</script>
```

---

## 4. Revelação Cinematográfica com Desfoque (`Blur-to-Sharp Stagger Reveal`)

### Conceito & UI

Conforme o usuário desce a página, os cards Bento, depoimentos e blocos de oferta emergem suavemente de um estado levemente desfocado e deslocado (`translateY(24px) + blur(6px)`) até entrarem em foco nítido, com atraso escalonado (*stagger*) entre itens vizinhos.

* **Por que combina com o sistema:** Complementa a inércia do **Lenis** dando peso visual à entrada de cada seção sem precisar de bibliotecas externas de scroll.

### Código Pronto

```html
<!-- Basta adicionar data-reveal aos cards ou títulos que deseja animar -->
<div class="bento-card" data-reveal style="--reveal-delay: 0ms;">Card 01</div>
<div class="bento-card" data-reveal style="--reveal-delay: 90ms;">Card 02</div>
<div class="bento-card" data-reveal style="--reveal-delay: 180ms;">Card 03</div>

<style>
  [data-reveal] {
    opacity: 0;
    transform: translateY(24px) scale(0.985);
    filter: blur(6px);
    transition:
      opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.7s cubic-bezier(0.22, 1, 0.36, 1),
      filter 0.7s cubic-bezier(0.22, 1, 0.36, 1);
    transition-delay: var(--reveal-delay, 0ms);
    will-change: opacity, transform, filter;
  }

  [data-reveal].is-visible {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-reveal] {
      opacity: 1;
      transform: none;
      filter: none;
      transition: none;
    }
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
</script>
```

---

## 5. Galeria Horizontal Guiada por Rolagem Vertical (`Sticky Horizontal Track`)

### Conceito & UI

Uma seção alta (`260vh`) trava o quadro na tela (`position: sticky; top: 0; height: 100vh`) e converte a rolagem vertical do usuário em um **deslizamento horizontal fluido** de cards escuros com borda especular. Ideal para apresentar etapas de um método, módulos de curso ou cases sem alongar excessivamente a página.

* **Por que combina com o sistema:** No celular (`<= 768px`), converte-se automaticamente em um carrossel horizontal nativo com `scroll-snap` para manter a fluidez no toque.

### Código Pronto

```html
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
        <p>Superfícies em #141417 com contraste calibrado para leitura prolongada.</p>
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
  .h-scroll-section {
    position: relative;
    height: 260vh;
  }

  .h-scroll-sticky {
    position: sticky;
    top: 0;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 28px;
    overflow: hidden;
  }

  .h-scroll-header h2 {
    margin: 4px 0 0;
    font-size: clamp(22px, 3.2vw, 30px);
    color: #f4f4f5;
  }

  .h-scroll-track {
    display: flex;
    gap: 18px;
    will-change: transform;
  }

  .h-scroll-card {
    flex: 0 0 320px;
    padding: 24px;
    border-radius: 18px;
    background: var(--comp-bg, #141417);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #f4f4f5;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .h-scroll-card span {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    color: #a1a1aa;
  }

  .h-scroll-card p {
    margin: 0;
    font-size: 13.5px;
    color: #a1a1aa;
    line-height: 1.55;
  }

  @media (max-width: 768px) {
    .h-scroll-section {
      height: auto;
      padding: 32px 0;
    }
    .h-scroll-sticky {
      position: static;
      height: auto;
    }
    .h-scroll-track {
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      padding-bottom: 12px;
    }
    .h-scroll-card {
      flex: 0 0 82%;
      scroll-snap-align: start;
    }
  }
</style>

<script>
  (() => {
    const section = document.getElementById('hScrollSection');
    const track = document.getElementById('hScrollTrack');
    if (!section || !track) return;

    const updateHorizontalScroll = () => {
      if (window.innerWidth <= 768) {
        track.style.transform = '';
        return;
      }
      const rect = section.getBoundingClientRect();
      const scrollableDistance = section.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 0) return;

      const progress = Math.min(1, Math.max(0, -rect.top / scrollableDistance));
      const maxTranslate = Math.max(0, track.scrollWidth - section.clientWidth);
      track.style.transform = `translate3d(${(-progress * maxTranslate).toFixed(1)}px, 0, 0)`;
    };

    window.addEventListener('scroll', updateHorizontalScroll, { passive: true });
    window.addEventListener('resize', updateHorizontalScroll, { passive: true });
    updateHorizontalScroll();
  })();
</script>
```

---

## 6. Botão "Voltar ao Topo" com Anel de Progresso (`Scroll-to-Top Ring`)

### Conceito & UI

Um botão circular flutuante no canto inferior esquerdo que surge suavemente após o usuário rolar `320px`. A borda ao redor dele preenche em tempo real de `0%` a `100%` conforme a posição da página, e ao clicar ele desliza suavemente de volta ao topo usando `lenis.scrollTo(0)` (com fallback nativo).

* **Por que combina com o sistema:** Usa a mesma arquitetura de `conic-gradient` + `mask-composite` do restante do kit e posiciona-se no lado oposto ao widget do WhatsApp (`left: 20px`), mantendo simetria visual.

### Código Pronto

```html
<button type="button" class="scroll-top-ring" id="scrollTopRing" aria-label="Voltar ao topo">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
    <path d="M12 19V5"/>
    <path d="m5 12 7-7 7 7"/>
  </svg>
</button>

<style>
  .scroll-top-ring {
    --scroll-pct: 0%;
    position: fixed;
    left: 20px;
    bottom: 20px;
    z-index: 60;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: none;
    background: var(--comp-bg, #141417);
    color: #f4f4f5;
    display: grid;
    place-items: center;
    cursor: pointer;
    isolation: isolate;
    opacity: 0;
    transform: translateY(14px) scale(0.92);
    pointer-events: none;
    box-shadow: 0 14px 30px -8px rgba(0, 0, 0, 0.8);
    transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .scroll-top-ring.is-visible {
    opacity: 1;
    transform: translateY(0) scale(1);
    pointer-events: auto;
  }

  .scroll-top-ring::before {
    content: "";
    position: absolute;
    inset: -1.5px;
    border-radius: inherit;
    padding: 1.5px;
    background: conic-gradient(
      from 0deg,
      rgba(var(--glint-color-rgb, 255, 255, 255), 0.92) var(--scroll-pct),
      rgba(255, 255, 255, 0.1) var(--scroll-pct)
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }

  .scroll-top-ring:hover {
    transform: translateY(-2px);
  }

  @media (max-width: 768px) {
    .scroll-top-ring {
      left: 16px;
      bottom: calc(84px + env(safe-area-inset-bottom, 0px));
    }
  }
</style>

<script>
  (() => {
    const btn = document.getElementById('scrollTopRing');
    if (!btn) return;

    const syncRing = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      btn.style.setProperty('--scroll-pct', `${pct.toFixed(1)}%`);
      btn.classList.toggle('is-visible', window.scrollY > 320);
    };

    btn.addEventListener('click', () => {
      if (typeof lenis !== 'undefined') {
        lenis.scrollTo(0, { duration: 1.4 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    window.addEventListener('scroll', syncRing, { passive: true });
    syncRing();
  })();
</script>
```