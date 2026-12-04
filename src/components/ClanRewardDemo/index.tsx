import {useEffect, useRef, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import styles from './styles.module.css';

const STEP_HOLD_MS = 6500;

const STEPS = [
  {
    label: 'Play offline',
    connection: 'Offline',
    area: 'Ashwood Outpost',
    title: 'Victory',
    event: '+50 gold',
    player: 150,
    playerStatus: 'Pending verification',
    clan: null,
    command: 'WinBattle',
    trace: [
      ['Device', 'Runs the reward rule and journals WinBattle.'],
      ['Server', 'No request received. Player balance is still 100.'],
    ],
    verdict: 'Local only',
    detail: 'The player can keep playing. The clan treasury is unavailable offline.',
  },
  {
    label: 'Reconnect',
    connection: 'Online',
    area: 'Ashwood Outpost',
    title: 'Reward confirmed',
    event: '+50 gold verified',
    player: 150,
    playerStatus: 'Confirmed by server',
    clan: 500,
    command: 'WinBattle',
    trace: [
      ['Device', 'Sends the WinBattle action, not a balance to overwrite.'],
      ['Server', 'Re-runs the reward rule. Player balance is now 150.'],
    ],
    verdict: 'Verified',
    detail: 'The same reward moves from pending to confirmed. It isn’t granted a second time.',
  },
  {
    label: 'Donate to clan',
    connection: 'Online',
    area: 'Ironwood Keep',
    title: 'Donation accepted',
    event: '20 gold → clan',
    player: 130,
    playerStatus: 'Confirmed by server',
    clan: 520,
    command: 'DonateGold',
    trace: [
      ['Player', 'Reserves 20 gold so it cannot be spent elsewhere.'],
      ['Clan', 'Accepts the transfer and credits its treasury.'],
      ['Player', 'Finalizes the debit against the reserved gold.'],
    ],
    verdict: 'Applied',
    detail: 'This is a new online command. It changes both the player and the shared treasury.',
  },
  {
    label: 'Retry the request',
    connection: 'Online',
    area: 'Ironwood Keep',
    title: 'Donation still counted once',
    event: 'No second transfer',
    player: 130,
    playerStatus: 'Balance unchanged',
    clan: 520,
    command: 'DonateGold',
    trace: [
      ['Device', 'Didn’t get the reply, so it resends the same operation.'],
      ['Server', 'Recognizes the operation ID and skips the duplicate.'],
    ],
    verdict: 'Duplicate',
    detail: 'The retry leaves both balances alone: 130 gold for the player, 520 for the clan.',
  },
] as const;

export default function ClanRewardDemo(): ReactNode {
  useBrokenLinks().collectAnchor('gameplay-example');
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hovered, setHovered] = useState(false);
  const flowRef = useRef<HTMLDivElement>(null);
  const last = STEPS.length - 1;
  const finished = selected === last;
  const advancing = playing && inView && pageVisible && !reducedMotion && !hovered && !finished;
  const step = STEPS[selected];
  const battlefield = useBaseUrl('/img/clan-demo-outpost.svg');
  const treasury = useBaseUrl('/img/clan-demo-keep.svg');

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(media.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateMotion();
    updateVisibility();
    media.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    const flow = flowRef.current;
    const observer = flow && typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.35), {threshold: 0.35})
      : undefined;
    if (flow) observer?.observe(flow);
    return () => {
      observer?.disconnect();
      media.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  function togglePlayback() {
    if (finished) {
      setSelected(0);
      setPlaying(true);
    } else {
      setPlaying(!playing);
    }
  }

  return (
    <section id="gameplay-example" className="cdb-section cdb-surface">
      <div className="container">
        <div className={styles.flowWrap}>
          <div className={styles.flowIntro}>
            <span className="cdb-kicker">Client · Sync · Server</span>
            <h2>A battle won offline. A clan helped online.</h2>
            <p>Follow the player’s reward on one side and the server’s record on the other.</p>
          </div>
          <div className={styles.flow} ref={flowRef}>
            <div className={styles.flowTop}>
              <div className={styles.steps} role="group" aria-label="Clan reward walkthrough steps">
                {STEPS.map((item, index) => (
                  <button
                    type="button"
                    key={item.label}
                    className={styles.step}
                    aria-pressed={selected === index}
                    aria-controls="gameplay-result"
                    onFocus={() => setPlaying(false)}
                  onClick={() => {
                    setPlaying(false);
                    setSelected(index);
                  }}>
                    <span aria-hidden="true">0{index + 1}</span> {item.label}
                    {selected === index && !finished && !reducedMotion && (
                      <span className={styles.stepTimerTrack} aria-hidden="true">
                        <span
                          className={styles.stepTimer}
                          style={{animationDuration: `${STEP_HOLD_MS}ms`, animationPlayState: advancing ? 'running' : 'paused'}}
                          onAnimationEnd={() => {
                            setSelected(current => current === index ? Math.min(current + 1, last) : current);
                          }}
                        />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {!reducedMotion && (
                <button
                  type="button"
                  className={styles.playback}
                  aria-controls="gameplay-result"
                  onClick={togglePlayback}>
                  <span aria-hidden="true">{finished ? '↺' : playing ? 'Ⅱ' : '▶'}</span>
                  {finished ? 'Replay' : playing ? 'Pause' : 'Play'}
                </button>
              )}
            </div>
            <div
              id="gameplay-result"
              className={styles.result}
              onPointerEnter={event => {
                if (event.pointerType === 'mouse') setHovered(true);
              }}
              onPointerLeave={() => setHovered(false)}
              aria-live={playing && !reducedMotion ? 'off' : 'polite'}
              aria-atomic="true">
              <div className={styles.sides}>
                <div className={styles.game}>
                  <div className={styles.panelHead}>
                    <span>Player view</span>
                    <span className={styles.connection} data-online={step.connection === 'Online'}>
                      {step.connection}
                    </span>
                  </div>
                  <div className={styles.scene}>
                    <img alt="" src={selected < 2 ? battlefield : treasury} width={640} height={300} />
                    <div className={styles.sceneText} key={step.label}>
                      <span>{step.area}</span>
                      <h3>{step.title}</h3>
                      <strong>{step.event}</strong>
                    </div>
                  </div>
                  <dl className={styles.wallet}>
                    <div>
                      <dt>Player purse</dt>
                      <dd><strong>{step.player}</strong> gold</dd>
                      <dd className={styles.balanceStatus}>{step.playerStatus}</dd>
                    </div>
                    <div>
                      <dt>Clan treasury</dt>
                      <dd>{step.clan === null ? 'Unavailable' : <><strong>{step.clan}</strong> gold</>}</dd>
                      <dd className={styles.balanceStatus}>{step.clan === null ? 'Online only' : 'Shared balance'}</dd>
                    </div>
                  </dl>
                </div>
                <div className={styles.engine}>
                  <div className={styles.panelHead}>
                    <span>Under the hood</span>
                    <span className={styles.verdict} data-verdict={step.verdict}>{step.verdict}</span>
                  </div>
                  <div className={styles.engineBody}>
                    <span className={styles.commandLabel}>Gameplay command</span>
                    <code>{step.command}</code>
                    <ol className={styles.trace} role="list">
                      {step.trace.map(([actor, event]) => (
                        <li key={event}>
                          <b>{actor}</b>
                          <p>{event}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
              <p className={styles.detail}>{step.detail}</p>
            </div>
          </div>
          <p className={styles.note}>
            Interactive illustration, not a live game server. <Link to="/platform#running-demo">See what runs in the development demo →</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
