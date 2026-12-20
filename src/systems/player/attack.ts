import type { Rect } from '../../utils/geometry';

export interface AttackConfig {
    startupMs: number;
    activeMs: number;
    recoveryMs: number;
    /** Alcance horizontal da área de acerto, a partir da borda do jogador. */
    reachX: number;
    height: number;
}

export type AttackPhase = 'idle' | 'startup' | 'active' | 'recovery';

export interface AttackState {
    phase: AttackPhase;
    /** Tempo restante na fase atual. */
    timeMs: number;
    /** Aumenta a cada golpe; permite acertar cada alvo uma vez por golpe. */
    swingId: number;
}

export const initialAttackState = (): AttackState => ({ phase: 'idle', timeMs: 0, swingId: 0 });

function advance(state: AttackState, cfg: AttackConfig): AttackState {
    switch (state.phase) {
        case 'startup':
            return { ...state, phase: 'active', timeMs: state.timeMs + cfg.activeMs };
        case 'active':
            return { ...state, phase: 'recovery', timeMs: state.timeMs + cfg.recoveryMs };
        default:
            return { ...state, phase: 'idle', timeMs: 0 };
    }
}

/** Lógica pura do golpe: preparação, ativo e recuperação. Não depende do Phaser. */
export function stepAttack(
    state: AttackState,
    pressed: boolean,
    dtMs: number,
    cfg: AttackConfig,
): AttackState {
    if (state.phase === 'idle') {
        if (!pressed) return state;
        return advanceWhileDone(
            { phase: 'startup', timeMs: cfg.startupMs, swingId: state.swingId + 1 },
            cfg,
        );
    }
    return advanceWhileDone({ ...state, timeMs: state.timeMs - dtMs }, cfg);
}

function advanceWhileDone(state: AttackState, cfg: AttackConfig): AttackState {
    let s = state;
    while (s.phase !== 'idle' && s.timeMs <= 0) s = advance(s, cfg);
    return s;
}

/** Área de acerto à frente do jogador. (centerX, centerY) é o centro do jogador. */
export function attackHitbox(
    centerX: number,
    centerY: number,
    facing: 1 | -1,
    playerWidth: number,
    cfg: AttackConfig,
): Rect {
    const edge = centerX + (facing * playerWidth) / 2;
    return {
        x: facing > 0 ? edge : edge - cfg.reachX,
        y: centerY - cfg.height / 2,
        width: cfg.reachX,
        height: cfg.height,
    };
}
