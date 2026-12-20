/** Animações do protagonista (vetorial, pacote 18). Lógica pura, sem Phaser. */
export type PlayerAnimation = 'idle' | 'run' | 'jump' | 'fall' | 'dash' | 'attack' | 'hurt';

export interface AnimationInput {
    onGround: boolean;
    /** Velocidade horizontal (px/s); o sinal dá a direção, o módulo, se corre. */
    vx: number;
    /** Velocidade vertical (px/s); negativa subindo, positiva caindo. */
    vy: number;
    dashMs: number;
    attackPhase: 'idle' | 'startup' | 'active' | 'recovery';
    stunned: boolean;
}

/** Ordem de prioridade: dano, dash, ataque, ar, corrida, parado. */
export function playerAnimation(input: AnimationInput): PlayerAnimation {
    if (input.stunned) return 'hurt';
    if (input.dashMs > 0) return 'dash';
    if (input.attackPhase !== 'idle') return 'attack';
    if (!input.onGround) return input.vy < 0 ? 'jump' : 'fall';
    if (Math.abs(input.vx) > 12) return 'run';
    return 'idle';
}

/** Quantos quadros cada animação tem. */
export const ANIMATION_FRAMES: Record<PlayerAnimation, number> = {
    idle: 2,
    run: 4,
    jump: 1,
    fall: 1,
    dash: 1,
    attack: 1,
    hurt: 1,
};

/**
 * Quadro atual de uma animação em ciclo. `timeMs` é o tempo do jogo, em ms;
 * cada quadro dura `frameMs` (padrão 140 ms para corrida, 450 ms para parado).
 */
export function animationFrame(animation: PlayerAnimation, timeMs: number, frameMs = 140): number {
    const frames = ANIMATION_FRAMES[animation];
    if (frames <= 1) return 0;
    return Math.floor(timeMs / frameMs) % frames;
}
