import { describe, expect, it } from 'vitest';
import {
    initialMovementState,
    stepMovement,
    type Motion,
    type MovementConfig,
    type MovementInput,
    type MovementState,
} from './movement';

const cfg: MovementConfig = {
    maxSpeed: 100,
    acceleration: 1000,
    deceleration: 1000,
    jumpVelocity: -300,
    doubleJumpVelocity: -300,
    coyoteMs: 100,
    jumpBufferMs: 100,
    jumpCutFactor: 0.5,
    airControl: 0.5,
    dashSpeed: 300,
    dashMs: 100,
    dashCooldownMs: 300,
    maxAirDashes: 1,
};

const idle: MovementInput = {
    moveX: 0,
    jumpHeld: false,
    jumpPressed: false,
    doubleJumpUnlocked: false,
    dashPressed: false,
};
const ground: Motion = { vx: 0, vy: 0, onGround: true };
const air: Motion = { vx: 0, vy: 0, onGround: false };

const step = (state: MovementState, input: Partial<MovementInput>, motion: Motion, dt = 16) =>
    stepMovement(state, { ...idle, ...input }, motion, dt, cfg);

describe('pulo', () => {
    it('pula no chão', () => {
        const r = step(initialMovementState(), { jumpPressed: true, jumpHeld: true }, ground);
        expect(r.vy).toBe(-300);
    });

    it('não pula no ar sem coyote time', () => {
        const r = step(
            initialMovementState(),
            { jumpPressed: true, jumpHeld: true },
            {
                ...air,
                vy: 100,
            },
        );
        expect(r.vy).toBe(100);
    });

    it('coyote time: pula logo depois de sair da plataforma', () => {
        const s = step(initialMovementState(), {}, ground).state;
        const r = step(s, { jumpPressed: true, jumpHeld: true }, air);
        expect(r.vy).toBe(-300);
    });

    it('coyote time expira', () => {
        const s = step(initialMovementState(), {}, ground).state;
        const late = step(s, {}, air, 150).state;
        const r = step(late, { jumpPressed: true, jumpHeld: true }, { ...air, vy: 50 });
        expect(r.vy).toBe(50);
    });

    it('jump buffering: pulo apertado um pouco antes de pousar', () => {
        const s = step(
            initialMovementState(),
            { jumpPressed: true, jumpHeld: true },
            {
                ...air,
                vy: 100,
            },
        ).state;
        const r = step(s, { jumpHeld: true }, ground);
        expect(r.vy).toBe(-300);
    });

    it('jump buffering expira', () => {
        const s = step(initialMovementState(), { jumpPressed: true }, air).state;
        const stale = step(s, {}, air, 150).state;
        const r = step(stale, {}, ground);
        expect(r.vy).toBe(0);
    });

    it('altura variável: soltar o pulo corta a subida', () => {
        const s: MovementState = { ...initialMovementState(), jumping: true };
        const r = step(s, { jumpHeld: false }, { ...air, vy: -300 });
        expect(r.vy).toBe(-150);
        expect(r.state.jumping).toBe(false);
    });

    it('segurar o pulo mantém a subida', () => {
        const s: MovementState = { ...initialMovementState(), jumping: true };
        const r = step(s, { jumpHeld: true }, { ...air, vy: -300 });
        expect(r.vy).toBe(-300);
    });
});

describe('pulo duplo', () => {
    const unlocked = { doubleJumpUnlocked: true };
    // Primeiro pulo no chão, depois o segundo no ar.
    const jumped = () =>
        step(initialMovementState(), { jumpPressed: true, jumpHeld: true }, ground).state;

    it('pula uma segunda vez no ar quando desbloqueado', () => {
        const r = step(jumped(), { ...unlocked, jumpPressed: true, jumpHeld: true }, air);
        expect(r.vy).toBe(-300);
        expect(r.state.doubleJumpUsed).toBe(true);
    });

    it('não pula uma segunda vez sem o desbloqueio', () => {
        const r = step(jumped(), { jumpPressed: true, jumpHeld: true }, { ...air, vy: 100 });
        expect(r.vy).toBe(100);
    });

    it('só permite um pulo duplo por salto', () => {
        const s = step(jumped(), { ...unlocked, jumpPressed: true, jumpHeld: true }, air).state;
        const r = step(s, { ...unlocked, jumpPressed: true, jumpHeld: true }, { ...air, vy: -100 });
        expect(r.vy).toBe(-100);
        expect(r.state.doubleJumpUsed).toBe(true);
    });

    it('pousar devolve o pulo duplo', () => {
        const s = step(jumped(), { ...unlocked, jumpPressed: true, jumpHeld: true }, air).state;
        expect(step(s, {}, ground).state.doubleJumpUsed).toBe(false);
    });

    it('o pulo normal no chão não gasta o pulo duplo', () => {
        const r = step(
            initialMovementState(),
            { ...unlocked, jumpPressed: true, jumpHeld: true },
            ground,
        );
        expect(r.vy).toBe(-300);
        expect(r.state.doubleJumpUsed).toBe(false);
    });

    it('o coyote time não gasta o pulo duplo', () => {
        const s = step(initialMovementState(), {}, ground).state;
        const r = step(s, { ...unlocked, jumpPressed: true, jumpHeld: true }, air);
        expect(r.vy).toBe(-300);
        expect(r.state.doubleJumpUsed).toBe(false);
    });
});

describe('horizontal', () => {
    it('acelera até a velocidade máxima sem passar', () => {
        expect(step(initialMovementState(), { moveX: 1 }, ground).vx).toBeCloseTo(16);
        expect(step(initialMovementState(), { moveX: 1 }, { ...ground, vx: 99 }).vx).toBe(100);
    });

    it('desacelera até parar sem inverter', () => {
        expect(step(initialMovementState(), {}, { ...ground, vx: 10 }).vx).toBe(0);
    });

    it('tem menos controle no ar', () => {
        const g = step(initialMovementState(), { moveX: 1 }, ground).vx;
        const a = step(initialMovementState(), { moveX: 1 }, air).vx;
        expect(a).toBeCloseTo(g / 2);
    });
});

describe('dash', () => {
    const dash = { dashPressed: true };
    const fresh = initialMovementState;

    it('começa um dash na direção em que o jogador olha', () => {
        const r = step(fresh(), dash, ground);
        expect(r.vx).toBe(300);
        expect(r.ignoreGravity).toBe(true);
        expect(r.state.dashMs).toBe(100);
    });

    it('dá o dash para a esquerda quando está olhando para a esquerda', () => {
        expect(step(fresh(), { ...dash, moveX: -1 }, ground).vx).toBe(-300);
    });

    it('mantém a velocidade e ignora a gravidade durante o dash', () => {
        const s = step(fresh(), dash, ground).state;
        const r = step(s, {}, { ...air, vy: 200 });
        expect(r.vx).toBe(300);
        expect(r.vy).toBe(0);
        expect(r.ignoreGravity).toBe(true);
    });

    it('termina depois da duração e devolve a gravidade', () => {
        const s = { ...fresh(), dashMs: 10, dashDir: 1 as const };
        expect(step(s, {}, air).ignoreGravity).toBe(false);
    });

    it('respeita o tempo de recarga', () => {
        const s = { ...fresh(), dashCooldownMs: 100 };
        expect(step(s, dash, ground).ignoreGravity).toBe(false);
    });

    it('permite um dash no ar e bloqueia o segundo', () => {
        const first = step(fresh(), dash, air);
        expect(first.ignoreGravity).toBe(true);
        expect(first.state.airDashesUsed).toBe(1);
        const used = { ...fresh(), airDashesUsed: 1 };
        expect(step(used, dash, air).ignoreGravity).toBe(false);
    });

    it('pousar devolve o dash no ar', () => {
        const used = { ...fresh(), airDashesUsed: 1 };
        expect(step(used, {}, ground).state.airDashesUsed).toBe(0);
    });

    it('zera a velocidade vertical ao iniciar', () => {
        expect(step(fresh(), dash, { ...air, vy: -200 }).vy).toBe(0);
    });
});
