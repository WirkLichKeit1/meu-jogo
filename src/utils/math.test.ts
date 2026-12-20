import { describe, expect, it } from 'vitest';
import { approach, clamp } from './math';

describe('clamp', () => {
    it('mantém valores dentro do intervalo', () => {
        expect(clamp(5, 0, 10)).toBe(5);
    });
    it('limita abaixo e acima', () => {
        expect(clamp(-3, 0, 10)).toBe(0);
        expect(clamp(42, 0, 10)).toBe(10);
    });
});

describe('approach', () => {
    it('sobe em direção ao alvo sem ultrapassar', () => {
        expect(approach(0, 10, 3)).toBe(3);
        expect(approach(9, 10, 3)).toBe(10);
    });
    it('desce em direção ao alvo sem ultrapassar', () => {
        expect(approach(10, 0, 4)).toBe(6);
        expect(approach(1, 0, 4)).toBe(0);
    });
    it('não muda quando já está no alvo', () => {
        expect(approach(7, 7, 2)).toBe(7);
    });
});
