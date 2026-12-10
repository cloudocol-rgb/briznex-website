'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

export interface TabItem {
  id: string;
  label: string;
  panel: ReactNode;
}

/**
 * WAI-ARIA tabs (automatic activation): arrow keys, Home and End move between tabs; the panels are
 * rendered on the server and passed in. Motion (WP-08B): one indicator slides to the selected tab,
 * and on wide screens the panels share one grid cell so views crossfade without moving the page.
 * Panel states: `active`; `leaving` (fading out for the crossfade, inert); `idle` (hidden, with
 * `content-visibility: hidden` so the browser skips its rendering work). Non-active panels are
 * always `inert`, so they are never focusable or announced, including mid-transition.
 */
export function Tabs({ items, label }: { items: readonly TabItem[]; label: string }) {
  const [active, setActiveIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  function setActive(next: number) {
    if (next === active) return;
    setLeaving(active);
    setActiveIndex(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLeaving(null), 200); // > fade-out (160 ms)
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  // Position the indicator under the selected tab (also on resize, when tabs may wrap).
  useLayoutEffect(() => {
    const list = listRef.current;
    const bar = barRef.current;
    if (!list || !bar) return;
    const place = () => {
      const tab = refs.current[active];
      if (!tab) return;
      bar.style.width = `${tab.offsetWidth}px`;
      bar.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop + tab.offsetHeight - 2}px)`;
      if (list.dataset.indicator !== 'on') {
        void bar.offsetWidth; // commit the first position before transitions apply
        list.dataset.indicator = 'on';
      }
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % items.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + items.length) % items.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  }

  return (
    <>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        className="mk-tablist relative mt-8 flex flex-wrap justify-center gap-x-7 gap-y-1"
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-controls={`panel-${item.id}`}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="mk-tab"
          >
            {item.label}
          </button>
        ))}
        <span ref={barRef} aria-hidden="true" className="mk-tab-bar" />
      </div>
      <div className="mk-panels mt-6">
        {items.map((item, index) => (
          <div
            key={item.id}
            role="tabpanel"
            id={`panel-${item.id}`}
            aria-labelledby={`tab-${item.id}`}
            tabIndex={index === active ? 0 : -1}
            inert={index !== active}
            aria-hidden={index !== active ? true : undefined}
            data-active={index === active}
            data-state={index === active ? 'active' : index === leaving ? 'leaving' : 'idle'}
            className="mk-panel rounded-sm"
          >
            {item.panel}
          </div>
        ))}
      </div>
    </>
  );
}
