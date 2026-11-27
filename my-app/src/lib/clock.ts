export type Player = 'white' | 'black';
export type TimeControl = { initialTime: number; increment: number };
export type GameState = {
  whiteRemaining: number;
  blackRemaining: number;
  activePlayer: Player | null;
  status: 'ready' | 'running' | 'paused' | 'finished';
  lastTimestamp: number;
};
export const DEFAULT_CONTROL: TimeControl = { initialTime: 300, increment: 3 };
export const STORAGE_KEY = '@chess-clock/time-control/v1';

export function isTimeControl(value: unknown): value is TimeControl {
  if (!value || typeof value !== 'object') return false;
  const { initialTime, increment } = value as TimeControl;
  return Number.isInteger(initialTime) && initialTime >= 1 && initialTime <= 86400 &&
    Number.isInteger(increment) && increment >= 0 && increment <= 600;
}
export function newGame(control: TimeControl): GameState {
  return { whiteRemaining: control.initialTime, blackRemaining: control.initialTime,
    activePlayer: null, status: 'ready', lastTimestamp: 0 };
}
// Refresh callbacks do not measure time: a monotonic timestamp handles delayed
// frames and app suspension without letting the countdown drift.
export function settle(game: GameState, now: number): GameState {
  if (game.status !== 'running' || !game.activePlayer) return game;
  const key = game.activePlayer === 'white' ? 'whiteRemaining' : 'blackRemaining';
  const remaining = Math.max(0, game[key] - Math.max(0, now - game.lastTimestamp) / 1000);
  return { ...game, [key]: remaining, lastTimestamp: now,
    status: remaining === 0 ? 'finished' : 'running' };
}
export type ClockAction =
  | { type: 'tick' | 'start' | 'pause' | 'resume'; now: number }
  | { type: 'move'; now: number; player: Player; increment: number }
  | { type: 'reset'; control: TimeControl };

export function transition(game: GameState, action: ClockAction): GameState {
  if (action.type === 'reset') return newGame(action.control);
  if (action.type === 'start') return game.status === 'ready'
    ? { ...game, status: 'running', activePlayer: 'white', lastTimestamp: action.now } : game;
  if (action.type === 'resume') return game.status === 'paused'
    ? { ...game, status: 'running', lastTimestamp: action.now } : game;
  if (action.type === 'move' && (game.status !== 'running' || game.activePlayer !== action.player)) return game;
  const current = settle(game, action.now);
  if (current.status !== 'running') return current;
  if (action.type === 'pause') return { ...current, status: 'paused' };
  if (action.type === 'move') {
    const key = action.player === 'white' ? 'whiteRemaining' : 'blackRemaining';
    return { ...current, [key]: current[key] + action.increment,
      activePlayer: action.player === 'white' ? 'black' : 'white' };
  }
  return current;
}
export function formatTime(seconds: number): string {
  const total = Math.ceil(Math.max(0, seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const remainder = String(total % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${remainder}` : `${minutes}:${remainder}`;
}
export function parseControl(minutes: string, seconds: string, increment: string): TimeControl | null {
  if (![minutes, seconds, increment].every(value => /^\d+$/.test(value))) return null;
  const control = { initialTime: Number(minutes) * 60 + Number(seconds), increment: Number(increment) };
  return Number(seconds) < 60 && isTimeControl(control) ? control : null;
}
