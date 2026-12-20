import type { MovementConfig } from '../systems/player/movement';

/** Valores iniciais de movimentação (px, px/s, px/s², ms). Ajustar jogando. */
export const PLAYER_MOVEMENT: MovementConfig = {
    maxSpeed: 110,
    acceleration: 900,
    deceleration: 1200,
    jumpVelocity: -330,
    doubleJumpVelocity: -330,
    coyoteMs: 90,
    jumpBufferMs: 110,
    jumpCutFactor: 0.45,
    airControl: 0.85,
    dashSpeed: 300,
    dashMs: 160,
    dashCooldownMs: 450,
    maxAirDashes: 1,
};
