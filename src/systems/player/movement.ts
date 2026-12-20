import { approach } from '../../utils/math';

export interface MovementConfig {
    maxSpeed: number;
    acceleration: number;
    deceleration: number;
    jumpVelocity: number;
    /** Velocidade vertical do segundo pulo no ar. */
    doubleJumpVelocity: number;
    coyoteMs: number;
    jumpBufferMs: number;
    /** Multiplicador da velocidade vertical ao soltar o pulo (0 a 1). */
    jumpCutFactor: number;
    /** Fração do controle horizontal que existe no ar (0 a 1). */
    airControl: number;
    dashSpeed: number;
    dashMs: number;
    /** Tempo de recarga, contado a partir do início do dash. */
    dashCooldownMs: number;
    /** Quantos dashes no ar são permitidos antes de tocar o chão. */
    maxAirDashes: number;
}

export interface MovementState {
    coyoteMs: number;
    bufferMs: number;
    jumping: boolean;
    /** Verdadeiro depois do segundo pulo no ar, até tocar o chão. */
    doubleJumpUsed: boolean;
    facing: 1 | -1;
    dashMs: number;
    dashCooldownMs: number;
    dashDir: 1 | -1;
    airDashesUsed: number;
}

export interface MovementInput {
    moveX: number;
    jumpHeld: boolean;
    /** Verdadeiro só no quadro em que o botão foi apertado. */
    jumpPressed: boolean;
    /** Verdadeiro quando o pulo duplo já foi desbloqueado. */
    doubleJumpUnlocked: boolean;
    dashPressed: boolean;
}

export interface Motion {
    vx: number;
    vy: number;
    onGround: boolean;
}

export interface MovementResult {
    vx: number;
    vy: number;
    /** Verdadeiro durante o dash: a cena deve desligar a gravidade do corpo. */
    ignoreGravity: boolean;
    state: MovementState;
}

export const initialMovementState = (): MovementState => ({
    coyoteMs: 0,
    bufferMs: 0,
    jumping: false,
    doubleJumpUsed: false,
    facing: 1,
    dashMs: 0,
    dashCooldownMs: 0,
    dashDir: 1,
    airDashesUsed: 0,
});

/** Lógica pura de movimentação: não depende do Phaser. */
export function stepMovement(
    state: MovementState,
    input: MovementInput,
    motion: Motion,
    dtMs: number,
    cfg: MovementConfig,
): MovementResult {
    let {
        coyoteMs,
        bufferMs,
        jumping,
        doubleJumpUsed,
        facing,
        dashMs,
        dashCooldownMs,
        dashDir,
        airDashesUsed,
    } = state;
    let { vx, vy } = motion;

    const pack = (ignoreGravity: boolean): MovementResult => ({
        vx,
        vy,
        ignoreGravity,
        state: {
            coyoteMs,
            bufferMs,
            jumping,
            doubleJumpUsed,
            facing,
            dashMs,
            dashCooldownMs,
            dashDir,
            airDashesUsed,
        },
    });

    if (input.moveX !== 0) facing = input.moveX > 0 ? 1 : -1;
    dashCooldownMs = Math.max(0, dashCooldownMs - dtMs);
    if (motion.onGround) {
        airDashesUsed = 0;
        doubleJumpUsed = false;
    }

    if (dashMs > 0) {
        dashMs -= dtMs;
        if (dashMs > 0) {
            vx = dashDir * cfg.dashSpeed;
            vy = 0;
            return pack(true);
        }
        dashMs = 0;
        vx = dashDir * cfg.maxSpeed;
    } else if (
        input.dashPressed &&
        dashCooldownMs === 0 &&
        (motion.onGround || airDashesUsed < cfg.maxAirDashes)
    ) {
        dashMs = cfg.dashMs;
        dashCooldownMs = cfg.dashCooldownMs;
        dashDir = facing;
        if (!motion.onGround) airDashesUsed += 1;
        jumping = false;
        vx = dashDir * cfg.dashSpeed;
        vy = 0;
        return pack(true);
    }

    coyoteMs = motion.onGround ? cfg.coyoteMs : Math.max(0, coyoteMs - dtMs);
    bufferMs = input.jumpPressed ? cfg.jumpBufferMs : Math.max(0, bufferMs - dtMs);

    if (bufferMs > 0 && coyoteMs > 0) {
        vy = cfg.jumpVelocity;
        bufferMs = 0;
        coyoteMs = 0;
        jumping = true;
    } else if (
        input.jumpPressed &&
        !motion.onGround &&
        coyoteMs === 0 &&
        input.doubleJumpUnlocked &&
        !doubleJumpUsed
    ) {
        // Segundo pulo no ar: só uma vez por salto, e só depois do coyote time.
        vy = cfg.doubleJumpVelocity;
        bufferMs = 0;
        doubleJumpUsed = true;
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
    const rate =
        (input.moveX === 0 ? cfg.deceleration : cfg.acceleration) * control * (dtMs / 1000);
    vx = approach(vx, target, rate);

    return pack(false);
}
