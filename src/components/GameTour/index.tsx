import {useEffect, useRef, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {
  CONSTRUCT_DOCS,
  MINI_RPG_LINES,
  TOUR_CHAPTERS,
  type ChapterId,
  type ConstructDoc,
} from './tourData';
import {LiveDock} from './LiveDock';
import styles from './styles.module.css';

// Matches compound hoverable constructs first, then single syntax tokens
const TOKEN_RE =
  /(\/\/.*$|partition:\s*(?:content|player|clan)|clock:\s*(?:monotonic_hwm|bounded)|origin:\s*tracked|@@(?:dense|unique)|@(?:currency|range|relation|id)|\b(?:max_per_key|availability|invariant|alias|table|command|view|require|else|update|let|return|from|filter|left|join|select|fields|key|delta)\b|\b(?:int|long|CurrencyGroup|CurrencyConfig|CurrencyRow|GearUpgradeConfig|PlayerGear|Clan|ShopOfferConfig|Gold|ChestTicket|me|ctx)\b|\b\d+L?\b)/g;

type TooltipState = {
  doc: ConstructDoc;
  x: number;
  y: number;
  placeBelow: boolean;
};

function renderHighlighted(
  text: string,
  onInspect: (doc: ConstructDoc, el: HTMLElement) => void,
  onLeave: () => void,
): ReactNode {
  if (!text) return ' ';
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    const normalizedKey = tok.replace(/\s+/g, ' ');
    const doc = CONSTRUCT_DOCS[normalizedKey];

    let cls = styles.tokKw;
    if (tok.startsWith('//')) cls = styles.tokCom;
    else if (tok.startsWith('@')) cls = styles.tokAnn;
    else if (/^\d/.test(tok)) cls = styles.tokNum;
    else if (
      /^[A-Z]/.test(tok) ||
      tok === 'int' ||
      tok === 'long' ||
      tok === 'me' ||
      tok === 'ctx'
    )
      cls = styles.tokType;

    if (doc) {
      parts.push(
        <span
          key={`${m.index}-${tok}`}
          role="button"
          tabIndex={0}
          className={`${cls} ${styles.tokExplain}`}
          onMouseEnter={e => onInspect(doc, e.currentTarget)}
          onMouseLeave={onLeave}
          onFocus={e => onInspect(doc, e.currentTarget)}
          onBlur={onLeave}
          onClick={e => {
            e.stopPropagation();
            onInspect(doc, e.currentTarget);
          }}>
          {tok}
        </span>,
      );
    } else {
      parts.push(
        <span key={`${m.index}-${tok}`} className={cls}>
          {tok}
        </span>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function GameTour(): ReactNode {
  const [active, setActive] = useState<ChapterId>('currencies');
  const [chestFixed, setChestFixed] = useState(false);
  const [walletGold, setWalletGold] = useState(600);
  const [patchPct, setPatchPct] = useState<0 | 25>(25);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const chapterRefs = useRef<Record<ChapterId, HTMLElement | null>>({
    currencies: null,
    exploit: null,
    'ui-invariant': null,
    'clan-liveops': null,
  });
  const frameRef = useRef<HTMLDivElement | null>(null);
  const codeScrollRef = useRef<HTMLPreElement | null>(null);
  const pageLockUntilRef = useRef<number>(0);
  const codeLockUntilRef = useRef<number>(0);
  const lastDriverRef = useRef<'page' | 'code'>('page');
  const codeRafRef = useRef<number>(0);
  const pageAnimRef = useRef<number>(0);
  const codeAnimRef = useRef<number>(0);
  const codeSyncTimerRef = useRef<number>(0);

  // Silky cubic-eased window scroll (smoother & more consistent than native behavior:'smooth')
  function smoothScrollWindowTo(targetY: number, durationMs = 460) {
    if (pageAnimRef.current) window.cancelAnimationFrame(pageAnimRef.current);
    const startY = window.scrollY;
    const diff = targetY - startY;
    if (Math.abs(diff) < 4) return;
    const startTime = performance.now();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    pageLockUntilRef.current = Date.now() + durationMs + 140;

    function step(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      window.scrollTo(0, startY + diff * easeOutCubic(t));
      if (t < 1) {
        pageAnimRef.current = window.requestAnimationFrame(step);
      } else {
        pageAnimRef.current = 0;
      }
    }
    pageAnimRef.current = window.requestAnimationFrame(step);
  }

  // Matching cubic-eased scroll for the sticky code viewport
  function smoothScrollCodeTo(targetTop: number, durationMs = 460) {
    const el = codeScrollRef.current;
    if (!el) return;
    if (codeAnimRef.current) window.cancelAnimationFrame(codeAnimRef.current);
    const startTop = el.scrollTop;
    const diff = targetTop - startTop;
    if (Math.abs(diff) < 3) return;
    const startTime = performance.now();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    codeLockUntilRef.current = Date.now() + durationMs + 140;

    function step(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      el!.scrollTop = startTop + diff * easeOutCubic(t);
      if (t < 1) {
        codeAnimRef.current = window.requestAnimationFrame(step);
      } else {
        codeAnimRef.current = 0;
      }
    }
    codeAnimRef.current = window.requestAnimationFrame(step);
  }

  function handleInspect(doc: ConstructDoc, target: HTMLElement) {
    const frame = frameRef.current;
    if (!frame) return;
    const fRect = frame.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const cardW = 310;
    const rawX = tRect.left - fRect.left + tRect.width / 2 - cardW / 2;
    const x = Math.max(12, Math.min(fRect.width - cardW - 12, rawX));
    const spaceAbove = tRect.top - fRect.top;
    const placeBelow = spaceAbove < 135;
    const y = placeBelow ? tRect.bottom - fRect.top + 8 : tRect.top - fRect.top - 8;
    setTooltip({doc, x, y, placeBelow});
  }

  function handleLeave() {
    setTooltip(null);
  }

  // Smooth, hysteresis-stabilized page-scroll tracking (left -> right)
  useEffect(() => {
    let rafId = 0;

    function pickActive() {
      rafId = 0;
      if (Date.now() < pageLockUntilRef.current) return;

      const focalY = window.innerHeight * 0.42;
      let bestId: ChapterId = 'currencies';
      let bestDist = Number.POSITIVE_INFINITY;

      for (const ch of TOUR_CHAPTERS) {
        const el = chapterRefs.current[ch.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const centerY = rect.top + rect.height * 0.5;
        const dist = Math.abs(centerY - focalY);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = ch.id;
        }
      }

      setActive(prev => {
        if (prev === bestId) return prev;
        const prevEl = chapterRefs.current[prev];
        if (prevEl) {
          const prevRect = prevEl.getBoundingClientRect();
          const prevDist = Math.abs(prevRect.top + prevRect.height * 0.5 - focalY);
          if (prevDist - bestDist < 36) return prev;
        }
        lastDriverRef.current = 'page';
        return bestId;
      });
    }

    function onScroll() {
      if (!rafId) rafId = window.requestAnimationFrame(pickActive);
    }

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (codeRafRef.current) window.cancelAnimationFrame(codeRafRef.current);
      if (pageAnimRef.current) window.cancelAnimationFrame(pageAnimRef.current);
      if (codeAnimRef.current) window.cancelAnimationFrame(codeAnimRef.current);
      if (codeSyncTimerRef.current) window.clearTimeout(codeSyncTimerRef.current);
    };
  }, []);

  // Only scroll the sticky code viewport when driven by page scroll or click (never when user scrolled the code)
  useEffect(() => {
    if (lastDriverRef.current === 'code') return;
    const pre = codeScrollRef.current;
    if (!pre) return;
    if (active === 'currencies') {
      if (pre.scrollTop > 4) smoothScrollCodeTo(0, 460);
      return;
    }
    const focusedNodes = pre.querySelectorAll<HTMLElement>('[data-focused="true"]');
    if (focusedNodes.length === 0) return;
    const first = focusedNodes[0];
    const last = focusedNodes[focusedNodes.length - 1];
    const blockTop = first.offsetTop;
    const blockBottom = last.offsetTop + last.offsetHeight;
    const viewTop = pre.scrollTop;
    const viewBottom = viewTop + pre.clientHeight;

    if (blockTop >= viewTop + 12 && blockBottom <= viewBottom - 12) return;

    const targetTop = Math.max(0, blockTop - 24);
    smoothScrollCodeTo(targetTop, 460);
  }, [active]);

  // Reverse sync: when the user manually scrolls the code pane, highlight & scroll the matching left chapter
  function handleCodeScroll() {
    setTooltip(null);
    if (Date.now() < codeLockUntilRef.current) return;
    if (codeRafRef.current) return;
    codeRafRef.current = window.requestAnimationFrame(() => {
      codeRafRef.current = 0;
      const pre = codeScrollRef.current;
      if (!pre) return;

      // Near top -> chapter 01; near bottom -> chapter 04
      let matched: ChapterId | null = null;
      if (pre.scrollTop <= 16) {
        matched = TOUR_CHAPTERS[0].id;
      } else if (pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 16) {
        matched = TOUR_CHAPTERS[TOUR_CHAPTERS.length - 1].id;
      } else {
        const focal = pre.scrollTop + pre.clientHeight * 0.38;
        const rows = pre.querySelectorAll<HTMLElement>('[data-line-chapter]');
        let bestDist = Number.POSITIVE_INFINITY;
        for (const row of rows) {
          const ch = row.getAttribute('data-line-chapter') as ChapterId | null;
          if (!ch) continue;
          const mid = row.offsetTop + row.offsetHeight * 0.5;
          const d = Math.abs(mid - focal);
          if (d < bestDist) {
            bestDist = d;
            matched = ch;
          }
        }
      }

      if (matched && matched !== active) {
        const nextChapter = matched;
        lastDriverRef.current = 'code';
        setActive(nextChapter);
        if (codeSyncTimerRef.current) window.clearTimeout(codeSyncTimerRef.current);
        codeSyncTimerRef.current = window.setTimeout(() => {
          const el = chapterRefs.current[nextChapter];
          if (!el) return;
          const navHeight = 60;
          const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navHeight - 16);
          smoothScrollWindowTo(top, 440);
        }, 90);
      }
    });
  }

  function scrollToChapter(id: ChapterId) {
    lastDriverRef.current = 'page';
    setActive(id);
    const el = chapterRefs.current[id];
    if (!el) return;
    const navHeight = 60;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navHeight - 16);
    smoothScrollWindowTo(top, 480);
  }

  const visibleLines = MINI_RPG_LINES.filter(l => {
    if (l.mode === 'bugOnly') return !chestFixed;
    if (l.mode === 'fixOnly') return chestFixed;
    return true;
  });

  return (
    <div className={styles.page}>
      {/* Compact intro with clear Start button */}
      <header className={styles.hero}>
        <span className="cdb-kicker">Interactive walkthrough · 1 file · 3 meta-features · 4 steps</span>
        <h1>One RPG schema. Client, server, and pre-ship proofs.</h1>
        <p>
          Scroll at your own pace. On the left: four problems every live-service studio hits. On the
          right: the exact same <code>mini-rpg.conjure</code> file staying in view while its active
          lines light up and drive live compiler output below.
        </p>
        <div className={styles.heroBar}>
          <button
            type="button"
            className={styles.startBtn}
            onClick={() => scrollToChapter('currencies')}>
            Start scrolling ↓
          </button>
          <div className={styles.jumpPills}>
            {TOUR_CHAPTERS.map(ch => (
              <button
                key={ch.id}
                type="button"
                className={active === ch.id ? styles.pillOn : styles.pill}
                onClick={() => scrollToChapter(ch.id)}>
                <span>{ch.num}</span> {ch.kicker.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main 2-column Scrollycoding layout */}
      <div className={styles.scrolly}>
        {/* Left: 4 spacious, human-readable chapters */}
        <div className={styles.narrativeCol}>
          {TOUR_CHAPTERS.map(ch => {
            const isActive = active === ch.id;
            return (
              <section
                key={ch.id}
                ref={el => {
                  chapterRefs.current[ch.id] = el;
                }}
                data-chapter={ch.id}
                className={isActive ? styles.chapterActive : styles.chapter}
                onClick={() => scrollToChapter(ch.id)}>
                <div className={styles.chapHead}>
                  <span className={styles.chapNum}>{ch.num}</span>
                  <span className={styles.chapKicker}>{ch.kicker}</span>
                </div>
                <h2>{ch.title}</h2>
                <p className={styles.chapBody}>{ch.body}</p>
                <p className={styles.chapAside}>{ch.aside}</p>

                {/* Inline Bret-Victor "What if?" micro-controls right in the story */}
                {ch.id === 'exploit' && (
                  <div className={styles.inlineControl}>
                    <button
                      type="button"
                      className={chestFixed ? styles.ctrlGood : styles.ctrlBad}
                      onClick={e => {
                        e.stopPropagation();
                        setChestFixed(v => !v);
                      }}>
                      {chestFixed
                        ? '↺ Revert to buggy rule (omit ticket debit)'
                        : 'Fix it: add 1-line ChestTicket debit →'}
                    </button>
                  </div>
                )}

                {ch.id === 'ui-invariant' && (
                  <div className={styles.inlineControl}>
                    <span className={styles.ctrlLabel}>Test player wallet:</span>
                    <button
                      type="button"
                      className={walletGold === 600 ? styles.ctrlGood : styles.ctrlNeutral}
                      onClick={e => {
                        e.stopPropagation();
                        setWalletGold(600);
                      }}>
                      600 gold (can afford)
                    </button>
                    <button
                      type="button"
                      className={walletGold === 200 ? styles.ctrlBad : styles.ctrlNeutral}
                      onClick={e => {
                        e.stopPropagation();
                        setWalletGold(200);
                      }}>
                      200 gold (short)
                    </button>
                  </div>
                )}

                {ch.id === 'clan-liveops' && (
                  <div className={styles.inlineControl}>
                    <span className={styles.ctrlLabel}>Simulate balance patch:</span>
                    <button
                      type="button"
                      className={patchPct === 0 ? styles.ctrlGood : styles.ctrlNeutral}
                      onClick={e => {
                        e.stopPropagation();
                        setPatchPct(0);
                      }}>
                      Baseline (400g)
                    </button>
                    <button
                      type="button"
                      className={patchPct === 25 ? styles.ctrlGood : styles.ctrlNeutral}
                      onClick={e => {
                        e.stopPropagation();
                        setPatchPct(25);
                      }}>
                      +25% patch (500g)
                    </button>
                  </div>
                )}
              </section>
            );
          })}

          {/* Clean closing CTA at the end of scroll */}
          <div className={styles.outro}>
            <h3>That entire 3-feature RPG is one readable file.</h3>
            <p>
              Same model scales to our 503-command reference RPG (Ashen) — where these exact checks
              caught 48 real formula bugs and a live infinite-gold loop before launch.
            </p>
            <div className={styles.outroBtns}>
              <Link className="button button--primary" to="/demos#pre-ship-verifier">
                Try the live demos →
              </Link>
              <Link className="button button--secondary" to="/articles/proving-a-500-command-rpg-economy">
                Read the Ashen case study
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Sticky single schema file (!focus dimming) + Construct tooltips + Live output dock */}
        <aside className={styles.stickyCol} aria-label="Pinned schema and live output">
          <div ref={frameRef} className={styles.stickyFrame}>
            <div className={styles.fileBar}>
              <span>mini-rpg.conjure</span>
              <span className={styles.fileHint}>Hover underlined keywords for details</span>
              <span className={styles.fileFocus}>
                CHAPTER {TOUR_CHAPTERS.find(c => c.id === active)?.num} / 04
              </span>
            </div>

            <pre
              ref={codeScrollRef}
              className={styles.codePre}
              onScroll={handleCodeScroll}>
              <code>
                {visibleLines.map((line, i) => {
                  const focused = line.chapters.includes(active);
                  const cls = [
                    styles.line,
                    focused ? styles.lineFocused : styles.lineDim,
                    line.tone === 'bug' && focused ? styles.lineBug : '',
                    line.tone === 'fix' && focused ? styles.lineFix : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <div
                      key={line.id}
                      data-focused={focused ? 'true' : 'false'}
                      data-line-chapter={line.chapters[0] ?? undefined}
                      className={cls}>
                      <span className={styles.ln}>{i + 1}</span>
                      <span className={styles.codeText}>
                        {renderHighlighted(line.text, handleInspect, handleLeave)}
                      </span>
                    </div>
                  );
                })}
              </code>
            </pre>

            {tooltip && (
              <div
                role="tooltip"
                className={tooltip.placeBelow ? styles.tooltipBelow : styles.tooltipAbove}
                style={{left: `${tooltip.x}px`, top: `${tooltip.y}px`}}>
                <div className={styles.tooltipHead}>
                  <code>{tooltip.doc.token}</code>
                  <span>{tooltip.doc.kind}</span>
                </div>
                <strong>{tooltip.doc.title}</strong>
                <p>{tooltip.doc.body}</p>
              </div>
            )}

            <div className={styles.dock} aria-live="polite">
              <div key={active} className={styles.dockEnter}>
                <LiveDock
                  chapter={active}
                  chestFixed={chestFixed}
                  walletGold={walletGold}
                  patchPct={patchPct}
                />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
