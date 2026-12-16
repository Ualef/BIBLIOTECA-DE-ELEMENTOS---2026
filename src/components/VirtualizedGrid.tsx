import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ComponentConfig, ComponentItem, ThemeMode } from '../types/catalog';
import { ComponentCard } from './ComponentCard';

interface VirtualizedGridProps {
  items: ComponentItem[];
  singleColumn?: boolean;
  minColWidth?: number;
  theme: ThemeMode;
  onInspect: (item: ComponentItem, config: ComponentConfig) => void;
  onCopy: (item: ComponentItem, config: ComponentConfig) => void;
  onPreviewNav: (item: ComponentItem, config: ComponentConfig) => void;
  onSimulate?: (item: ComponentItem, config: ComponentConfig) => void;
  savedItemIds?: Set<string>;
  onToggleSave?: (item: ComponentItem, config: ComponentConfig) => void;
  onToast: (msg: string) => void;
  onRenderedCountChange?: (mountedCount: number) => void;
}

const GAP_PX = 16;
const MIN_COL_WIDTH = 285;
const OVERSCAN_ROWS = 2;

export const VirtualizedGrid: React.FC<VirtualizedGridProps> = ({
  items,
  singleColumn = false,
  minColWidth = MIN_COL_WIDTH,
  theme,
  onInspect,
  onCopy,
  onPreviewNav,
  onSimulate,
  savedItemIds,
  onToggleSave,
  onToast,
  onRenderedCountChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(880);
  const [scrollState, setScrollState] = useState<{ scrollY: number; viewportH: number }>({
    scrollY: 0,
    viewportH: 900,
  });

  // Measured row heights cache keyed by `${rowIndex}`
  const rowHeightsRef = useRef<Map<number, number>>(new Map());
  const [measureVersion, setMeasureVersion] = useState(0);

  // Shared IntersectionObserver to pause CSS animations on off-screen cards
  const animObserver = useMemo(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
    return new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          (entry.target as HTMLElement).setAttribute(
            'data-in-view',
            entry.isIntersecting ? 'true' : 'false'
          );
        }
      },
      { rootMargin: '120px 0px' }
    );
  }, []);

  useEffect(() => {
    return () => {
      animObserver?.disconnect();
    };
  }, [animObserver]);

  // Measure container width with ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        if (w > 0) {
          setContainerWidth((prev) => (Math.abs(prev - w) > 2 ? w : prev));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Column count calculation
  const colCount = useMemo(() => {
    if (singleColumn) return 1;
    return Math.max(1, Math.floor((containerWidth + GAP_PX) / (minColWidth + GAP_PX)));
  }, [containerWidth, singleColumn, minColWidth]);

  const totalRows = Math.ceil(items.length / colCount);
  const defaultRowHeight = singleColumn ? 340 : 410;

  // Reset measured heights when dataset or column layout changes
  useEffect(() => {
    rowHeightsRef.current.clear();
    setMeasureVersion((v) => v + 1);
  }, [items, colCount]);

  // Window scroll tracking throttled with rAF
  useEffect(() => {
    let rafId: number | null = null;
    const updateScroll = () => {
      rafId = null;
      setScrollState({
        scrollY: window.scrollY,
        viewportH: window.innerHeight || 900,
      });
    };
    const onScrollOrResize = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Build cumulative row offset table (O(R) where R <= 5000, < 0.2ms)
  const { rowOffsets, totalHeight } = useMemo(() => {
    const offsets = new Float64Array(totalRows + 1);
    let acc = 0;
    for (let r = 0; r < totalRows; r++) {
      offsets[r] = acc;
      const h = rowHeightsRef.current.get(r) ?? defaultRowHeight;
      acc += h + (r < totalRows - 1 ? GAP_PX : 0);
    }
    offsets[totalRows] = acc;
    return { rowOffsets: offsets, totalHeight: acc };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalRows, defaultRowHeight, measureVersion]);

  // Compute visible row range using binary search
  const { startRow, endRow, offsetY } = useMemo(() => {
    if (totalRows === 0) return { startRow: 0, endRow: -1, offsetY: 0 };

    const containerTop = containerRef.current
      ? containerRef.current.getBoundingClientRect().top + window.scrollY
      : 0;
    const relScrollTop = Math.max(0, scrollState.scrollY - containerTop);
    const relScrollBottom = relScrollTop + scrollState.viewportH;

    // Binary search first row overlapping relScrollTop
    let lo = 0;
    let hi = totalRows - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (rowOffsets[mid + 1] <= relScrollTop) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    const firstVisible = lo;

    // Binary search last row overlapping relScrollBottom
    lo = firstVisible;
    hi = totalRows - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (rowOffsets[mid] <= relScrollBottom) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    const lastVisible = lo;

    const sRow = Math.max(0, firstVisible - OVERSCAN_ROWS);
    const eRow = Math.min(totalRows - 1, lastVisible + OVERSCAN_ROWS);

    return {
      startRow: sRow,
      endRow: eRow,
      offsetY: rowOffsets[sRow] ?? 0,
    };
  }, [totalRows, scrollState, rowOffsets]);

  const measureRowRef = useCallback((rowIdx: number, el: HTMLDivElement | null) => {
    if (!el) return;
    const h = Math.ceil(el.getBoundingClientRect().height);
    if (h > 0) {
      const prev = rowHeightsRef.current.get(rowIdx);
      if (prev === undefined || Math.abs(prev - h) > 2) {
        rowHeightsRef.current.set(rowIdx, h);
        setMeasureVersion((v) => v + 1);
      }
    }
  }, []);

  const visibleRowIndices = useMemo(() => {
    const arr: number[] = [];
    for (let r = startRow; r <= endRow; r++) arr.push(r);
    return arr;
  }, [startRow, endRow]);

  useEffect(() => {
    if (!onRenderedCountChange) return;
    let count = 0;
    for (const r of visibleRowIndices) {
      const startIdx = r * colCount;
      const endIdx = Math.min(items.length, startIdx + colCount);
      count += endIdx - startIdx;
    }
    onRenderedCountChange(count);
  }, [visibleRowIndices, colCount, items.length, onRenderedCountChange]);

  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      style={{ height: `${totalHeight}px` }}
    >
      <div
        className="w-full flex flex-col"
        style={{
          transform: `translate3d(0, ${offsetY}px, 0)`,
          gap: `${GAP_PX}px`,
          willChange: 'transform',
        }}
      >
        {visibleRowIndices.map((rowIdx) => {
          const startIdx = rowIdx * colCount;
          const rowItems = items.slice(startIdx, startIdx + colCount);
          return (
            <div
              key={rowIdx}
              ref={(el) => measureRowRef(rowIdx, el)}
              className="grid gap-4 items-stretch"
              style={{
                gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
              }}
            >
              {rowItems.map((item) => (
                <ComponentCard
                  key={item.id}
                  item={item}
                  theme={theme}
                  onInspect={onInspect}
                  onCopy={onCopy}
                  onPreviewNav={onPreviewNav}
                  onSimulate={onSimulate}
                  isSaved={savedItemIds ? savedItemIds.has(item.id) : false}
                  onToggleSave={onToggleSave}
                  onToast={onToast}
                  observer={animObserver}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
