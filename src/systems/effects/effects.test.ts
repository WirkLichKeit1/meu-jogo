import { describe, expect, it } from 'vitest';
import { burstTargets } from './burst';
import { initialHitstop, isFrozen, startHitstop, tickHitstop } from './hitstop';

describe('hitstop', () => {
    it('começa parado', () => {
        expect(isFrozen(initialHitstop())).toBe(false);
    });

    it('congela e descongela com o tempo', () => {
        let h = startHitstop(initialHitstop(), 60);
        expect(isFrozen(h)).toBe(true);
        h = tickHitstop(h, 40);
        expect(isFrozen(h)).toBe(true);
        h = tickHitstop(h, 40);
        expect(isFrozen(h)).toBe(false);
        expect(h.remainingMs).toBe(0);
    });

    it('uma pausa maior prolonga, uma menor não encurta', () => {
        const h = startHitstop(initialHitstop(), 100);
        expect(startHitstop(h, 50).remainingMs).toBe(100);
        expect(startHitstop(h, 150).remainingMs).toBe(150);
    });
});

describe('burstTargets', () => {
    it('gera a quantidade pedida', () => {
        expect(burstTargets(8, 20)).toHaveLength(8);
        expect(burstTargets(0, 20)).toEqual([]);
    });

    it('nenhuma partícula passa da distância máxima', () => {
        for (const t of burstTargets(12, 30)) {
            expect(Math.hypot(t.dx, t.dy)).toBeLessThanOrEqual(30 + 1e-9);
        }
    });

    it('a primeira vai para a direita, na distância máxima', () => {
        const [first] = burstTargets(4, 10);
        expect(first.dx).toBeCloseTo(10);
        expect(first.dy).toBeCloseTo(0);
    });

    it('as partículas ímpares ficam mais perto', () => {
        const t = burstTargets(4, 10);
        expect(Math.hypot(t[1].dx, t[1].dy)).toBeCloseTo(6);
    });
});
