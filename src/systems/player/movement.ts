import { approach } from '../../utils/math';

export interface MovementConfig {
  maxSpeed: number;
  acceleration: number;
  deceleration: number;
  jumpVelocity: number;
  coyoteMs: number;
  jumpBufferMs: number;
  /** Multiplicador da velocidade vertical ao soltar o pulo (0 a 1). */
  jumpCutFactor: number;
  /** Fração do controle horizontal que existe no ar (0 a 1). */
  airControl: number;
}

export interface MovementState {
  coyoteMs: number;
  bufferMs: number;
  jumping: boolean;
}

export interface MovementInput {
  moveX: number;
  jumpHeld: boolean;
  /** Verdadeiro só no quadro em que o pulo foi apertado. */
  jumpPressed: boolean;
}

export interface Motion {
  vx: number;
  vy: number;
  onGround: boolean;
}

export const initialMovementState = (): MovementState => ({
  coyoteMs: 0,
  bufferMs: 0,
  jumping: false,
});

/** Lógica pura de movimentação: não depende do Phaser. */
export function stepMovement(
  state: MovementState,
  input: MovementInput,
  motion: Motion,
  dtMs: number,
  cfg: MovementConfig,
): { vx: number; vy: number; state: MovementState } {
  let { coyoteMs, bufferMs, jumping } = state;
  let { vx, vy } = motion;

  coyoteMs = motion.onGround ? cfg.coyoteMs : Math.max(0, coyoteMs - dtMs);
  bufferMs = input.jumpPressed ? cfg.jumpBufferMs : Math.max(0, bufferMs - dtMs);

  if (bufferMs > 0 && coyoteMs > 0) {
    vy = cfg.jumpVelocity;
    bufferMs = 0;
    coyoteMs = 0;
    jumping = true;
  }

  if (jumping) {
    if (vy >= 0) {
      jumping = false;
    } else if (!input.jumpHeld) {
      vy *= cfg.jumpCutFactor;
      jumping = false;
    }
  }

  const control = motion.onGround ? 1 : cfg.airControl;
  const target = Math.sign(input.moveX) * cfg.maxSpeed;
  const rate = (input.moveX === 0 ? cfg.deceleration : cfg.acceleration) * control * (dtMs / 1000);
  vx = approach(vx, target, rate);

  return { vx, vy, state: { coyoteMs, bufferMs, jumping } };
}
