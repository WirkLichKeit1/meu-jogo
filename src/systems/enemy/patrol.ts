/** Direção de patrulha: inverte ao chegar nos limites. */
export function patrolDirection(x: number, dir: 1 | -1, minX: number, maxX: number): 1 | -1 {
    if (x <= minX) return 1;
    if (x >= maxX) return -1;
    return dir;
}
