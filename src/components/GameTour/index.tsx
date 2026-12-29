import {useEffect, useRef, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {MINI_RPG_LINES, TOUR_CHAPTERS, type ChapterId} from './tourData';
import {LiveDock} from './LiveDock';
import styles from './styles.module.css';

// Lightweight syntax highlighter for .conjure lines (keeps smooth line-level !focus dimming)
const TOKEN_RE =
  /(\/\/.*$|@@?[a-z_]+|\b(?:table|alias|command|view|invariant|require|else|update|let|return|from|filter|left|join|select|availability|partition|origin|clock|max_per_key|fields|key|delta)\b|\b(?:int|long|CurrencyGroup|CurrencyConfig|CurrencyRow|GearUpgradeConfig|PlayerGear|Clan|ShopOfferConfig|Gold|ChestTicket|me|ctx)\b|\b\d+L?\b)/g;

function renderHighlighted(text: string): ReactNode {
  if (!text) return ' ';
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    let cls = styles.tokKw;
    if (tok.startsWith('//')) cls = styles.tokCom;
    else if (tok.startsWith('@')) cls = styles.tokAnn;
    else if (/^\d/.test(tok)) cls = styles.tokNum;
    else if (/^[A-Z]/.test(tok) || tok === 'int' || tok === 'long' || tok === 'me' || tok === 'ctx')
      cls = styles.tokType;
    parts.push(
      <span key={`${m.index}-${tok}`} className={cls}>
        {tok}
      </span>,
    );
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

  const chapterRefs = useRef<Record<ChapterId, HTMLElement | null>>({
    currencies: null,
    exploit: null,
    'ui-invariant': null,
    'clan-liveops': null,
  });
  const codeScrollRef = useRef<HTMLPreElement | null>(null);

  // Scroll-driven active chapter (Code Hike / Stripe scrollycoding)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.getAttribute('data-chapter') as ChapterId | null;
          if (id) setActive(id);
        }
      },
      {rootMargin: '-28% 0px -42% 0px', threshold: [0.1, 0.4, 0.7]},
    );
    for (const c of TOUR_CHAPTERS) {
      const el = chapterRefs.current[c.id];
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  // Keep the focused block smoothly centered inside the sticky code viewport
  useEffect(() => {
    const pre = codeScrollRef.current;
    if (!pre) return;
    if (active === 'currencies') {
      pre.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }
    const firstFocused = pre.querySelector<HTMLElement>('[data-focused="true"]');
    if (!firstFocused) return;
    const targetTop = Math.max(0, firstFocused.offsetTop - 28);
    pre.scrollTo({top: targetTop, behavior: 'smooth'});
  }, [active]);

  function scrollToChapter(id: ChapterId) {
    setActive(id);
    chapterRefs.current[id]?.scrollIntoView({behavior: 'smooth', block: 'center'});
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
        <span className="cdb-kicker">Interactive walkthrough · 1 file · 52 lines · 4 steps</span>
        <h1>One 52-line RPG. Client, server, and pre-ship proofs.</h1>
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
                onClick={() => setActive(ch.id)}>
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
            <h3>That entire 3-feature RPG is 52 lines.</h3>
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

        {/* Right: Sticky single schema file (!focus dimming) + Live output dock */}
        <aside className={styles.stickyCol} aria-label="Pinned schema and live output">
          <div className={styles.stickyFrame}>
            <div className={styles.fileBar}>
              <span>mini-rpg.conjure</span>
              <span>
                FOCUS · CHAPTER {TOUR_CHAPTERS.find(c => c.id === active)?.num} / 04
              </span>
            </div>

            <pre ref={codeScrollRef} className={styles.codePre}>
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
                      className={cls}>
                      <span className={styles.ln}>{i + 1}</span>
                      <span className={styles.codeText}>{renderHighlighted(line.text)}</span>
                    </div>
                  );
                })}
              </code>
            </pre>

            <div className={styles.dock} aria-live="polite">
              <LiveDock
                chapter={active}
                chestFixed={chestFixed}
                walletGold={walletGold}
                patchPct={patchPct}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
