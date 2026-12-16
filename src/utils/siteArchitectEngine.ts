import { CATEGORIES, NATIVE_COMPONENTS } from '../data/catalog';
import {
  ArchitectBlock,
  ArchitectGoal,
  ArchitectProject,
  SiteDiagnostic,
} from '../types/architect';
import { ComponentCategory, ComponentItem, ThemeMode } from '../types/catalog';
import { generateComponentSnippet } from './codeGenerator';

export interface IdeaPreset {
  id: string;
  label: string;
  goal: ArchitectGoal;
  prompt: string;
}

export const IDEA_PRESETS: IdeaPreset[] = [
  {
    id: 'saas-ia',
    label: 'SaaS de Edição com IA',
    goal: 'venda-direta',
    prompt:
      'Landing page para SaaS de edição de vídeo com IA focada em teste grátis de 7 dias, planos escaláveis para criadores e prova social de produtividade.',
  },
  {
    id: 'clinica-estetica',
    label: 'Clínica Estética',
    goal: 'captura-leads',
    prompt:
      'Site minimalista para clínica estética de alto padrão com agendamento rápido de avaliação, resultados reais de pacientes e atendimento humanizado.',
  },
  {
    id: 'infoproduto',
    label: 'Infoproduto de Conversão',
    goal: 'venda-direta',
    prompt:
      'Página de vendas para curso e kit de design focado em conversão, com bônus exclusivos, garantia de 7 dias e comparativo Pix vs Cartão.',
  },
  {
    id: 'lancamento-app',
    label: 'Lançamento App Mobile',
    goal: 'lancamento',
    prompt:
      'Página de lançamento para aplicativo de finanças pessoais com lista VIP antecipada, brinde surpresa para primeiros membros e demonstração animada.',
  },
];

export const GOAL_OPTIONS: { value: ArchitectGoal; label: string; hint: string }[] = [
  {
    value: 'venda-direta',
    label: 'Venda Direta',
    hint: 'Oferta clara, prova social, bônus e checkout sem atrito',
  },
  {
    value: 'captura-leads',
    label: 'Captura de Leads',
    hint: 'Isca gratuita, formulário pílula e agendamento rápido',
  },
  {
    value: 'autoridade-portfolio',
    label: 'Autoridade & Portfólio',
    hint: 'Narrativa editorial, métricas reais e estética refinada',
  },
  {
    value: 'lancamento',
    label: 'Lançamento',
    hint: 'Escassez elegante, bônus por tempo e lista prioritária',
  },
];

let uidCounter = 1;
export function createBlockUid(): string {
  uidCounter += 1;
  return `blk_${Date.now().toString(36)}_${uidCounter}`;
}

export function getComponentByKey(templateKey: string): ComponentItem | undefined {
  return NATIVE_COMPONENTS.find((c) => c.templateKey === templateKey);
}

export function getVariationsForCategory(category: ComponentCategory): ComponentItem[] {
  return NATIVE_COMPONENTS.filter((c) => c.category === category);
}

export function getCategoryLabel(category: ComponentCategory): string {
  return CATEGORIES.find((c) => c.id === category)?.label ?? category;
}

interface ParsedSiteSignals {
  brandName: string;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCta: string;
  detectedHeadings: string[];
  detectedCategories: Set<ComponentCategory>;
  detectedSectionLabels: string[];
  priceMentions: string[];
}

function cleanText(raw: string | null | undefined): string {
  return (raw ?? '').replace(/\s+/g, ' ').trim();
}

export function parseSiteInput(rawInput: string): ParsedSiteSignals {
  const trimmed = rawInput.trim();
  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(trimmed);

  let brandName = 'SuaMarca';
  let heroHeadline = '';
  let heroSubheadline = '';
  let primaryCta = '';
  const detectedHeadings: string[] = [];
  const detectedCategories = new Set<ComponentCategory>();
  const detectedSectionLabels: string[] = [];
  const priceMentions: string[] = [];

  if (hasHtmlTags && typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');

    const titleText = cleanText(doc.querySelector('title')?.textContent);
    const navBrand = cleanText(
      doc.querySelector('header a, nav a, .logo, .brand, [class*="brand"]')?.textContent
    );
    if (navBrand && navBrand.length <= 32) {
      brandName = navBrand;
    } else if (titleText) {
      brandName = titleText.split(/[-|·:]/)[0].trim().slice(0, 32) || 'SuaMarca';
    }

    const h1 = cleanText(doc.querySelector('h1')?.textContent);
    if (h1) {
      heroHeadline = h1;
      detectedHeadings.push(h1);
    }

    doc.querySelectorAll('h2, h3').forEach((el) => {
      const txt = cleanText(el.textContent);
      if (txt && txt.length >= 4 && txt.length <= 120 && !detectedHeadings.includes(txt)) {
        detectedHeadings.push(txt);
      }
    });

    const firstLeadP = Array.from(doc.querySelectorAll('p'))
      .map((p) => cleanText(p.textContent))
      .find((p) => p.length >= 24 && p.length <= 220);
    if (firstLeadP) heroSubheadline = firstLeadP;

    const ctaEl = Array.from(doc.querySelectorAll('button, a.cta, a[class*="btn"], a[href*="comprar"], a[href*="start"], a[href*="agendar"]'))
      .map((el) => cleanText(el.textContent))
      .find((txt) => txt.length >= 3 && txt.length <= 36);
    if (ctaEl) primaryCta = ctaEl;

    const fullText = cleanText(doc.body?.textContent).toLowerCase();

    if (doc.querySelector('nav, header')) {
      detectedCategories.add('navigation');
      detectedSectionLabels.push('Menu / Navegação');
    }
    if (h1 || doc.querySelector('[class*="hero"]')) {
      detectedCategories.add('headlines');
      detectedSectionLabels.push('Dobra Principal (Hero)');
    }
    if (
      doc.querySelector('[class*="card"], [class*="feature"], ul li') ||
      /(benef[ií]cios|recursos|diferenciais|como funciona)/i.test(fullText)
    ) {
      detectedCategories.add('cards');
      detectedSectionLabels.push('Benefícios & Recursos');
    }
    if (/(depoimento|avalia[cç][aã]o|cliente|review|testimonial|"\s*[a-z])/i.test(fullText)) {
      detectedCategories.add('testimonials');
      detectedSectionLabels.push('Prova Social');
    }
    const prices = fullText.match(/r\$\s?\d+[\d.,]*|\$\s?\d+[\d.,]*/gi) ?? [];
    prices.slice(0, 4).forEach((p) => priceMentions.push(p.toUpperCase()));
    if (prices.length > 0 || /(pre[cç]o|plano|investimento|assinatura|mensal|anual)/i.test(fullText)) {
      detectedCategories.add('pricing');
      detectedSectionLabels.push('Preços & Planos');
    }
    if (/(b[oô]nus|brinde|gr[aá]tis|presente|exclusivo)/i.test(fullText)) {
      detectedCategories.add('bonuses');
      detectedSectionLabels.push('Bônus / Brindes');
    }
    if (/(d[uú]vida|faq|garantia|reembolso|pergunta)/i.test(fullText)) {
      detectedCategories.add('faq');
      detectedSectionLabels.push('FAQ & Objeções');
    }
    if (doc.querySelector('form, input[type="email"]')) {
      detectedCategories.add('inputs');
      detectedSectionLabels.push('Captura / Formulário');
    }
    if (doc.querySelector('footer')) {
      detectedSectionLabels.push('Rodapé');
    }
  } else {
    // Plain-text / outline parser
    const lines = trimmed
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length > 0) {
      const first = lines[0].replace(/^#+\s*/, '');
      if (first.length <= 36) {
        brandName = first.split(/[-|·:]/)[0].trim();
      } else {
        heroHeadline = first;
      }
      lines.slice(0, 8).forEach((l) => {
        const clean = l.replace(/^[-*#•\d.]+\s*/, '');
        if (clean.length >= 5 && clean.length <= 120) detectedHeadings.push(clean);
      });
      if (!heroHeadline && detectedHeadings[1]) heroHeadline = detectedHeadings[1];
      if (!heroHeadline && detectedHeadings[0]) heroHeadline = detectedHeadings[0];
      const longLine = lines.find((l) => l.length > 42 && l !== heroHeadline);
      if (longLine) heroSubheadline = longLine.slice(0, 180);
    }

    const low = trimmed.toLowerCase();
    if (/(menu|nav|cabeçalho|header)/i.test(low)) {
      detectedCategories.add('navigation');
      detectedSectionLabels.push('Menu / Navegação');
    }
    if (heroHeadline) {
      detectedCategories.add('headlines');
      detectedSectionLabels.push('Dobra Principal');
    }
    if (/(benef[ií]cio|recurso|diferencial|servi[cç]o)/i.test(low)) {
      detectedCategories.add('cards');
      detectedSectionLabels.push('Benefícios & Diferenciais');
    }
    if (/(depoimento|cliente|avalia|nota)/i.test(low)) {
      detectedCategories.add('testimonials');
      detectedSectionLabels.push('Prova Social');
    }
    if (/(pre[cç]o|plano|oferta|r\$|\$)/i.test(low)) {
      detectedCategories.add('pricing');
      detectedSectionLabels.push('Oferta & Preços');
    }
    if (/(d[uú]vida|faq|garantia)/i.test(low)) {
      detectedCategories.add('faq');
      detectedSectionLabels.push('FAQ & Objeções');
    }
    if (/(email|e-mail|contato|formul[aá]rio|agendar)/i.test(low)) {
      detectedCategories.add('inputs');
      detectedSectionLabels.push('Captura / Contato');
    }
  }

  return {
    brandName,
    heroHeadline,
    heroSubheadline,
    primaryCta,
    detectedHeadings,
    detectedCategories,
    detectedSectionLabels,
    priceMentions,
  };
}

function inferBrandAndCopyFromIdea(rawPrompt: string, goal: ArchitectGoal) {
  const clean = rawPrompt.trim();
  const low = clean.toLowerCase();

  let brand = 'Studio Pulse';
  let headline = 'Interfaces de alta conversão com estética cirúrgica.';
  let subheadline =
    'Estrutura modular pensada para transformar visitantes em clientes com clareza visual, velocidade e zero atrito.';
  let cta = 'Começar agora';

  if (/(saas|ia|ai|software|plataforma|edi[cç][aã]o|automação|app)/i.test(low)) {
    brand = /(edi[cç][aã]o|v[ií]deo)/i.test(low) ? 'FrameFlow AI' : 'Vortex Studio';
    headline = /(edi[cç][aã]o|v[ií]deo)/i.test(low)
      ? 'Edite vídeos em ritmo de estúdio com precisão de IA.'
      : 'Automatize fluxos complexos em uma interface silenciosa.';
    subheadline =
      'Comece seu teste gratuito em segundos com modelos prontos, renderização instantânea e escala previsível.';
    cta = 'Testar 7 dias grátis';
  } else if (/(cl[ií]nica|est[eé]tica|sa[uú]de|odonto|dermato|beleza)/i.test(low)) {
    brand = 'Atelier Lumina';
    headline = 'Protocolos personalizados com resultados naturais e seguros.';
    subheadline =
      'Agende sua avaliação individual com especialistas em estética avançada e acompanhamento dedicado.';
    cta = 'Agendar avaliação';
  } else if (/(curso|infoproduto|mentoria|treinamento|ebook|kit|design)/i.test(low)) {
    brand = 'Método Claridade';
    headline = 'Domine design de alta conversão sem depender de código complexo.';
    subheadline =
      'Acesso imediato às aulas, templates editáveis, bônus práticos e garantia incondicional de 7 dias.';
    cta = 'Garantir acesso com bônus';
  } else if (/(ag[eê]ncia|portf[oó]lio|arquit|consultoria|est[uú]dio)/i.test(low)) {
    brand = 'Norte Studio';
    headline = 'Projetos digitais que unem rigor estético e resultado mensurável.';
    subheadline =
      'Da arquitetura de marca à implementação em alta performance para empresas que lideram seu setor.';
    cta = 'Solicitar diagnóstico';
  }

  if (goal === 'captura-leads' && !/agendar/i.test(cta)) {
    cta = 'Receber material grátis';
  } else if (goal === 'lancamento') {
    cta = 'Entrar na lista VIP';
  }

  return {
    brand,
    headline,
    subheadline,
    cta,
    nicheSummary: clean || 'Projeto digital de alta conversão',
  };
}

export function buildSiteProjectFromIdea(
  rawPrompt: string,
  goal: ArchitectGoal
): ArchitectProject {
  const meta = inferBrandAndCopyFromIdea(rawPrompt, goal);
  const low = rawPrompt.toLowerCase();

  const isTech = /(saas|ia|ai|software|app|plataforma|dev|sistema)/i.test(low);
  const isLuxury = /(cl[ií]nica|est[eé]tica|luxo|arquitet|editorial|ag[eê]ncia)/i.test(low);

  const blocks = assembleStrategicBlocks({
    goal,
    brand: meta.brand,
    headline: meta.headline,
    subheadline: meta.subheadline,
    cta: meta.cta,
    detectedHeadings: [],
    isTech,
    isLuxury,
    priceHint: undefined,
  });

  return {
    mode: 'idea',
    goal,
    brandName: meta.brand,
    nicheSummary: meta.nicheSummary,
    heroHeadline: meta.headline,
    heroSubheadline: meta.subheadline,
    primaryCta: meta.cta,
    diagnostic: null,
    blocks,
  };
}

export function buildSiteProjectFromUpload(
  rawHtmlOrText: string,
  goal: ArchitectGoal
): ArchitectProject {
  const parsed = parseSiteInput(rawHtmlOrText);
  const fallback = inferBrandAndCopyFromIdea(rawHtmlOrText.slice(0, 300), goal);

  const brand = parsed.brandName !== 'SuaMarca' ? parsed.brandName : fallback.brand;
  const headline = parsed.heroHeadline || fallback.headline;
  const subheadline = parsed.heroSubheadline || fallback.subheadline;
  const cta = parsed.primaryCta || fallback.cta;

  const low = rawHtmlOrText.toLowerCase();
  const isTech = /(saas|api|app|ia|dashboard|cloud|software)/i.test(low);
  const isLuxury = /(cl[ií]nica|est[eé]tica|atelier|premium|consultoria)/i.test(low);

  const blocks = assembleStrategicBlocks({
    goal,
    brand,
    headline,
    subheadline,
    cta,
    detectedHeadings: parsed.detectedHeadings,
    isTech,
    isLuxury,
    priceHint: parsed.priceMentions[0],
  });

  const addedOpportunities: string[] = [];
  if (!parsed.detectedCategories.has('backgrounds')) {
    addedOpportunities.push('Fundo Especular GPU');
  }
  if (!parsed.detectedCategories.has('bonuses')) {
    addedOpportunities.push('Bloco de Brindes & Valor');
  }
  if (!parsed.detectedCategories.has('faq')) {
    addedOpportunities.push('FAQ Quebra de Objeções');
  }
  if (!parsed.detectedCategories.has('testimonials')) {
    addedOpportunities.push('Prova Social Interativa');
  }
  if (!parsed.detectedCategories.has('popups')) {
    addedOpportunities.push('Notificação de Conversão');
  }

  const detectedCount = Math.max(2, parsed.detectedSectionLabels.length);
  const opportunitiesShown = addedOpportunities.slice(0, 3);

  const diagnostic: SiteDiagnostic = {
    brandName: brand,
    detectedHeadings: parsed.detectedHeadings.slice(0, 5),
    detectedSectionsCount: detectedCount,
    addedOpportunitiesCount: opportunitiesShown.length,
    summaryText: `${detectedCount} seções detectadas no site original — ${opportunitiesShown.length} oportunidades de conversão adicionadas`,
    detectedSectionLabels:
      parsed.detectedSectionLabels.length > 0
        ? parsed.detectedSectionLabels
        : ['Estrutura textual base', 'Chamada principal'],
    addedOpportunities: opportunitiesShown,
  };

  return {
    mode: 'upload',
    goal,
    brandName: brand,
    nicheSummary: `Reconstrução estratégica para ${brand} preservando títulos e ofertas originais.`,
    heroHeadline: headline,
    heroSubheadline: subheadline,
    primaryCta: cta,
    diagnostic,
    blocks,
  };
}

interface AssemblyInput {
  goal: ArchitectGoal;
  brand: string;
  headline: string;
  subheadline: string;
  cta: string;
  detectedHeadings: string[];
  isTech: boolean;
  isLuxury: boolean;
  priceHint?: string;
}

function assembleStrategicBlocks(input: AssemblyInput): ArchitectBlock[] {
  const { goal, brand, headline, subheadline, cta, detectedHeadings, isTech, isLuxury, priceHint } =
    input;

  const pickH2 = (idx: number, fallback: string) =>
    detectedHeadings[idx] ? detectedHeadings[idx] : fallback;

  const blocks: ArchitectBlock[] = [];

  // 1. Global Background
  blocks.push({
    uid: createBlockUid(),
    sectionRole: 'Fundo Global (GPU)',
    category: 'backgrounds',
    templateKey: isTech
      ? 'bg-circuit-grid'
      : isLuxury
        ? 'bg-aurora-liquid'
        : 'bg-fade-grid',
    rationale: isTech
      ? 'Malha geométrica com pulsos sutis reforça sensação de precisão tecnológica sem competir com a leitura.'
      : isLuxury
        ? 'Aurora Liquid Glass em baixa saturação cria profundidade orgânica sofisticada para marcas de alto padrão.'
        : 'Grade arquitetônica com máscara radial organiza o espaço e destaca o conteúdo central.',
    adaptedCopy: {
      heading: `Atmosfera visual · ${brand}`,
      subtext: 'Plano de fundo leve com pointer-events: none aplicado por trás de toda a página.',
      cta: 'Camada passiva GPU',
    },
  });

  // 2. Top announcement / launch banner for launch or direct sales
  if (goal === 'lancamento' || goal === 'venda-direta') {
    blocks.push({
      uid: createBlockUid(),
      sectionRole: 'Faixa Superior de Oferta',
      category: 'banners',
      templateKey: goal === 'lancamento' ? 'banner-liquid-glass' : 'banner-announcement-reflexo',
      rationale:
        goal === 'lancamento'
          ? 'Faixa translúcida no topo comunica janela de lançamento e incentiva ação imediata.'
          : 'Aviso discreto com feixe especular destaca condição especial sem poluir a dobra principal.',
      adaptedCopy: {
        heading:
          goal === 'lancamento'
            ? `${brand} · Condição especial de lançamento liberada hoje.`
            : `${brand} · Bônus exclusivos liberados para novos pedidos.`,
        subtext: 'Posicionada acima da barra de navegação para captura rápida de atenção.',
        cta: cta,
      },
    });
  }

  // 3. Navbar
  blocks.push({
    uid: createBlockUid(),
    sectionRole: 'Navegação Principal',
    category: 'navigation',
    templateKey: isLuxury ? 'liquid-navbar' : 'sliding-navbar',
    rationale: isLuxury
      ? 'Navbar Liquid Glass traz acabamento vítreo minimalista e contração suave durante a rolagem.'
      : 'Navbar Ilha Deslizante mantém links essenciais em uma linha sem distrair do CTA principal.',
    adaptedCopy: {
      heading: brand,
      subtext: 'Links sugeridos: Recursos · Depoimentos · Planos · Dúvidas',
      cta: cta,
    },
  });

  // 4. Headline
  blocks.push({
    uid: createBlockUid(),
    sectionRole: 'Dobra Hero & Headline',
    category: 'headlines',
    templateKey: isLuxury ? 'hl-editorial-underline' : 'hl-masked-reveal',
    rationale:
      'Revelação tipográfica com alto contraste estabelece a promessa central nos primeiros 3 segundos.',
    adaptedCopy: {
      heading: headline,
      subtext: subheadline,
      cta: cta,
    },
  });

  // 5. Primary CTA Button
  blocks.push({
    uid: createBlockUid(),
    sectionRole: 'CTA Primário de Conversão',
    category: 'buttons',
    templateKey: goal === 'venda-direta' ? 'expanding-pill' : 'reflexo-btn',
    rationale:
      goal === 'venda-direta'
        ? 'Pílula expansiva com seta tátil convida o clique com feedback imediato em <200ms.'
        : 'Botão com feixe contínuo de 1.5px cria ponto focal único e elegante na dobra inicial.',
    adaptedCopy: {
      heading: cta,
      subtext: 'Ação principal da dobra Hero sincronizada com a oferta.',
      cta: cta,
    },
  });

  // 6. Capabilities / Animated demo or Bento Cards
  blocks.push({
    uid: createBlockUid(),
    sectionRole: 'Diferenciais & Demonstração',
    category: isTech ? 'animations' : 'cards',
    templateKey: isTech
      ? 'anim-data-beam'
      : goal === 'autoridade-portfolio'
        ? 'tilt-card'
        : 'bento-card',
    rationale: isTech
      ? 'Feixes conectando nós ilustram automação e fluxo de valor sem precisar de vídeos pesados.'
      : 'Composição Bento fosca estrutura diferenciais com clareza e hierarquia visual equilibrada.',
    adaptedCopy: {
      heading: pickH2(1, `Por que escolher ${brand}`),
      subtext: 'Apresentação objetiva de mecanismo, velocidade e benefícios práticos.',
      cta: 'Explorar recursos',
    },
  });

  // 7. Social Proof
  blocks.push({
    uid: createBlockUid(),
    sectionRole: 'Prova Social',
    category: 'testimonials',
    templateKey: isLuxury ? 'testi-liquid' : 'testi-bento-grid',
    rationale:
      'Une nota média verificada e relato real próximo à oferta para reduzir percepção de risco.',
    adaptedCopy: {
      heading: pickH2(2, `Quem já usa ${brand} aprova`),
      subtext: 'Depoimento em destaque + métrica quantificada de resultado.',
      cta: '4.9/5 avaliação média',
    },
  });

  // 8. Lead capture OR Bonuses
  if (goal === 'captura-leads') {
    blocks.push({
      uid: createBlockUid(),
      sectionRole: 'Captura Rápida de Lead',
      category: 'bonuses',
      templateKey: 'bonus-lead-magnet',
      rationale:
        'Entrega material gratuito com 3 tópicos de valor e campo pílula iluminado apenas ao focar.',
      adaptedCopy: {
        heading: `Receba o diagnóstico gratuito da ${brand}`,
        subtext: 'Checklist prático + envio imediato no seu e-mail.',
        cta: cta,
      },
    });
  } else {
    blocks.push({
      uid: createBlockUid(),
      sectionRole: 'Brindes & Valor Agregado',
      category: 'bonuses',
      templateKey: goal === 'lancamento' ? 'bonus-mystery-cards' : 'bonus-bento-grid',
      rationale:
        goal === 'lancamento'
          ? 'Cartas interativas em 3D geram curiosidade e elevam o engajamento no pré-lançamento.'
          : 'Grade Bento soma bônus complementar e ancora o valor economizado sem poluir o layout.',
      adaptedCopy: {
        heading: 'Bônus inclusos ao confirmar hoje',
        subtext: 'Entregáveis extras que aceleram o resultado do cliente desde o dia 1.',
        cta: 'Incluído sem custo',
      },
    });
  }

  // 9. Pricing / Offer (or Portfolio interactive input/contact)
  if (goal === 'venda-direta' || goal === 'lancamento') {
    blocks.push({
      uid: createBlockUid(),
      sectionRole: 'Oferta & Planos',
      category: 'pricing',
      templateKey: isTech ? 'pricing-scale-slider' : 'pricing-pro-reflexo',
      rationale: isTech
        ? 'Slider dinâmico deixa o usuário simular escala e perceber custo-benefício antes de assinar.'
        : 'Card fosco com reflexo contínuo destaca o plano recomendado com contraste e zero ruído.',
      adaptedCopy: {
        heading: pickH2(3, `Planos ${brand}`),
        subtext: priceHint
          ? `Condição principal preservada (${priceHint}) com foco em conversão.`
          : 'Escolha simples entre planos com garantia de 7 dias.',
        cta: cta,
      },
    });
  } else if (goal === 'captura-leads') {
    blocks.push({
      uid: createBlockUid(),
      sectionRole: 'Formulário de Contato / Qualificação',
      category: 'inputs',
      templateKey: 'liquid-input',
      rationale:
        'Campo em Liquid Glass mantém o formulário leve, acessível e com resposta tátil ao digitar.',
      adaptedCopy: {
        heading: `Fale com a equipe ${brand}`,
        subtext: 'Resposta rápida sem formulários extensos.',
        cta: cta,
      },
    });
  } else {
    blocks.push({
      uid: createBlockUid(),
      sectionRole: 'Comparativo de Escopo',
      category: 'pricing',
      templateKey: 'pricing-compare-mini',
      rationale:
        'Compara formatos de contratação com transparência para acelerar pedidos de orçamento.',
      adaptedCopy: {
        heading: `Formatos de parceria · ${brand}`,
        subtext: 'Escopo claro por etapa de projeto.',
        cta: cta,
      },
    });
  }

  // 10. FAQ & Objections
  blocks.push({
    uid: createBlockUid(),
    sectionRole: 'Quebra de Objeções (FAQ)',
    category: 'faq',
    templateKey: isLuxury ? 'faq-liquid-glass' : 'faq-reflexo-accordion',
    rationale:
      'Acordeão com foco visível apenas no item aberto responde dúvidas finais antes do clique no CTA.',
    adaptedCopy: {
      heading: 'Dúvidas frequentes',
      subtext: 'Respostas diretas sobre prazo, suporte, licença e garantia.',
      cta: 'Abrir resposta',
    },
  });

  // 11. Conversion Popup / Support Banner
  if (goal === 'venda-direta' || goal === 'lancamento') {
    blocks.push({
      uid: createBlockUid(),
      sectionRole: 'Retenção & Prova ao Vivo',
      category: 'popups',
      templateKey: goal === 'lancamento' ? 'popup-lot-scarcity' : 'popup-live-purchase',
      rationale:
        'Notificação discreta no canto valida demanda real sem bloquear a leitura principal da página.',
      adaptedCopy: {
        heading: `Atividade recente em ${brand}`,
        subtext: 'Prova social sutil com botão de fechar e pausa automática.',
        cta: 'Ver oferta',
      },
    });
  }

  return blocks;
}

export function buildConsolidatedCode(
  project: ArchitectProject,
  theme: ThemeMode
): string {
  const isLight = theme === 'light';
  const pageBg = isLight ? '#f4f4f6' : '#09090b';
  const compBg = isLight ? '#ffffff' : '#141417';
  const textPrimary = isLight ? '#18181b' : '#f4f4f5';
  const textSecondary = isLight ? '#52525b' : '#a1a1aa';
  const borderBase = isLight ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.08)';
  const borderStrong = isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.16)';

  const sectionsHtml = project.blocks
    .map((block, index) => {
      const comp = getComponentByKey(block.templateKey);
      const snippet = generateComponentSnippet(
        block.templateKey,
        theme,
        comp?.defaultConfig ?? {}
      );
      const num = String(index + 1).padStart(2, '0');
      return `  <!-- =========================================================
       SEÇÃO ${num}: ${block.sectionRole.toUpperCase()}
       Componente: ${comp?.title ?? block.templateKey} (${block.category})
       Copy sugerida: ${block.adaptedCopy.heading} | CTA: ${block.adaptedCopy.cta}
       ========================================================= -->
  <section class="arch-section" data-section="${block.templateKey}">
    <div class="arch-section-inner">
${snippet
  .split('\n')
  .map((line) => `      ${line}`)
  .join('\n')}
    </div>
  </section>`;
    })
    .join('\n\n');

  return `<!DOCTYPE html>
<html lang="pt-BR"${isLight ? ' data-theme="light"' : ''}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${project.brandName} — ${project.heroHeadline}</title>
  <style>
    @property --angulo-reflexo {
      syntax: '<angle>';
      initial-value: 0deg;
      inherits: false;
    }
    :root {
      --page-bg: ${pageBg};
      --comp-bg: ${compBg};
      --text-primary: ${textPrimary};
      --text-secondary: ${textSecondary};
      --border-subtle: ${borderBase};
      --border-strong: ${borderStrong};
      --glint-peak: ${isLight ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.85)'};
      --glint-duration: 3.8s;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background-color: var(--page-bg);
      color: var(--text-primary);
      -webkit-font-smoothing: antialiased;
    }
    .arch-page {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      gap: 44px;
      padding: 24px 16px 72px;
    }
    .arch-section-inner {
      max-width: 1040px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    @keyframes girar-reflexo {
      to { --angulo-reflexo: 360deg; }
    }
  </style>
</head>
<body>
  <main class="arch-page">
${sectionsHtml}
  </main>
</body>
</html>`;
}

export function buildMasterPrompt(
  project: ArchitectProject,
  theme: ThemeMode
): string {
  const goalLabel =
    GOAL_OPTIONS.find((g) => g.value === project.goal)?.label ?? project.goal;

  const architectureMap = project.blocks
    .map((block, index) => {
      const comp = getComponentByKey(block.templateKey);
      const num = String(index + 1).padStart(2, '0');
      return `${num}. [${block.sectionRole}] -> Componente: "${comp?.title ?? block.templateKey}" (templateKey: ${block.templateKey} | categoria: ${getCategoryLabel(block.category)})
    - Justificativa estratégica: ${block.rationale}
    - Copy sugerida: Título "${block.adaptedCopy.heading}" | Apoio: "${block.adaptedCopy.subtext}" | CTA: "${block.adaptedCopy.cta}"`;
    })
    .join('\n');

  const componentCodeBlocks = project.blocks
    .map((block, index) => {
      const comp = getComponentByKey(block.templateKey);
      const snippet = generateComponentSnippet(
        block.templateKey,
        theme,
        comp?.defaultConfig ?? {}
      );
      const num = String(index + 1).padStart(2, '0');
      return `### Seção ${num} — ${block.sectionRole} (${comp?.title ?? block.templateKey})
\`\`\`html
${snippet}
\`\`\``;
    })
    .join('\n\n');

  return `# MASTER PROMPT · ARQUITETURA DE SITE (${project.brandName})

Atue como um Engenheiro Frontend Sênior e Designer de Produto. Construa uma página web completa, responsiva (mobile-first e desktop 1440px) e acessível para a marca **${project.brandName}**.

## 1. Contexto & Objetivo do Projeto
- **Objetivo Principal:** ${goalLabel}
- **Resumo do Nicho / Brief:** ${project.nicheSummary}
- **Headline Principal (Hero):** ${project.heroHeadline}
- **Subheadline:** ${project.heroSubheadline}
- **CTA Primário:** ${project.primaryCta}

## 2. Diretrizes Obrigatórias do Design System
- **Tema Base Selecionado:** ${theme === 'light' ? 'Claro (Cerâmico #f4f4f6 / #ffffff / texto #18181b)' : 'Escuro (Fosco #09090b / #141417 / texto #f4f4f5)'}, com suporte a alternância via \`data-theme="light"\`.
- **Superfícies & Profundidade:** Superfícies foscas de alto contraste, bordas hairlines sutis (\`1px\`), feixes especulares finos de \`1.5px\` com \`@property --angulo-reflexo\`, e acabamento Liquid Glass inspirado na Apple (\`backdrop-filter: blur(...) saturate(190%)\` com borda especular superior).
- **Performance & Acessibilidade:** Animar apenas \`transform\` e \`opacity\`, respeitar \`focus-visible\`, garantir área de toque >= 44px no mobile e zero overflow horizontal.

## 3. Mapa Ordenado da Arquitetura (${project.blocks.length} Seções)
${architectureMap}

## 4. Código Completo de Todos os Componentes Selecionados (HTML + CSS + JS)
Integre exatamente os blocos abaixo na ordem definida acima, substituindo os textos demonstrativos pela copy sugerida na Seção 3:

${componentCodeBlocks}`;
}
