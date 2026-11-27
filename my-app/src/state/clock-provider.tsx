import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { DEFAULT_CONTROL, STORAGE_KEY, isTimeControl, newGame, transition, type ClockAction, type Player, type TimeControl } from '@/lib/clock';

function useClockState() {
  const [control, setControl] = useState(DEFAULT_CONTROL);
  const [game, setGame] = useState(() => newGame(DEFAULT_CONTROL));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const gameRef = useRef(game);
  const savingRef = useRef(false);
  const dispatch = useCallback((action: ClockAction) => {
    const next = transition(gameRef.current, action);
    gameRef.current = next;
    setGame(next);
  }, []);
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!mounted) return;
        if (raw !== null) {
          const value: unknown = JSON.parse(raw);
          if (!isTimeControl(value)) throw new Error('Invalid saved settings');
          setControl(value);
          dispatch({ type: 'reset', control: value });
        }
      } catch {
        if (mounted) setStorageError('Saved settings could not be loaded. Using 5 minutes + 3 seconds. Save settings to try again.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void load();
    return () => { mounted = false; };
  }, [dispatch]);
  useEffect(() => {
    if (game.status !== 'running') return;
    const tick = () => dispatch({ type: 'tick', now: performance.now() });
    const timer = setInterval(tick, 50);
    const subscription = AppState.addEventListener('change', tick);
    return () => { clearInterval(timer); subscription.remove(); };
  }, [game.status, dispatch]);
  const saveControl = async (next: TimeControl) => {
    if (!isTimeControl(next)) throw new Error('Enter a valid time control.');
    if (gameRef.current.status !== 'ready') throw new Error('Reset the game before changing settings.');
    if (savingRef.current) throw new Error('Settings are already being saved.');
    savingRef.current = true;
    setSaving(true);
    try {
      // Only nonsensitive time preferences are stored. No game or personal data.
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setControl(next);
      dispatch({ type: 'reset', control: next });
      setStorageError(null);
    } catch {
      throw new Error('Could not save settings on this device. Your changes are still here; please try again.');
    } finally { savingRef.current = false; setSaving(false); }
  };
  return { control, game, loading, saving, storageError, saveControl,
    start: () => { if (!loading && !savingRef.current) dispatch({ type: 'start', now: performance.now() }); },
    pause: () => dispatch({ type: 'pause', now: performance.now() }),
    resume: () => dispatch({ type: 'resume', now: performance.now() }),
    reset: () => dispatch({ type: 'reset', control }),
    move: (player: Player) => dispatch({ type: 'move', player, increment: control.increment, now: performance.now() }),
  };
}
const ClockContext = createContext<ReturnType<typeof useClockState> | null>(null);
export function ClockProvider({ children }: { children: ReactNode }) {
  const state = useClockState();
  return <ClockContext value={state}>{children}</ClockContext>;
}
export function useClock() {
  const state = use(ClockContext);
  if (!state) throw new Error('ClockProvider is missing.');
  return state;
}
