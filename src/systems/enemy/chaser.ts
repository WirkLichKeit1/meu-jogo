export type ChaserMode = 'idle' | 'alert' | 'chase' | 'return';

export interface ChaserConfig {
    detectRange: number;
    /** Distância máxima da posição inicial em que ele persegue. */
    leash: number;
    chaseSpeed: number;
    returnSpeed: number;
    /** Pausa de aviso antes de começar a perseguir. */
    alertMs: number;
    /** Diferença de altura máxima para enxergar um jogador que está no chão. */
    verticalRange: number;
    /** Abaixo dessa distância horizontal ele para, em vez de ficar vibrando. */
    stopRange: number;
}

export interface ChaserState {
    mode: ChaserMode;
    alertMs: number;
}

export interface ChaserTarget {
    x: number;
    y: number;
    /** Jogador no chão ou numa plataforma (não no ar). */
    grounded: boolean;
}

export const initialChaserState = (): ChaserState => ({ mode: 'idle', alertMs: 0 });

/**
 * Lógica pura do perseguidor. Ele não sobe plataformas: se o jogador está parado em outro
 * nível, ele não o enxerga. No ar (por exemplo, pulando sobre ele) a altura é ignorada.
 */
export function stepChaser(
    state: ChaserState,
    self: { x: number; y: number },
    target: ChaserTarget,
    startX: number,
    dtMs: number,
    cfg: ChaserConfig,
): { state: ChaserState; vx: number } {
    const sees =
        Math.abs(target.x - self.x) <= cfg.detectRange &&
        Math.abs(target.x - startX) <= cfg.leash &&
        (!target.grounded || Math.abs(target.y - self.y) <= cfg.verticalRange);
    const home = (): { state: ChaserState; vx: number } =>
        Math.abs(self.x - startX) <= 4
            ? { state: initialChaserState(), vx: 0 }
            : {
                  state: { mode: 'return', alertMs: 0 },
                  vx: Math.sign(startX - self.x) * cfg.returnSpeed,
              };

    switch (state.mode) {
        case 'idle':
            return sees
                ? { state: { mode: 'alert', alertMs: cfg.alertMs }, vx: 0 }
                : { state, vx: 0 };
        case 'alert': {
            if (!sees) return home();
            const left = state.alertMs - dtMs;
            return left > 0
                ? { state: { mode: 'alert', alertMs: left }, vx: 0 }
                : { state: { mode: 'chase', alertMs: 0 }, vx: 0 };
        }
        case 'chase': {
            if (!sees) return home();
            const dx = target.x - self.x;
            return {
                state,
                vx: Math.abs(dx) <= cfg.stopRange ? 0 : Math.sign(dx) * cfg.chaseSpeed,
            };
        }
        case 'return':
            return sees ? { state: { mode: 'alert', alertMs: cfg.alertMs }, vx: 0 } : home();
    }
}
