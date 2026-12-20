/** Limita `value` ao intervalo [min, max]. */
export function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

/** Move `current` em direção a `target`, no máximo `maxDelta` por chamada. */
export function approach(current: number, target: number, maxDelta: number): number {
    if (current < target) return Math.min(current + maxDelta, target);
    return Math.max(current - maxDelta, target);
}
