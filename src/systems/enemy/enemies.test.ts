import { describe, expect, it } from 'vitest';
import { initialChaserState, stepChaser, type ChaserConfig, type ChaserState } from './chaser';
import { flyerTarget } from './flyer';

const cfg: ChaserConfig = {
    detectRange: 100,
    leash: 150,
    chaseSpeed: 80,
    returnSpeed: 40,
    alertMs: 300,
    verticalRange: 24,
    stopRange: 4,
};
const step = (
    s: ChaserState,
    selfX: number,
    playerX: number,
    dt = 16,
    target: { dy?: number; grounded?: boolean } = {},
) =>
    stepChaser(
        s,
        { x: selfX, y: 0 },
        { x: playerX, y: target.dy ?? 0, grounded: target.grounded ?? true },
        500,
        dt,
        cfg,
    );

describe('perseguidor', () => {
    it('fica parado sem jogador por perto', () => {
        const r = step(initialChaserState(), 500, 900);
        expect(r.state.mode).toBe('idle');
        expect(r.vx).toBe(0);
    });

    it('avisa ao ver o jogador, sem se mexer', () => {
        const r = step(initialChaserState(), 500, 560);
        expect(r.state.mode).toBe('alert');
        expect(r.vx).toBe(0);
    });

    it('começa a perseguir quando o aviso acaba', () => {
        const alert: ChaserState = { mode: 'alert', alertMs: 10 };
        expect(step(alert, 500, 560).state.mode).toBe('chase');
    });

    it('persegue em direção ao jogador, dos dois lados', () => {
        const chase: ChaserState = { mode: 'chase', alertMs: 0 };
        expect(step(chase, 500, 560).vx).toBe(80);
        expect(step(chase, 500, 440).vx).toBe(-80);
    });

    it('desiste e volta quando o jogador sai da área', () => {
        const chase: ChaserState = { mode: 'chase', alertMs: 0 };
        const r = step(chase, 560, 900);
        expect(r.state.mode).toBe('return');
        expect(r.vx).toBe(-40);
    });

    it('não persegue jogador fora da coleira, mesmo que esteja perto', () => {
        const chase: ChaserState = { mode: 'chase', alertMs: 0 };
        expect(step(chase, 640, 690).state.mode).toBe('return');
    });

    it('chega em casa e volta a ficar parado', () => {
        const ret: ChaserState = { mode: 'return', alertMs: 0 };
        expect(step(ret, 502, 900).state.mode).toBe('idle');
    });
});

describe('perseguidor e alturas', () => {
    const chase: ChaserState = { mode: 'chase', alertMs: 0 };

    it('não enxerga o jogador parado numa plataforma acima', () => {
        expect(step(initialChaserState(), 500, 540, 16, { dy: -48 }).state.mode).toBe('idle');
        const r = step(chase, 560, 600, 16, { dy: -48 });
        expect(r.state.mode).toBe('return');
        expect(r.vx).toBe(-40);
        // já em casa, ele apenas fica parado
        expect(step(chase, 500, 540, 16, { dy: -48 }).state.mode).toBe('idle');
    });

    it('continua perseguindo se o jogador está no ar, mesmo acima', () => {
        const r = step(chase, 500, 540, 16, { dy: -60, grounded: false });
        expect(r.state.mode).toBe('chase');
        expect(r.vx).toBe(80);
    });

    it('para quando chega embaixo do jogador, sem vibrar', () => {
        expect(step(chase, 500, 502).vx).toBe(0);
        expect(step(chase, 500, 498).vx).toBe(0);
    });
});

describe('voador', () => {
    const cfgF = { rangeX: 60, rangeY: 14, periodXMs: 4000, periodYMs: 2000 };
    const start = { x: 100, y: 50 };

    it('começa no ponto inicial', () => {
        expect(flyerTarget(0, start, cfgF)).toEqual({ x: 100, y: 50 });
    });
    it('chega ao extremo no quarto do período', () => {
        const p = flyerTarget(1000, start, cfgF);
        expect(p.x).toBeCloseTo(160);
    });
    it('nunca sai da faixa de oscilação', () => {
        for (let t = 0; t < 8000; t += 137) {
            const p = flyerTarget(t, start, cfgF);
            expect(Math.abs(p.x - 100)).toBeLessThanOrEqual(60 + 1e-9);
            expect(Math.abs(p.y - 50)).toBeLessThanOrEqual(14 + 1e-9);
        }
    });
});
