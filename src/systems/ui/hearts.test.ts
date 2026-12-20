import { describe, expect, it } from 'vitest';
import { heartStates } from './hearts';

describe('heartStates', () => {
    it('vida cheia', () => {
        expect(heartStates(5, 5)).toEqual([true, true, true, true, true]);
    });
    it('vida parcial: os corações cheios vêm primeiro', () => {
        expect(heartStates(2, 5)).toEqual([true, true, false, false, false]);
    });
    it('sem vida', () => {
        expect(heartStates(0, 3)).toEqual([false, false, false]);
    });
    it('vida acima do máximo não cria corações a mais', () => {
        expect(heartStates(9, 4)).toHaveLength(4);
    });
});
