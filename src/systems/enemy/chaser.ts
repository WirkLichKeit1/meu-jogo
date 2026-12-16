export type ChaserMode = 'idle' | 'alert' | 'chase' | 'return';

export interface ChaserConfig {
  detectRange: number;
  /** Distância máxima da posição inicial em que ele persegue. */
  leash: number;
  chaseSpeed: number;
  returnSpeed: number;
  /** Pausa de aviso antes de começar a perseguir. */
  alertMs: number;
}

export interface ChaserState {
  mode: ChaserMode;
  alertMs: number;
}

export const initialChaserState = (): ChaserState => ({ mode: 'idle', alertMs: 0 });

/** Lógica pura do perseguidor. Devolve o novo estado e a velocidade horizontal. */
export function stepChaser(
  state: ChaserState,
  selfX: number,
  playerX: number,
  startX: number,
  dtMs: number,
  cfg: ChaserConfig,
): { state: ChaserState; vx: number } {
  const sees =
    Math.abs(playerX - selfX) <= cfg.detectRange && Math.abs(playerX - startX) <= cfg.leash;
  const home = (): { state: ChaserState; vx: number } =>
    Math.abs(selfX - startX) <= 4
      ? { state: initialChaserState(), vx: 0 }
      : { state: { mode: 'return', alertMs: 0 }, vx: Math.sign(startX - selfX) * cfg.returnSpeed };

  switch (state.mode) {
    case 'idle':
      return sees ? { state: { mode: 'alert', alertMs: cfg.alertMs }, vx: 0 } : { state, vx: 0 };
    case 'alert': {
      if (!sees) return home();
      const left = state.alertMs - dtMs;
      return left > 0
        ? { state: { mode: 'alert', alertMs: left }, vx: 0 }
        : { state: { mode: 'chase', alertMs: 0 }, vx: 0 };
    }
    case 'chase':
      if (!sees) return home();
      return { state, vx: Math.sign(playerX - selfX) * cfg.chaseSpeed };
    case 'return':
      return sees ? { state: { mode: 'alert', alertMs: cfg.alertMs }, vx: 0 } : home();
  }
}
