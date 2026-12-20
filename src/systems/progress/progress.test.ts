import { describe, expect, it } from 'vitest';
import { touchedCheckpoint } from '../world/checkpoints';
import { initialAbilities, unlockAbility } from './abilities';

describe('habilidades', () => {
    it('começam bloqueadas', () => {
        expect(initialAbilities().dash).toBe(false);
        expect(initialAbilities().doubleJump).toBe(false);
    });
    it('desbloqueiam sem alterar o estado anterior', () => {
        const a = initialAbilities();
        expect(unlockAbility(a, 'dash').dash).toBe(true);
        expect(unlockAbility(a, 'doubleJump').doubleJump).toBe(true);
        expect(a.dash).toBe(false);
        expect(a.doubleJump).toBe(false);
    });
});

describe('touchedCheckpoint', () => {
    const flags = [
        { x: 100, y: 0, width: 20, height: 30 },
        { x: 300, y: 0, width: 20, height: 30 },
    ];
    it('acha o checkpoint tocado', () => {
        expect(touchedCheckpoint({ x: 295, y: 10, width: 14, height: 22 }, flags)).toBe(1);
    });
    it('devolve null quando não toca em nenhum', () => {
        expect(touchedCheckpoint({ x: 200, y: 10, width: 14, height: 22 }, flags)).toBeNull();
    });
    it('devolve o primeiro se tocar em mais de um', () => {
        const wide = { x: 90, y: 0, width: 300, height: 30 };
        expect(touchedCheckpoint(wide, flags)).toBe(0);
    });
});
