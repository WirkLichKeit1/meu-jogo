import { describe, expect, it } from 'vitest';
import { animationFrame, playerAnimation, type AnimationInput } from './animation';

const base: AnimationInput = {
    onGround: true,
    vx: 0,
    vy: 0,
    dashMs: 0,
    attackPhase: 'idle',
    stunned: false,
};

describe('playerAnimation', () => {
    it('parado no chão é idle', () => {
        expect(playerAnimation(base)).toBe('idle');
    });
    it('andando no chão é run', () => {
        expect(playerAnimation({ ...base, vx: 80 })).toBe('run');
        expect(playerAnimation({ ...base, vx: -80 })).toBe('run');
    });
    it('quase parado no chão não é run', () => {
        expect(playerAnimation({ ...base, vx: 10 })).toBe('idle');
    });
    it('subindo no ar é jump', () => {
        expect(playerAnimation({ ...base, onGround: false, vy: -200 })).toBe('jump');
    });
    it('caindo no ar é fall', () => {
        expect(playerAnimation({ ...base, onGround: false, vy: 200 })).toBe('fall');
    });
    it('dash tem prioridade sobre o ar', () => {
        expect(playerAnimation({ ...base, onGround: false, vy: -100, dashMs: 100 })).toBe('dash');
    });
    it('ataque tem prioridade sobre corrida e ar', () => {
        expect(playerAnimation({ ...base, vx: 80, attackPhase: 'active' })).toBe('attack');
        expect(playerAnimation({ ...base, onGround: false, attackPhase: 'startup' })).toBe(
            'attack',
        );
    });
    it('dano tem prioridade sobre tudo', () => {
        expect(
            playerAnimation({ ...base, vx: 80, dashMs: 100, attackPhase: 'active', stunned: true }),
        ).toBe('hurt');
    });
});

describe('animationFrame', () => {
    it('animações de um quadro só sempre devolvem 0', () => {
        expect(animationFrame('jump', 9999)).toBe(0);
        expect(animationFrame('dash', 9999)).toBe(0);
    });
    it('idle alterna entre 2 quadros', () => {
        expect(animationFrame('idle', 0, 450)).toBe(0);
        expect(animationFrame('idle', 450, 450)).toBe(1);
        expect(animationFrame('idle', 900, 450)).toBe(0);
    });
    it('run percorre 4 quadros em ciclo', () => {
        expect(animationFrame('run', 0)).toBe(0);
        expect(animationFrame('run', 140)).toBe(1);
        expect(animationFrame('run', 280)).toBe(2);
        expect(animationFrame('run', 420)).toBe(3);
        expect(animationFrame('run', 560)).toBe(0);
    });
});
