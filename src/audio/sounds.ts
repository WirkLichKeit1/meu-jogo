export type SoundName =
    | 'click'
    | 'jump'
    | 'dash'
    | 'attack'
    | 'hit'
    | 'enemyKill'
    | 'playerHit'
    | 'death'
    | 'checkpoint'
    | 'pickup'
    | 'lever'
    | 'doorOpen'
    | 'doorClose'
    | 'bossAlert'
    | 'bossCharge'
    | 'victory';

export interface SoundDef {
    /** `noise`: ruído branco passando por um filtro passa-baixa. */
    type: OscillatorType | 'noise';
    /** Frequência inicial (no ruído, o corte do filtro). */
    from: number;
    /** Frequência final: a varredura é exponencial entre `from` e `to`. */
    to: number;
    durationMs: number;
    /** Volume (0 a 1), antes do volume geral do jogador. */
    volume: number;
    /** Notas em sequência, no lugar da varredura (`durationMs` = notas x `noteMs`). */
    notes?: number[];
    noteMs?: number;
}

/** Sons provisórios, sintetizados: nenhum arquivo de áudio. Ajustar de ouvido. */
export const SOUNDS: Record<SoundName, SoundDef> = {
    click: { type: 'square', from: 700, to: 500, durationMs: 45, volume: 0.15 },
    jump: { type: 'square', from: 240, to: 520, durationMs: 120, volume: 0.2 },
    dash: { type: 'noise', from: 2400, to: 300, durationMs: 160, volume: 0.35 },
    attack: { type: 'noise', from: 3200, to: 500, durationMs: 100, volume: 0.3 },
    hit: { type: 'square', from: 200, to: 90, durationMs: 90, volume: 0.3 },
    enemyKill: { type: 'sawtooth', from: 320, to: 60, durationMs: 220, volume: 0.3 },
    playerHit: { type: 'sawtooth', from: 220, to: 50, durationMs: 260, volume: 0.35 },
    death: { type: 'triangle', from: 320, to: 40, durationMs: 800, volume: 0.35 },
    checkpoint: {
        type: 'triangle',
        from: 523,
        to: 784,
        durationMs: 240,
        volume: 0.25,
        notes: [523, 784],
        noteMs: 120,
    },
    pickup: {
        type: 'triangle',
        from: 523,
        to: 1047,
        durationMs: 360,
        volume: 0.25,
        notes: [523, 659, 784, 1047],
        noteMs: 90,
    },
    lever: { type: 'square', from: 150, to: 260, durationMs: 80, volume: 0.25 },
    doorOpen: { type: 'noise', from: 500, to: 120, durationMs: 420, volume: 0.3 },
    doorClose: { type: 'noise', from: 350, to: 80, durationMs: 260, volume: 0.4 },
    // Os sons do chefe se repetem a cada ciclo da luta, então são curtos, graves e suaves
    // (onda triangular/senoidal), sem ruído nem onda quadrada. O aviso principal é o amarelo.
    bossAlert: { type: 'triangle', from: 240, to: 200, durationMs: 170, volume: 0.12 },
    bossCharge: { type: 'sine', from: 150, to: 60, durationMs: 280, volume: 0.22 },
    victory: {
        type: 'triangle',
        from: 392,
        to: 1047,
        durationMs: 550,
        volume: 0.3,
        notes: [392, 523, 659, 784, 1047],
        noteMs: 110,
    },
};
