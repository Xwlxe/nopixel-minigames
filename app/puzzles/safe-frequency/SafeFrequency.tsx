// شرح عربي للمبتدئ — التردد الآمن: تتغير الإشارة البيضاء تدريجياً، وعلى اللاعب ضبط الإشارة البرتقالية لتبقى قريبة منها؛ ضغط الأسهم باستمرار يكرر الضبط بسلاسة بدل النقر المتكرر.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ReferenceGameFrame from '@/app/puzzles/ReferenceGameFrame';
import styles from '@/app/puzzles/ReferenceGames.module.css';

// غيّر الثوابت هنا لضبط عدد الجولات، حدّ التطابق، وسرعة حركة الإشارة.
const TOTAL_ROUNDS = 2;
const MATCH_TO_ADVANCE = 93;
const FREQUENCY_MIN = 1;
const FREQUENCY_MAX = 5;
const AMPLITUDE_MIN = 0.35;
const AMPLITUDE_MAX = 1.35;
const TUNING_STEP = 0.05;
const UPDATE_INTERVAL_MS = 60;
// لا يوجد عدّاد زمني لهذه اللعبة؛ الرسم يتحرك فقط أثناء الجولة.
const WIDTH = 720;
const HEIGHT = 230;
const CENTER = HEIGHT / 2;

type Signal = { frequency: number; amplitude: number };
type Phase = 'ready' | 'tuning' | 'won';
type Direction = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

const DIRECTIONS: Direction[] = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

function createSignal(): Signal {
  return {
    frequency: Math.round((1.45 + Math.random() * 3.1) * 100) / 100,
    amplitude: Math.round((0.48 + Math.random() * 0.77) * 100) / 100,
  };
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function roundToHundredth(value: number) {
  return Math.round(value * 100) / 100;
}

function tune(signal: Signal, direction: Direction, steps = 1): Signal {
  if (direction === 'ArrowLeft') {
    return { ...signal, frequency: roundToHundredth(clamp(signal.frequency - TUNING_STEP * steps, FREQUENCY_MIN, FREQUENCY_MAX)) };
  }
  if (direction === 'ArrowRight') {
    return { ...signal, frequency: roundToHundredth(clamp(signal.frequency + TUNING_STEP * steps, FREQUENCY_MIN, FREQUENCY_MAX)) };
  }
  if (direction === 'ArrowUp') {
    return { ...signal, amplitude: roundToHundredth(clamp(signal.amplitude + TUNING_STEP * steps, AMPLITUDE_MIN, AMPLITUDE_MAX)) };
  }
  return { ...signal, amplitude: roundToHundredth(clamp(signal.amplitude - TUNING_STEP * steps, AMPLITUDE_MIN, AMPLITUDE_MAX)) };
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
  const [targetBase, setTargetBase] = useState<Signal>({ frequency: 2.75, amplitude: 0.9 });
  const [target, setTarget] = useState<Signal>({ frequency: 2.75, amplitude: 0.9 });
  const [player, setPlayer] = useState<Signal>({ frequency: 2.4, amplitude: 0.75 });
  const [message, setMessage] = useState('Tune the orange signal to follow the moving white signal, then lock it.');
  const heldDirections = useRef(new Set<Direction>());
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const match = getMatch(player, target);

  const clearHeldDirections = useCallback(() => {
    heldDirections.current.clear();
  }, []);

  const start = useCallback(() => {
    const nextTarget = createSignal();
    clearHeldDirections();
    setRound(1);
    setTargetBase(nextTarget);
    setTarget(nextTarget);
    setPlayer({ frequency: 2.4, amplitude: 0.75 });
    phaseRef.current = 'tuning';
    setPhase('tuning');
    setMessage('The white target is moving. Hold an arrow to keep the orange signal aligned; press Space to lock.');
  }, [clearHeldDirections]);

  const lock = useCallback(() => {
    if (phaseRef.current !== 'tuning') return;
    const currentMatch = getMatch(player, target);
    if (currentMatch < MATCH_TO_ADVANCE) {
      setMessage(`Not aligned yet — ${currentMatch}% match. Keep tuning and press Space again.`);
      return;
    }

    clearHeldDirections();
    if (round < TOTAL_ROUNDS) {
      const nextRound = round + 1;
      const nextTarget = createSignal();
      setRound(nextRound);
      setTargetBase(nextTarget);
      setTarget(nextTarget);
      setPlayer({ frequency: 2.4, amplitude: 0.75 });
      setMessage(`Round ${round} complete. Follow the next moving signal.`);
      return;
    }

    phaseRef.current = 'won';
    setPhase('won');
    setMessage('All signals matched. Safe unlocked.');
  }, [clearHeldDirections, player, round, target]);

  const lockRef = useRef(lock);
  lockRef.current = lock;

  // حرّك الهدف الأبيض قليلاً باستمرار، وطبّق خطوة ضبط دورية ما دام السهم مضغوطاً.
  useEffect(() => {
    if (phase !== 'tuning') return;
    const startedAt = performance.now();
    const interval = window.setInterval(() => {
      const seconds = (performance.now() - startedAt) / 1000;
      setTarget({
        frequency: roundToHundredth(clamp(targetBase.frequency + Math.sin(seconds * 0.7) * 0.16, FREQUENCY_MIN, FREQUENCY_MAX)),
        amplitude: roundToHundredth(clamp(targetBase.amplitude + Math.sin(seconds * 0.46) * 0.08, AMPLITUDE_MIN, AMPLITUDE_MAX)),
      });

      const held = heldDirections.current;
      const frequencySteps = Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'));
      const amplitudeSteps = Number(held.has('ArrowUp')) - Number(held.has('ArrowDown'));
      if (frequencySteps === 0 && amplitudeSteps === 0) return;

      setPlayer((current) => {
        let next = current;
        if (frequencySteps < 0) next = tune(next, 'ArrowLeft');
        if (frequencySteps > 0) next = tune(next, 'ArrowRight');
        if (amplitudeSteps < 0) next = tune(next, 'ArrowDown');
        if (amplitudeSteps > 0) next = tune(next, 'ArrowUp');
        return next;
      });
    }, UPDATE_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [phase, targetBase]);

  // Listen for key-down and key-up so tuning continues only while an arrow is held.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (phaseRef.current !== 'tuning') return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.isContentEditable || ['INPUT', 'TEXTAREA'].includes(targetElement?.tagName ?? '')) return;

      if (DIRECTIONS.includes(event.key as Direction)) {
        event.preventDefault();
        heldDirections.current.add(event.key as Direction);
        return;
      }

      // Let focused buttons handle Space themselves; otherwise Space locks the signal.
      if (event.code === 'Space' && !event.repeat && !targetElement?.closest('button')) {
        event.preventDefault();
        lockRef.current();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (DIRECTIONS.includes(event.key as Direction)) heldDirections.current.delete(event.key as Direction);
    };
    const onBlur = () => clearHeldDirections();
    const onVisibilityChange = () => {
      if (document.hidden) clearHeldDirections();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearHeldDirections();
    };
  }, [clearHeldDirections]);

  const beginHold = (direction: Direction, event: React.PointerEvent<HTMLButtonElement>) => {
    if (phaseRef.current !== 'tuning') return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    heldDirections.current.add(direction);
    setPlayer((current) => tune(current, direction));
  };

  const stopHold = (direction: Direction, event: React.PointerEvent<HTMLButtonElement>) => {
    heldDirections.current.delete(direction);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const nudge = (direction: Direction) => {
    if (phaseRef.current === 'tuning') setPlayer((current) => tune(current, direction));
  };

  const targetPath = buildWave(target.frequency, target.amplitude);
  const playerPath = buildWave(player.frequency, player.amplitude);
  const progress = Array.from({ length: TOTAL_ROUNDS }, (_, index) => index < (phase === 'won' ? TOTAL_ROUNDS : round - 1));
  const controls: { direction: Direction; label: string; symbol: string }[] = [
    { direction: 'ArrowLeft', label: 'Decrease frequency', symbol: '←' },
    { direction: 'ArrowRight', label: 'Increase frequency', symbol: '→' },
    { direction: 'ArrowUp', label: 'Increase amplitude', symbol: '↑' },
    { direction: 'ArrowDown', label: 'Decrease amplitude', symbol: '↓' },
  ];

  return (
    <ReferenceGameFrame title="Safe — Frequency" subtitle="Follow the moving white signal with the arrows. Hold a direction to tune; press Space to lock.">
      <section className={`${styles.panel} ${styles.frequencyPanel}`} aria-label="Safe Frequency game" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Space">
        <div className={styles.topline}>
          <div><p className={styles.eyebrow}>SAFE // SIGNAL CALIBRATION</p><h2 className={styles.heading}>Frequency Match</h2></div>
          <div className={styles.roundBadge} aria-label={`Round ${round} of ${TOTAL_ROUNDS}`}><span className={styles.roundLabel}>ROUND</span>{round} / {TOTAL_ROUNDS}</div>
        </div>

        <div className={styles.statusBox}>
          <span className={styles.statusDot} aria-hidden="true" />
          <div><p className={styles.statusTitle}>{phase === 'ready' ? 'STANDBY' : phase === 'won' ? 'UNLOCKED' : 'LIVE SIGNAL'}</p><p className={styles.statusText}>The white target drifts while you tune the orange signal. Reach {MATCH_TO_ADVANCE}% and lock it.</p></div>
        </div>

        <div className={styles.waveBox}>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.waveSvg} role="img" aria-label={`Moving white target wave and orange player wave. Current match ${match} percent.`}>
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
            <span className={styles.legendItem}><span className={styles.legendSwatch} /> Moving target</span>
            <span className={styles.legendItem}><span className={`${styles.legendSwatch} ${styles.legendOrange}`} /> Your signal</span>
          </div>
          <div className={styles.waveStats}>
            <div className={styles.statCell}><p className={styles.statLabel}>Frequency</p><p className={styles.statValue}>{player.frequency.toFixed(2)} cycles</p></div>
            <div className={styles.statCell}><p className={styles.statLabel}>Amplitude</p><p className={styles.statValue}>{player.amplitude.toFixed(2)}×</p></div>
            <div className={styles.statCell}><p className={styles.statLabel}>Match</p><p className={`${styles.statValue} ${styles.matchValue}`}>{match}%</p></div>
          </div>
        </div>

        <div className={styles.controlRow}>
          <div><p className={styles.controlCaption}>Hold-to-tune controls</p><p className={styles.controlHelp}>← / → frequency · ↑ / ↓ amplitude · Space lock</p></div>
          <div className={styles.arrowPad} aria-label="Hold an arrow to tune the signal">
            {controls.map(({ direction, label, symbol }) => (
              <button
                key={direction}
                className={styles.controlButton}
                type="button"
                onPointerDown={(event) => beginHold(direction, event)}
                onPointerUp={(event) => stopHold(direction, event)}
                onPointerCancel={(event) => stopHold(direction, event)}
                onPointerLeave={(event) => stopHold(direction, event)}
                onClick={(event) => { if (event.detail === 0) nudge(direction); }}
                disabled={phase !== 'tuning'}
                aria-label={`Hold to ${label.toLowerCase()}`}
                title={`Hold to ${label.toLowerCase()}`}
              >{symbol}</button>
            ))}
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
