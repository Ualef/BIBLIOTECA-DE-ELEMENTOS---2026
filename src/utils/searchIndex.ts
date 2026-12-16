import { CategoryId, ComponentCategory, ComponentItem, TechFilter } from '../types/catalog';

const DIACRITICS_RE = /[\u0300-\u036f]/g;
const SPLIT_RE = /[^a-z0-9]+/;

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(DIACRITICS_RE, '')
    .trim();
}

export interface SearchIndex {
  items: ComponentItem[];
  normalizedHaystack: string[];
  tokenMap: Map<string, number[]>;
  prefixMap: Map<string, number[]>;
  categoryBuckets: Record<ComponentCategory, number[]>;
  techBuckets: Record<'css' | 'js', Set<number>>;
}

export function buildSearchIndex(items: ComponentItem[]): SearchIndex {
  const normalizedHaystack: string[] = new Array(items.length);
  const tokenMap = new Map<string, number[]>();
  const prefixMap = new Map<string, number[]>();

  const categoryBuckets: Record<ComponentCategory, number[]> = {
    buttons: [],
    navigation: [],
    cards: [],
    inputs: [],
    pricing: [],
    comparisons: [],
    subscriptions: [],
    banners: [],
    headlines: [],
    heroes: [],
    testimonials: [],
    popups: [],
    faq: [],
    bonuses: [],
    whatsapp: [],
    illustrations: [],
    footers: [],
    'risk-zero': [],
    interactivity: [],
    'quiz-funnels': [],
    'authority-logos': [],
    'lead-forms': [],
    guarantees: [],
    animations: [],
    scroll: [],
    'scroll-ctas': [],
    backgrounds: [],
  };

  const techBuckets: Record<'css' | 'js', Set<number>> = {
    css: new Set<number>(),
    js: new Set<number>(),
  };

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    categoryBuckets[item.category].push(i);
    techBuckets[item.tech].add(i);

    const hay = normalizeText(
      `${item.title} ${item.desc} ${item.searchable} ${item.category} ${item.templateKey} ${item.variantLabel ?? ''}`
    );
    normalizedHaystack[i] = hay;

    const rawTokens = hay.split(SPLIT_RE);
    const seenTokens = new Set<string>();
    const seenPrefixes = new Set<string>();

    for (let t = 0; t < rawTokens.length; t++) {
      const token = rawTokens[t];
      if (!token) continue;

      if (!seenTokens.has(token)) {
        seenTokens.add(token);
        let list = tokenMap.get(token);
        if (!list) {
          list = [];
          tokenMap.set(token, list);
        }
        list.push(i);
      }

      const maxPrefix = Math.min(token.length, 6);
      for (let p = 2; p <= maxPrefix; p++) {
        const prefix = token.slice(0, p);
        if (!seenPrefixes.has(prefix)) {
          seenPrefixes.add(prefix);
          let plist = prefixMap.get(prefix);
          if (!plist) {
            plist = [];
            prefixMap.set(prefix, plist);
          }
          plist.push(i);
        }
      }
    }
  }

  return {
    items,
    normalizedHaystack,
    tokenMap,
    prefixMap,
    categoryBuckets,
    techBuckets,
  };
}

export interface QueryResult {
  items: ComponentItem[];
  elapsedMs: number;
  categoryCounts: Record<ComponentCategory, number>;
  totalMatches: number;
}

export function querySearchIndex(
  index: SearchIndex,
  rawQuery: string,
  activeCategory: CategoryId,
  techFilter: TechFilter
): QueryResult {
  const t0 = performance.now();
  const normalizedQuery = normalizeText(rawQuery);
  const queryTerms = normalizedQuery ? normalizedQuery.split(SPLIT_RE).filter(Boolean) : [];

  const categoryCounts: Record<ComponentCategory, number> = {
    buttons: 0,
    navigation: 0,
    cards: 0,
    inputs: 0,
    pricing: 0,
    comparisons: 0,
    subscriptions: 0,
    banners: 0,
    headlines: 0,
    heroes: 0,
    testimonials: 0,
    popups: 0,
    faq: 0,
    bonuses: 0,
    whatsapp: 0,
    illustrations: 0,
    footers: 0,
    'risk-zero': 0,
    interactivity: 0,
    'quiz-funnels': 0,
    'authority-logos': 0,
    'lead-forms': 0,
    guarantees: 0,
    animations: 0,
    scroll: 0,
    'scroll-ctas': 0,
    backgrounds: 0,
  };

  let candidateIndices: number[] | null = null;

  if (queryTerms.length > 0) {
    // Intersect inverted index buckets starting from the smallest posting list
    const postingLists: number[][] = [];
    for (const term of queryTerms) {
      if (term.length >= 2) {
        const key = term.length <= 6 ? term : term.slice(0, 6);
        const bucket = index.prefixMap.get(key) ?? index.tokenMap.get(term);
        if (!bucket || bucket.length === 0) {
          return {
            items: [],
            elapsedMs: performance.now() - t0,
            categoryCounts,
            totalMatches: 0,
          };
        }
        postingLists.push(bucket);
      }
    }

    if (postingLists.length > 0) {
      postingLists.sort((a, b) => a.length - b.length);
      let current = postingLists[0];
      for (let p = 1; p < postingLists.length; p++) {
        const nextSet = new Set(postingLists[p]);
        const filtered: number[] = [];
        for (let k = 0; k < current.length; k++) {
          if (nextSet.has(current[k])) {
            filtered.push(current[k]);
          }
        }
        current = filtered;
        if (current.length === 0) break;
      }

      // Verify full multi-character substring match for queries longer than 6 chars or 1-char terms
      const needsSubstringCheck = queryTerms.some((t) => t.length === 1 || t.length > 6);
      if (needsSubstringCheck) {
        candidateIndices = current.filter((idx) => {
          const hay = index.normalizedHaystack[idx];
          return queryTerms.every((term) => hay.includes(term));
        });
      } else {
        candidateIndices = current;
      }
    } else {
      // Single-character query fallback
      candidateIndices = [];
      for (let i = 0; i < index.items.length; i++) {
        const hay = index.normalizedHaystack[i];
        if (queryTerms.every((term) => hay.includes(term))) {
          candidateIndices.push(i);
        }
      }
    }
  }

  const results: ComponentItem[] = [];
  const techSet = techFilter === 'all' ? null : index.techBuckets[techFilter];

  if (candidateIndices === null) {
    // No text query: O(1) bucket selection
    const categories: ComponentCategory[] =
      activeCategory === 'all'
        ? ['buttons', 'navigation', 'cards', 'inputs', 'pricing', 'comparisons', 'subscriptions', 'banners', 'headlines', 'heroes', 'testimonials', 'popups', 'faq', 'bonuses', 'whatsapp', 'illustrations', 'footers', 'risk-zero', 'interactivity', 'quiz-funnels', 'authority-logos', 'lead-forms', 'guarantees', 'animations', 'scroll', 'scroll-ctas', 'backgrounds']
        : [activeCategory];

    // Compute counts across all categories for sidebar badges
    (Object.keys(index.categoryBuckets) as ComponentCategory[]).forEach((cat) => {
      const bucket = index.categoryBuckets[cat];
      if (!techSet) {
        categoryCounts[cat] = bucket.length;
      } else {
        let count = 0;
        for (let i = 0; i < bucket.length; i++) {
          if (techSet.has(bucket[i])) count++;
        }
        categoryCounts[cat] = count;
      }
    });

    for (const cat of categories) {
      const bucket = index.categoryBuckets[cat];
      for (let i = 0; i < bucket.length; i++) {
        const idx = bucket[i];
        if (!techSet || techSet.has(idx)) {
          results.push(index.items[idx]);
        }
      }
    }
  } else {
    for (let i = 0; i < candidateIndices.length; i++) {
      const idx = candidateIndices[i];
      if (techSet && !techSet.has(idx)) continue;
      const item = index.items[idx];
      categoryCounts[item.category]++;
      if (activeCategory === 'all' || item.category === activeCategory) {
        results.push(item);
      }
    }
  }

  return {
    items: results,
    elapsedMs: performance.now() - t0,
    categoryCounts,
    totalMatches:
      candidateIndices === null
        ? Object.values(categoryCounts).reduce((a, b) => a + b, 0)
        : Object.values(categoryCounts).reduce((a, b) => a + b, 0),
  };
}
