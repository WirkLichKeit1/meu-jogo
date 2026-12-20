import { describe, expect, it } from 'vitest';
import { deathReset } from './bossFight';

describe('deathReset', () => {
    it('na luta, com alavanca: chefe reinicia, alavanca desativa e a porta fecha', () => {
        expect(deathReset('active', true)).toEqual({
            resetBoss: true,
            resetLever: true,
            door: 'closed',
        });
    });

    it('na luta, sem alavanca: chefe reinicia e a porta abre', () => {
        expect(deathReset('active', false)).toEqual({
            resetBoss: true,
            resetLever: false,
            door: 'open',
        });
    });

    it('antes da luta, nada muda (a alavanca ativada continua)', () => {
        expect(deathReset('waiting', true)).toEqual({
            resetBoss: false,
            resetLever: false,
            door: 'unchanged',
        });
    });

    it('com o chefe derrotado, nada muda', () => {
        expect(deathReset('defeated', true).door).toBe('unchanged');
        expect(deathReset('defeated', true).resetBoss).toBe(false);
    });
});
