# Dock Flutuante Mobile com Borda Especular — Código & Análise de UI

Este documento reúne o **código completo e autocontido** do componente exibido na imagem e explica em detalhes tanto a **arquitetura técnica (HTML, CSS e JavaScript)** quanto os **princípios de UI/UX** que tornam essa barra de navegação intuitiva e sofisticada.

---

## 1. Código Completo (HTML + CSS + JavaScript)

Basta colar este bloco no seu projeto. Ele já está configurado para aparecer **apenas em telas de celular** (até `768px` de largura) e sincronizar automaticamente o ícone ativo conforme o usuário rola a página.

```html
<!-- ==========================================================================
     DOCK FLUTUANTE INFERIOR (EXCLUSIVO PARA CELULAR)
     ========================================================================== -->
<div class="mobile-dock-wrapper">
  <nav class="dock-navbar" id="dockNavbar" aria-label="Navegação principal mobile">
    <!-- Item 1: Início -->
    <a href="#topo" class="dock-item" data-section="topo" aria-label="Início">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5Z" />
      </svg>
    </a>

    <!-- Item 2: Camadas / Recursos -->
    <a href="#recursos" class="dock-item" data-section="recursos" aria-label="Recursos">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    </a>

    <!-- Item 3: Grade / Oferta (Ativo na imagem) -->
    <a href="#oferta" class="dock-item active" data-section="oferta" aria-label="Oferta">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    </a>

    <!-- Item 4: Informações / Sobre -->
    <a href="#sobre" class="dock-item" data-section="sobre" aria-label="Sobre">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    </a>

    <!-- Linha Divisória Semântica -->
    <span class="dock-divider" aria-hidden="true"></span>

    <!-- Item 5: Ação Utilitária (Código) -->
    <a href="#codigo" class="dock-item" data-section="codigo" aria-label="Código">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    </a>
  </nav>
</div>

<style>
  /* 1. Propriedade CSS tipada para animar o ângulo do reflexo na GPU */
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

  /* 2. Container fixo na base da tela (oculto no desktop por padrão) */
  .mobile-dock-wrapper {
    position: fixed;
    bottom: calc(16px + env(safe-area-inset-bottom, 0px));
    left: 50%;
    transform: translateX(-50%);
    z-index: 60;
    display: none;
    max-width: calc(100vw - 24px);
  }

  /* Exibição exclusiva em dispositivos móveis */
  @media (max-width: 768px) {
    .mobile-dock-wrapper {
      display: flex;
    }
  }

  /* 3. Cápsula principal em vidro fosco escuro */
  .dock-navbar {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 7px 10px;
    border-radius: 999px;
    background: rgba(20, 20, 23, 0.92);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    box-shadow: 0 20px 44px -12px rgba(0, 0, 0, 0.9);
    isolation: isolate;
  }

  /* 4. Borda especular animada com recorte interno (Mask Composite) */
  .dock-navbar::before {
    content: "";
    position: absolute;
    inset: -1.5px;
    border-radius: inherit;
    padding: 1.5px;
    background: conic-gradient(
      from var(--angulo-reflexo),
      rgba(255, 255, 255, 0.08) 0%,
      rgba(255, 255, 255, 0.08) 76%,
      rgba(255, 255, 255, 0.85) 88%,
      rgba(255, 255, 255, 0.08) 100%
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
    animation: girar-reflexo 3.6s linear infinite;
  }

  /* 5. Botões/Ícones de navegação */
  .dock-item {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 14px;
    color: #a1a1aa;
    text-decoration: none;
    transition: color 0.2s ease, background-color 0.2s ease, transform 0.18s ease;
  }

  .dock-item:hover {
    color: #f4f4f5;
  }

  .dock-item:active {
    transform: scale(0.94);
  }

  /* 6. Estado Ativo (fundo elevado + ponto luminoso na base) */
  .dock-item.active {
    color: #f4f4f5;
    background: rgba(255, 255, 255, 0.11);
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
    background: #ffffff;
    box-shadow: 0 0 8px rgba(255, 255, 255, 0.85);
  }

  /* 7. Divisória vertical entre navegação e utilitário */
  .dock-divider {
    width: 1px;
    height: 22px;
    background: rgba(255, 255, 255, 0.08);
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
</script>
```

---

## 2. Como o Código Funciona (Arquitetura Técnica)

### A. O Reflexo Giratório na Borda (`@property` + `mask-composite`)
No CSS tradicional, não é possível animar diretamente o ângulo de um gradiente nem aplicar `border-image` junto com `border-radius: 999px`. Este componente resolve ambos os desafios combinando três recursos modernos:

1. **CSS Houdini (`@property --angulo-reflexo`):** Registra a variável customizada como um tipo `<angle>`. Isso ensina o navegador a interpolar suavemente cada grau entre $0^\circ$ e $360^\circ$ dentro de `@keyframes girar-reflexo`, criando o feixe de luz contínuo visto no topo da cápsula.
2. **Pseudo-elemento `::before` com `conic-gradient`:** Cria uma camada $1.5\text{px}$ maior que o dock (`inset: -1.5px`) preenchida com um gradiente cônico quase todo translúcido (`rgba(255, 255, 255, 0.08)`), exceto por um estreito arco luminoso entre `76%` e `100%` que atinge `0.85` de opacidade.
3. **Recorte Cirúrgico (`mask-composite: exclude`):** Aplica duas máscaras sobre o `::before` — uma cobrindo toda a caixa e outra cobrindo apenas a área interna (`content-box`). Ao excluir a interseção entre elas, o centro fica **100% transparente** e sobra apenas um anel de $1.5\text{px}$ na borda. Isso permite que o fundo translúcido com desfoque (`backdrop-filter: blur(18px)`) funcione sem ser coberto pelo gradiente.

### B. Posicionamento Flutuante e `safe-area-inset-bottom`
* **Centralização Matemática:** A combinação `left: 50%` com `transform: translateX(-50%)` garante que a pílula permaneça perfeitamente centralizada na tela, independentemente de você adicionar ou remover ícones no futuro.
* **Respeito à Barra de Gestos do Celular:** O cálculo `bottom: calc(16px + env(safe-area-inset-bottom, 0px))` soma $16\text{px}$ de respiro visual à altura reservada pelo sistema operacional (como a barra inferior do iOS e Android modernos), evitando toques acidentais ao tentar voltar para a tela inicial do aparelho.
* **Responsividade Limpa:** O container nasce com `display: none` e só é ativado dentro de `@media (max-width: 768px)`, mantendo o desktop livre para usar uma navbar tradicional no topo.

### C. Scroll Spy com Trava de Clique (JavaScript)
O script mantém a "bolinha" indicadora sempre sincronizada com a leitura da página por meio de três regras:
1. **Linha de Gatilho Proporcional (`triggerY`):** Calcula qual seção ultrapassou os primeiros $35\%$ da altura da tela (limitado a $260\text{px}$), marcando o ícone correspondente em tempo real.
2. **Detecção de Fim de Página (`isAtBottom`):** Caso a última seção (como a seção de `Código`) seja curta e não consiga subir até o topo da tela, o script detecta que a rolagem chegou ao final da página e ilumina automaticamente o último ícone.
3. **Trava Temporária no Clique (`lockedSectionId`):** Quando o usuário toca em um ícone para saltar do item 1 direto para o item 4, a página desliza suavemente (`scroll-behavior: smooth`). Durante esses $750\text{ms}$, o script trava o destaque no destino clicado para evitar que os ícones intermediários pisquem rapidamente no caminho.

---

## 3. Análise Detalhada de UI & Design

### 1. Ergonomia Mobile ("Zona do Polegar")
Em smartphones modernos de tela alta, alcançar menus no canto superior esquerdo exige reposicionar a mão. Ao ancorar o dock na parte inferior central, todos os 5 destinos ficam dentro da **zona natural de alcance do polegar** para uso com uma única mão. Além disso, cada item possui uma área de toque mínima de $44\text{px} \times 44\text{px}$, seguindo as diretrizes de ergonomia da Apple (*Human Interface Guidelines*) e acessibilidade WCAG.

### 2. Hierarquia Visual em 3 Níveis de Luminância (Dark Mode)
Para evitar que o dock pareça "chapado" sobre um fundo escuro, a interface trabalha com três camadas sutis de contraste:
* **Camada 0 (Fundo da página):** `#09090b` (preto profundo).
* **Camada 1 (Corpo do Dock):** `rgba(20, 20, 23, 0.92)` combinado com `backdrop-filter: blur(18px)` e sombra externa profunda (`0 20px 44px -12px rgba(0, 0, 0, 0.9)`), criando separação física e profundidade.
* **Camada 2 (Item Ativo):** `rgba(255, 255, 255, 0.11)` dentro de um bloco interno arredondado (`border-radius: 14px`), que acompanha harmonicamente a curvatura externa de `999px` da cápsula (princípio de raios concêntricos).

### 3. Dupla Redundância no Estado Ativo
Na imagem, o terceiro ícone (grade $2 \times 2$) se destaca imediatamente sem precisar de rótulos de texto graças a **três sinais visuais combinados**:
* **Contêiner elevado:** O quadrado arredondado translúcido delimita a área ativa.
* **Contraste de traço:** O ícone passa de cinza médio (`#a1a1aa`) para branco quase puro (`#f4f4f5`), mantendo traço uniforme de `1.9px` e pontas arredondadas.
* **Ponto de luz focal:** A esfera branca de $5\text{px}$ com `box-shadow` luminoso abaixo do ícone funciona como uma âncora visual (semelhante ao indicador de aplicativos abertos no macOS), comunicando instantaneamente onde o usuário está.

### 4. Agrupamento Cognitivo (Lei de Gestalt)
Observe a linha vertical sutil (`1px` de largura por `22px` de altura) entre o quarto ícone (`Info`) e o quinto (`<>` Código). Pela **Lei da Proximidade e Separação de Gestalt**, essa divisória organiza a barra em dois grupos mentais distintos:
* **À esquerda (4 ícones):** Navegação narrativa pelas seções do produto (*Início → Recursos → Oferta → Sobre*).
* **À direita (1 ícone):** Ação técnica/utilitária isolada (*Código*), evitando que o usuário confunda a área de exportação com uma seção institucional comum.