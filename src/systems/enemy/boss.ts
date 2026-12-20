export type BossMode = 'idle' | 'telegraph' | 'charge' | 'recover';

export interface BossPhaseConfig {
    idleMs: number;
    telegraphMs: number;
    chargeMs: number;
    chargeSpeed: number;
    /** Investidas seguidas antes de descansar. */
    charges: number;
}

export interface BossConfig {
    recoverMs: number;
    /** Fração de vida a partir da qual entra na fase 2. */
    phase2Threshold: number;
    phase1: BossPhaseConfig;
    phase2: BossPhaseConfig;
}

export interface BossState {
    mode: BossMode;
    timeMs: number;
    dir: 1 | -1;
    chargesLeft: number;
}

export const initialBossState = (cfg: BossConfig): BossState => ({
    mode: 'idle',
    timeMs: cfg.phase1.idleMs,
    dir: -1,
    chargesLeft: 0,
});

/** Só a investida machuca o jogador. */
export const isDangerous = (state: BossState): boolean => state.mode === 'charge';

export const bossPhase = (hpFraction: number, cfg: BossConfig): 1 | 2 =>
    hpFraction <= cfg.phase2Threshold ? 2 : 1;

/**
 * Lógica pura do chefe: espera, avisa (telegraph), investe na direção do jogador e descansa.
 * Na fase 2 é mais rápido e investe mais vezes seguidas.
 */
export function stepBoss(
    state: BossState,
    selfX: number,
    targetX: number,
    hpFraction: number,
    dtMs: number,
    cfg: BossConfig,
): { state: BossState; vx: number } {
    const p = bossPhase(hpFraction, cfg) === 1 ? cfg.phase1 : cfg.phase2;
    const vxFor = (s: BossState): number => (s.mode === 'charge' ? s.dir * p.chargeSpeed : 0);
    const faceTarget = (): 1 | -1 => (targetX === selfX ? state.dir : targetX > selfX ? 1 : -1);

    const timeMs = state.timeMs - dtMs;
    if (timeMs > 0) {
        const s = { ...state, timeMs };
        return { state: s, vx: vxFor(s) };
    }

    let next: BossState;
    switch (state.mode) {
        case 'idle':
            next = {
                mode: 'telegraph',
                timeMs: p.telegraphMs,
                dir: faceTarget(),
                chargesLeft: p.charges,
            };
            break;
        case 'telegraph':
            next = {
                mode: 'charge',
                timeMs: p.chargeMs,
                dir: state.dir,
                chargesLeft: state.chargesLeft - 1,
            };
            break;
        case 'charge':
            next =
                state.chargesLeft > 0
                    ? { ...state, mode: 'telegraph', timeMs: p.telegraphMs, dir: faceTarget() }
                    : { ...state, mode: 'recover', timeMs: cfg.recoverMs };
            break;
        case 'recover':
            next = { ...state, mode: 'idle', timeMs: p.idleMs };
            break;
    }
    return { state: next, vx: vxFor(next) };
}
