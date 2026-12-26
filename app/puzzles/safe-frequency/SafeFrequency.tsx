// شرح عربي للمبتدئ — تردد الخزنة: تحدي ضبط/تمييز التردد؛ مدخلات اللاعب تغيّر الحالة أو الاختيار، والفوز بتحقيق التردد المطلوب قبل نفاد الوقت. مكوّن اللعبة/المنسق: يستقبل الإعدادات والمدخلات أو seed ونتائج الجولة، ويصل العرض بمحرك الحالة والمؤقت؛ راجع ثوابت المدة وعدد المراحل وممرات الفوز والخسارة هنا.
'use client';

import { useCallback, useEffect, useState } from 'react';
import ReferenceGameFrame from '@/app/puzzles/ReferenceGameFrame';
import styles from '@/app/puzzles/ReferenceGames.module.css';

// عدّل هذه القيم لتغيير عدد الجولات ودقة التطابق وسرعة الضبط.
const TOTAL_ROUNDS = 2;
const MATCH_TO_ADVANCE = 93;
const FREQUENCY_MIN = 1;
const FREQUENCY_MAX = 5;
const AMPLITUDE_MIN = 0.35;
const AMPLITUDE_MAX = 1.35;
const TUNING_STEP = 0.05;
// المقطع لا يعرض عدادًا زمنيًا في مرحلة Frequency؛ لذلك هذه الجولة بلا مؤقت.
const WIDTH = 720;
const HEIGHT = 230;
const CENTER = HEIGHT / 2;

type Signal = { frequency: number; amplitude: number };
type Phase = 'ready' | 'tuning' | 'won';

function createSignal(): Signal {
  return {
    frequency: Math.round((1.45 + Math.random() * 3.1) * 100) / 100,
    amplitude: Math.round((0.48 + Math.random() * 0.77) * 100) / 100,
  };
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function buildWave(frequency: number, amplitude: number) {
  const points = 240;
  const verticalScale = 68 * amplitude;
  return Array.from({ length: points + 1 }, (_, index) => {
    const ratio = index / points;
    const x = ratio * WIDTH;
    const y = CENTER - Math.sin(ratio * Math.PI * 2 * frequency) * verticalScale;
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

function getMatch(player: Signal, target: Signal) {
  const frequencyError = Math.abs(player.frequency - target.frequency) / (FREQUENCY_MAX - FREQUENCY_MIN);
  const amplitudeError = Math.abs(player.amplitude - target.amplitude) / (AMPLITUDE_MAX - AMPLITUDE_MIN);
  return Math.max(0, Math.round((1 - (frequencyError + amplitudeError) / 2) * 100));
}

export default function SafeFrequency() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [round, setRound] = useState(1);
  const [target, setTarget] = useState<Signal>({ frequency: 2.75, amplitude: 0.9 });
  const [player, setPlayer] = useState<Signal>({ frequency: 2.4, amplitude: 0.75 });
  const [message, setMessage] = useState('Tune the orange signal to match the target, then lock it.');
  const match = getMatch(player, target);

  const start = useCallback(() => {
    setRound(1);
    setTarget(createSignal());
    setPlayer({ frequency: 2.4, amplitude: 0.75 });
    setPhase('tuning');
    setMessage('Use the arrow keys to tune. Press Space when the match is high enough.');
  }, []);

  const adjust = useCallback((axis: 'frequency' | 'amplitude', delta: number) => {
    if (phase !== 'tuning') return;
    setPlayer((current) => axis === 'frequency'
      ? { ...current, frequency: Math.round(clamp(current.frequency + delta, FREQUENCY_MIN, FREQUENCY_MAX) * 100) / 100 }
      : { ...current, amplitude: Math.round(clamp(current.amplitude + delta, AMPLITUDE_MIN, AMPLITUDE_MAX) * 100) / 100 });
  }, [phase]);

  const lock = useCallback(() => {
    if (phase !== 'tuning') return;
    const currentMatch = getMatch(player, target);
    if (currentMatch < MATCH_TO_ADVANCE) {
      setMessage(`Not aligned yet — ${currentMatch}% match. Keep tuning and press Space again.`);
      return;
    }
    if (round < TOTAL_ROUNDS) {
      const nextRound = round + 1;
      setRound(nextRound);
      setTarget(createSignal());
      setPlayer({ frequency: 2.4, amplitude: 0.75 });
      setMessage(`Round ${round} complete. Calibrate the next frequency.`);
      return;
    }
    setPhase('won');
    setMessage('All signals matched. Safe unlocked.');
  }, [phase, player, round, target]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (phase !== 'tuning' || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); adjust('frequency', -TUNING_STEP); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); adjust('frequency', TUNING_STEP); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); adjust('amplitude', TUNING_STEP); }
      else if (event.key === 'ArrowDown') { event.preventDefault(); adjust('amplitude', -TUNING_STEP); }
      else if (event.code === 'Space') { event.preventDefault(); lock(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adjust, lock, phase]);

  const targetPath = buildWave(target.frequency, target.amplitude);
  const playerPath = buildWave(player.frequency, player.amplitude);
  const progress = Array.from({ length: TOTAL_ROUNDS }, (_, index) => index < (phase === 'won' ? TOTAL_ROUNDS : round - 1));

  return (
    <ReferenceGameFrame title="Safe — Frequency" subtitle="Match the target signal with the arrow keys. Lock it with Space.">
      <section className={`${styles.panel} ${styles.frequencyPanel}`} aria-label="Safe Frequency game" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Space">
        <div className={styles.topline}>
          <div><p className={styles.eyebrow}>SAFE // SIGNAL CALIBRATION</p><h2 className={styles.heading}>Frequency Match</h2></div>
          <div className={styles.roundBadge} aria-label={`Round ${round} of ${TOTAL_ROUNDS}`}><span className={styles.roundLabel}>ROUND</span>{round} / {TOTAL_ROUNDS}</div>
        </div>

        <div className={styles.statusBox}>
          <span className={styles.statusDot} aria-hidden="true" />
          <div><p className={styles.statusTitle}>{phase === 'ready' ? 'STANDBY' : phase === 'won' ? 'UNLOCKED' : 'LIVE SIGNAL'}</p><p className={styles.statusText}>Adjust frequency and amplitude until the match reaches {MATCH_TO_ADVANCE}%.</p></div>
        </div>

        <div className={styles.waveBox}>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.waveSvg} role="img" aria-label={`Target wave and live orange wave. Current match ${match} percent.`}>
            <defs>
              <pattern id="frequency-grid" width="36" height="25" patternUnits="userSpaceOnUse"><path d="M36 0H0V25" fill="none" stroke="#1b3549" strokeWidth="1" /></pattern>
              <filter id="frequency-glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.5" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <rect width={WIDTH} height={HEIGHT} rx="9" fill="#081522" />
            <rect width={WIDTH} height={HEIGHT} fill="url(#frequency-grid)" />
            <line x1="0" y1={CENTER} x2={WIDTH} y2={CENTER} stroke="#294258" strokeDasharray="4 6" />
            <path d={targetPath} fill="none" stroke="#f2f6fb" strokeWidth="2.5" strokeLinecap="round" opacity=".9" />
            <path d={playerPath} fill="none" stroke="#fb923c" strokeWidth="3.2" strokeLinecap="round" filter="url(#frequency-glow)" />
          </svg>
          <div className={styles.waveLegend}>
            <span className={styles.legendItem}><span className={styles.legendSwatch} /> Target</span>
            <span className={styles.legendItem}><span className={`${styles.legendSwatch} ${styles.legendOrange}`} /> Live signal</span>
          </div>
          <div className={styles.waveStats}>
            <div className={styles.statCell}><p className={styles.statLabel}>Frequency</p><p className={styles.statValue}>{player.frequency.toFixed(2)} cycles</p></div>
            <div className={styles.statCell}><p className={styles.statLabel}>Amplitude</p><p className={styles.statValue}>{player.amplitude.toFixed(2)}×</p></div>
            <div className={styles.statCell}><p className={styles.statLabel}>Match</p><p className={`${styles.statValue} ${styles.matchValue}`}>{match}%</p></div>
          </div>
        </div>

        <div className={styles.controlRow}>
          <div><p className={styles.controlCaption}>Arrow-key controls</p><p className={styles.controlHelp}>← / → frequency · ↑ / ↓ amplitude · Space lock</p></div>
          <div className={styles.arrowPad} aria-label="On-screen tuning controls">
            <button className={styles.controlButton} type="button" onClick={() => adjust('frequency', -TUNING_STEP)} disabled={phase !== 'tuning'} aria-label="Decrease frequency">←</button>
            <button className={styles.controlButton} type="button" onClick={() => adjust('frequency', TUNING_STEP)} disabled={phase !== 'tuning'} aria-label="Increase frequency">→</button>
            <button className={styles.controlButton} type="button" onClick={() => adjust('amplitude', TUNING_STEP)} disabled={phase !== 'tuning'} aria-label="Increase amplitude">↑</button>
            <button className={styles.controlButton} type="button" onClick={() => adjust('amplitude', -TUNING_STEP)} disabled={phase !== 'tuning'} aria-label="Decrease amplitude">↓</button>
          </div>
        </div>

        <div className={styles.progressSegments} aria-label={`Progress: ${phase === 'won' ? TOTAL_ROUNDS : round - 1} of ${TOTAL_ROUNDS} rounds`}>
          {progress.map((done, index) => <span key={index} className={`${styles.segment} ${done ? styles.segmentDone : ''}`} />)}
        </div>
        <p className={`${styles.message} ${phase === 'won' ? styles.messageSuccess : ''}`} role="status" aria-live="polite">{message}</p>
        <div className={styles.actions}>
          {phase === 'ready' && <button type="button" className={styles.actionButton} onClick={start}>START FREQUENCY</button>}
          {phase === 'tuning' && <><button type="button" className={styles.actionButton} onClick={lock}>LOCK SIGNAL · SPACE</button><button type="button" className={styles.secondaryButton} onClick={start}>RESTART</button></>}
          {phase === 'won' && <button type="button" className={styles.actionButton} onClick={start}>PLAY AGAIN</button>}
        </div>
      </section>
    </ReferenceGameFrame>
  );
}
