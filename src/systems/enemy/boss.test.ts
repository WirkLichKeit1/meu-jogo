import { describe, expect, it } from 'vitest';
import {
    bossPhase,
    initialBossState,
    isDangerous,
    stepBoss,
    type BossConfig,
    type BossState,
} from './boss';

const cfg: BossConfig = {
    recoverMs: 400,
    phase2Threshold: 0.5,
    phase1: { idleMs: 100, telegraphMs: 200, chargeMs: 300, chargeSpeed: 100, charges: 1 },
    phase2: { idleMs: 50, telegraphMs: 100, chargeMs: 300, chargeSpeed: 200, charges: 2 },
};

const run = (s: BossState, selfX: number, targetX: number, hp: number, dt: number) =>
    stepBoss(s, selfX, targetX, hp, dt, cfg);

describe('chefe', () => {
    it('começa esperando, parado', () => {
        const r = run(initialBossState(cfg), 500, 300, 1, 16);
        expect(r.state.mode).toBe('idle');
        expect(r.vx).toBe(0);
    });

    it('avisa virado para o jogador, dos dois lados', () => {
        const left = run(initialBossState(cfg), 500, 300, 1, 100);
        expect(left.state.mode).toBe('telegraph');
        expect(left.state.dir).toBe(-1);
        const right = run(initialBossState(cfg), 300, 500, 1, 100);
        expect(right.state.dir).toBe(1);
    });

    it('durante o aviso fica parado; depois investe na direção travada', () => {
        let r = run(initialBossState(cfg), 500, 300, 1, 100);
        r = run(r.state, 500, 700, 1, 100); // jogador mudou de lado, mas a direção já foi travada
        expect(r.state.mode).toBe('telegraph');
        expect(r.vx).toBe(0);
        r = run(r.state, 500, 700, 1, 100);
        expect(r.state.mode).toBe('charge');
        expect(r.vx).toBe(-100);
    });

    it('depois de investir descansa e volta a esperar', () => {
        let r = run({ mode: 'charge', timeMs: 10, dir: 1, chargesLeft: 0 }, 500, 700, 1, 16);
        expect(r.state.mode).toBe('recover');
        expect(r.vx).toBe(0);
        r = run({ ...r.state, timeMs: 5 }, 500, 700, 1, 16);
        expect(r.state.mode).toBe('idle');
    });

    it('fase 2 investe duas vezes seguidas e mais rápido', () => {
        expect(bossPhase(0.4, cfg)).toBe(2);
        expect(bossPhase(0.9, cfg)).toBe(1);
        let r = run({ mode: 'idle', timeMs: 1, dir: 1, chargesLeft: 0 }, 500, 700, 0.4, 16);
        expect(r.state.chargesLeft).toBe(2);
        r = run({ ...r.state, timeMs: 1 }, 500, 700, 0.4, 16); // telegraph -> charge
        expect(r.state.mode).toBe('charge');
        expect(r.vx).toBe(200);
        r = run({ ...r.state, timeMs: 1 }, 500, 700, 0.4, 16); // charge -> telegraph de novo
        expect(r.state.mode).toBe('telegraph');
        r = run({ ...r.state, timeMs: 1 }, 500, 700, 0.4, 16);
        expect(r.state.mode).toBe('charge');
        r = run({ ...r.state, timeMs: 1 }, 500, 700, 0.4, 16); // acabaram as investidas
        expect(r.state.mode).toBe('recover');
    });

    it('só é perigoso durante a investida', () => {
        const base = initialBossState(cfg);
        expect(isDangerous({ ...base, mode: 'idle' })).toBe(false);
        expect(isDangerous({ ...base, mode: 'telegraph' })).toBe(false);
        expect(isDangerous({ ...base, mode: 'charge' })).toBe(true);
        expect(isDangerous({ ...base, mode: 'recover' })).toBe(false);
    });
});
