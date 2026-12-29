import {useEffect, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import CodeBlock from '@theme/CodeBlock';
import {CINEMA_SCENES, FULL_MINI_RPG_CODE} from './scenes';
import {SceneVisual} from './SceneVisuals';
import styles from './styles.module.css';

const TOTAL_MS = CINEMA_SCENES.reduce((acc, s) => acc + s.durationMs, 0);

function formatSec(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export default function GameTour(): ReactNode {
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [elapsedInScene, setElapsedInScene] = useState(0);
  const [showFullModal, setShowFullModal] = useState(false);

  const scene = CINEMA_SCENES[sceneIdx];
  const progress = Math.min(1, elapsedInScene / scene.durationMs);
  const beat: 0 | 1 | 2 = progress < 0.33 ? 0 : progress < 0.67 ? 1 : 2;

  const elapsedBefore = CINEMA_SCENES.slice(0, sceneIdx).reduce((a, s) => a + s.durationMs, 0);
  const totalElapsed = Math.min(TOTAL_MS, elapsedBefore + elapsedInScene);

  // Smooth timer while playing
  useEffect(() => {
    if (!started || !playing || showFullModal) return;
    const tickMs = 80;
    const id = window.setInterval(() => {
      setElapsedInScene(prev => {
        const next = prev + tickMs;
        if (next >= scene.durationMs) {
          if (sceneIdx < CINEMA_SCENES.length - 1) {
            setSceneIdx(i => i + 1);
            return 0;
          }
          setPlaying(false);
          return scene.durationMs;
        }
        return next;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [started, playing, showFullModal, sceneIdx, scene.durationMs]);

  // Keyboard shortcuts when cinema is active (Space = play/pause, Arrows = prev/next)
  useEffect(() => {
    if (!started) return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setPlaying(p => !p);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        jumpTo(sceneIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpTo(sceneIdx - 1);
      } else if (e.key === 'Escape' && showFullModal) {
        setShowFullModal(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, sceneIdx, showFullModal]);

  function startTour() {
    setStarted(true);
    setSceneIdx(0);
    setElapsedInScene(0);
    setPlaying(true);
  }

  function jumpTo(nextIdx: number) {
    const clamped = Math.max(0, Math.min(CINEMA_SCENES.length - 1, nextIdx));
    setSceneIdx(clamped);
    setElapsedInScene(0);
  }

  function togglePlay() {
    if (!playing && sceneIdx === CINEMA_SCENES.length - 1 && elapsedInScene >= scene.durationMs) {
      setSceneIdx(0);
      setElapsedInScene(0);
      setPlaying(true);
      return;
    }
    setPlaying(p => !p);
  }

  // ---- INTRO SCREEN (clean summary + Start button, zero clutter) ----
  if (!started) {
    return (
      <section className={styles.introCard} aria-labelledby="tour-intro-title">
        <div className={styles.introMeta}>
          <span>INTERACTIVE WALKTHROUGH</span>
          <span>8 SCENES · ~60 SECONDS</span>
        </div>
        <h1 id="tour-intro-title" className={styles.introTitle}>
          Watch a 3-feature RPG compile and verify itself.
        </h1>
        <p className={styles.introLead}>
          Currencies, gear upgrades, clans, and a timed event shop — written once in ~95 lines of
          Conjure. Press start to watch how one schema generates your client and server, catches an
          infinite-gold bug, drives UI buttons, and verifies LiveOps patches.
        </p>
        <div className={styles.introActions}>
          <button type="button" className={styles.startBtn} onClick={startTour}>
            <span aria-hidden="true">▶</span> Start walkthrough
          </button>
          <span className={styles.introHint}>Auto-plays like a video · Pause or jump anytime</span>
        </div>
        <div className={styles.chapterPreview}>
          {CINEMA_SCENES.map(s => (
            <button
              key={s.id}
              type="button"
              className={styles.chapterChip}
              onClick={() => {
                setStarted(true);
                setSceneIdx(CINEMA_SCENES.findIndex(x => x.id === s.id));
                setElapsedInScene(0);
                setPlaying(true);
              }}>
              <span>{s.num}</span>
              <em>{s.label}</em>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const finished = !playing && sceneIdx === CINEMA_SCENES.length - 1 && elapsedInScene >= scene.durationMs;

  // ---- CINEMA PLAYER ----
  return (
    <section className={styles.cinema} aria-label="Conjure interactive walkthrough player">
      {/* Top HUD */}
      <div className={styles.hud}>
        <div className={styles.hudLeft}>
          <span className={playing ? styles.dotLive : styles.dotPaused} aria-hidden="true" />
          <span className={styles.hudState}>{playing ? 'PLAYING' : finished ? 'FINISHED' : 'PAUSED'}</span>
          <span className={styles.hudSep}>/</span>
          <span className={styles.hudScene}>
            SCENE {scene.num} OF 0{CINEMA_SCENES.length} · {scene.tag}
          </span>
        </div>
        <div className={styles.hudRight}>
          <button
            type="button"
            className={styles.hudBtn}
            onClick={() => setShowFullModal(v => !v)}>
            {showFullModal ? 'Back to player' : 'Full ~95-line schema'}
          </button>
          <button
            type="button"
            className={styles.hudBtn}
            onClick={() => {
              setStarted(false);
              setPlaying(false);
            }}>
            Exit
          </button>
        </div>
      </div>

      {/* Main Cinema Frame */}
      {showFullModal ? (
        <div className={styles.fullSchemaStage}>
          <CodeBlock language="conjure" showLineNumbers title="mini-rpg.conjure · Complete 3-feature RPG">
            {FULL_MINI_RPG_CODE}
          </CodeBlock>
        </div>
      ) : (
        <div className={styles.stage} key={scene.id}>
          {/* Left: Live Animated Code Canvas */}
          <div className={styles.codeCanvas}>
            <div className={styles.canvasBar}>
              <span>{scene.filename}</span>
              <span className={styles.beatDots} aria-hidden="true">
                {[0, 1, 2].map(b => (
                  <i key={b} className={beat >= b ? styles.beatOn : styles.beatOff} />
                ))}
              </span>
            </div>
            <pre className={styles.pre}>
              <code>
                {scene.lines
                  .filter(line => !line.onlyOnBeats || line.onlyOnBeats.includes(beat))
                  .map((line, i) => {
                    const hl = line.highlightOnBeat?.includes(beat);
                    const cls = [
                      styles.codeLine,
                      hl ? styles.lineHl : '',
                      line.variant === 'bug' ? styles.lineBug : '',
                      line.variant === 'fix' ? styles.lineFix : '',
                      line.variant === 'comment' ? styles.lineComment : '',
                    ]
                      .filter(Boolean)
                      .join(' ');
                    return (
                      <div key={`${i}-${line.text}`} className={cls}>
                        <span className={styles.ln}>{i + 1}</span>
                        <span>{line.text || ' '}</span>
                      </div>
                    );
                  })}
              </code>
            </pre>
          </div>

          {/* Right: Animated Visual Stage */}
          <div className={styles.visualCanvas}>
            <SceneVisual scene={scene.id} beat={beat} />
          </div>
        </div>
      )}

      {/* Narrator Subtitle Bar (1 crisp line at a time) */}
      <div className={styles.subtitleBar} aria-live="polite">
        <span className={styles.subBadge}>{scene.num}</span>
        <p>{scene.captions[beat]}</p>
        {finished && (
          <div className={styles.finishLinks}>
            <Link className={styles.finishPrimary} to="/demos#pre-ship-verifier">
              Try live demos →
            </Link>
            <Link className={styles.finishGhost} to="/articles/proving-a-500-command-rpg-economy">
              Ashen 503-command numbers
            </Link>
          </div>
        )}
      </div>

      {/* Video-Style Scrubber + Transport Controls */}
      <div className={styles.controls}>
        <div className={styles.scrubber} role="tablist" aria-label="Scene timeline">
          {CINEMA_SCENES.map((s, idx) => {
            const fillPct =
              idx < sceneIdx ? 100 : idx === sceneIdx ? Math.round(progress * 100) : 0;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === sceneIdx}
                className={idx === sceneIdx ? styles.segActive : styles.seg}
                onClick={() => jumpTo(idx)}
                title={`${s.num} · ${s.label}`}>
                <span className={styles.segTrack}>
                  <span className={styles.segFill} style={{width: `${fillPct}%`}} />
                </span>
                <span className={styles.segLabel}>
                  {s.num} {s.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.transport}>
          <div className={styles.transportBtns}>
            <button type="button" className={styles.playBtn} onClick={togglePlay}>
              {playing ? '❚❚ Pause' : finished ? '↺ Replay' : '▶ Play'}
            </button>
            <button
              type="button"
              className={styles.stepBtn}
              disabled={sceneIdx === 0}
              onClick={() => jumpTo(sceneIdx - 1)}>
              ← Prev
            </button>
            <button
              type="button"
              className={styles.stepBtn}
              disabled={sceneIdx === CINEMA_SCENES.length - 1}
              onClick={() => jumpTo(sceneIdx + 1)}>
              Next →
            </button>
          </div>
          <span className={styles.timer}>
            {formatSec(totalElapsed)} / {formatSec(TOTAL_MS)}
          </span>
        </div>
      </div>
    </section>
  );
}
