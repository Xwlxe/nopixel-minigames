'use client';

// توثيق: يدير دورة حياة جولة اللعبة: يمرر الإدخال للمحرك النقي ثم يعكس الحالة والنتيجة، ويصدر الإدخالات المقبولة للتزامن؛ المراجع تحفظ أحدث callbacks بلا إعادة إنشاء الدوال، وتحدد الوضع سياسة المؤقت وإعادة البدء.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { seededRandom } from '@/lib/lobby/seededRandom';
import type { GameEngine, GameMode, GamePhase, GameResult } from './types';

const AUTO_RESTART_MS = 3000;

interface UseGameHostArgs<State, Config, Input> {
  engine: GameEngine<State, Config, Input>;
  config: Config;
  durationMs: number;
  mode: GameMode;
  ready?: boolean;
  // Determinism seed. When provided, every engine.init call (lazy useState
  // init, restart, etc.) gets its own fresh seededRandom(seed) closure, so
  // React Strict-Mode double-invokes and the ready-effect's extra start()
  // call don't leak rng state between inits — every init produces identical
  // state, matching what useReplayedState sees on the spectator side.
  seed?: number;
  onTick?: () => void;
  onResult?: (result: GameResult) => void;
  // Fires for every accepted input. 1v1 streams these to the opponent so they
  // can replay the same engine in their spectator view.
  onInput?: (input: Input) => void;
  // 1v1 mode: no countdown expiry, no per-second tick. The match ends only on
  // engine-driven win/loss (a player completing or making a fatal mistake).
  noTimer?: boolean;
  // Optional: let the player begin the countdown with their first accepted move.
  startOnFirstInput?: boolean;
}

export interface GameHost<State, Input> {
  phase: GamePhase;
  state: State;
  result: GameResult | null;
  runId: number;
  clockStarted: boolean;
  submitInput: (input: Input) => void;
  restart: () => void;
}

// Owns one minigame's lifecycle: the phase machine, countdown, and mode-based restart policy.
export function useGameHost<State, Config, Input>({
  engine,
  config,
  durationMs,
  mode,
  ready = true,
  seed,
  onTick,
  onResult,
  onInput,
  noTimer = false,
  startOnFirstInput = false,
}: UseGameHostArgs<State, Config, Input>): GameHost<State, Input> {
  // Factory, not a stateful rng — so every engine.init call below gets a
  // fresh closure. Math.random is itself stateless from our perspective
  // (the global PRNG advances either way), so reusing it across calls is fine.
  const rngFactory = useMemo<() => () => number>(
    () => (seed !== undefined ? () => seededRandom(seed) : () => Math.random),
    [seed],
  );

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [state, setState] = useState<State>(() => engine.init(config, rngFactory()));
  const [result, setResult] = useState<GameResult | null>(null);
  const [runId, setRunId] = useState(0);
  const startsClockImmediately = !startOnFirstInput || noTimer;
  const [clockStarted, setClockStarted] = useState(startsClockImmediately);

  const stateRef = useRef(state);
  const phaseRef = useRef(phase);
  const startTimeRef = useRef(0);
  const clockStartedRef = useRef(startsClockImmediately);
  const configRef = useRef(config);
  const rngFactoryRef = useRef(rngFactory);
  const onTickRef = useRef(onTick);
  const onResultRef = useRef(onResult);
  const onInputRef = useRef(onInput);

  // Mirror latest props into refs so the callbacks below stay referentially stable.
  useEffect(() => {
    phaseRef.current = phase;
    configRef.current = config;
    rngFactoryRef.current = rngFactory;
    onTickRef.current = onTick;
    onResultRef.current = onResult;
    onInputRef.current = onInput;
  });

  const endGame = useCallback(
    (won: boolean) => {
      if (phaseRef.current !== 'playing') return;
      const gameResult: GameResult = {
        won,
        score: engine.getScore(stateRef.current, won ? 'won' : 'lost'),
        elapsedMs: Date.now() - startTimeRef.current,
      };
      setResult(gameResult);
      setPhase(won ? 'won' : 'lost');
      onResultRef.current?.(gameResult);
    },
    [engine],
  );

  const start = useCallback(() => {
    const initial = engine.init(configRef.current, rngFactoryRef.current());
    stateRef.current = initial;
    const startClockNow = !startOnFirstInput || noTimer;
    clockStartedRef.current = startClockNow;
    startTimeRef.current = Date.now();
    setState(initial);
    setResult(null);
    setClockStarted(startClockNow);
    setPhase('playing');
    setRunId((id) => id + 1);
  }, [engine, noTimer, startOnFirstInput]);

  const submitInput = useCallback(
      (input: Input) => {
        if (phaseRef.current !== 'playing') return;
        // بدء العداد عند أول حركة يمنع استهلاك وقت اللعب أثناء الاستعداد.
        if (startOnFirstInput && !noTimer && !clockStartedRef.current) {
          clockStartedRef.current = true;
          startTimeRef.current = Date.now();
          setClockStarted(true);
          setRunId((id) => id + 1);
        }
        onInputRef.current?.(input);
      const { state: next, outcome } = engine.applyInput(stateRef.current, input);
      stateRef.current = next;
      setState(next);
      if (outcome === 'won') endGame(true);
      else if (outcome === 'lost') endGame(false);
    },
    [engine, endGame, noTimer, startOnFirstInput],
  );

  // Start, and restart whenever the game becomes ready or its config changes.
  const configKey = JSON.stringify(config);
  useEffect(() => {
    if (ready) start();
  }, [ready, configKey, durationMs, start]);

  // Countdown: per-second tick and expiry, scoped to a single playing run.
  // Skipped in noTimer mode (1v1 is decided by engine outcomes, not the clock).
  useEffect(() => {
    if (phase !== 'playing' || (!clockStarted && !noTimer)) return;
    startTimeRef.current = Date.now();
    if (noTimer) return;
    const expiry = setTimeout(() => endGame(false), durationMs);
    const tick = setInterval(() => onTickRef.current?.(), 1000);
    return () => {
      clearTimeout(expiry);
      clearInterval(tick);
    };
  }, [runId, phase, durationMs, endGame, noTimer, clockStarted]);

  // After a result: practice and failed daily challenges loop; won challenges and competitive runs end terminally.
  useEffect(() => {
    if (phase !== 'won' && phase !== 'lost') return;
    const timer = setTimeout(() => {
      const retry = mode === 'practice' || (mode === 'daily-challenge' && phase === 'lost');
      if (retry) start();
      else setPhase('ended');
    }, AUTO_RESTART_MS);
    return () => clearTimeout(timer);
  }, [mode, phase, start]);

  return { phase, state, result, runId, clockStarted, submitInput, restart: start };
}
