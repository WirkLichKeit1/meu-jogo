/** Velocidade de empurrão do alvo, para longe da origem do golpe. */
export function knockbackVelocity(
    sourceX: number,
    targetX: number,
    speedX: number,
    speedY: number,
): { vx: number; vy: number } {
    const dir = targetX >= sourceX ? 1 : -1;
    return { vx: dir * speedX, vy: speedY };
}
