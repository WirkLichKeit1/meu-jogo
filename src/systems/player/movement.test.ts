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
  coyoteMs: 100,
  jumpBufferMs: 100,
  jumpCutFactor: 0.5,
  airControl: 0.5,
};

const idle: MovementInput = { moveX: 0, jumpHeld: false, jumpPressed: false };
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
    const s: MovementState = { coyoteMs: 0, bufferMs: 0, jumping: true };
    const r = step(s, { jumpHeld: false }, { ...air, vy: -300 });
    expect(r.vy).toBe(-150);
    expect(r.state.jumping).toBe(false);
  });

  it('segurar o pulo mantém a subida', () => {
    const s: MovementState = { coyoteMs: 0, bufferMs: 0, jumping: true };
    const r = step(s, { jumpHeld: true }, { ...air, vy: -300 });
    expect(r.vy).toBe(-300);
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
