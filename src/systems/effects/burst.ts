export interface Offset {
    dx: number;
    dy: number;
}

/**
 * Destinos de partículas de uma explosão: ângulos igualmente espaçados; as de índice ímpar
 * vão a 60% da distância, para a explosão não parecer uma figura rígida.
 */
export function burstTargets(count: number, distance: number): Offset[] {
    const targets: Offset[] = [];
    for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const d = i % 2 === 0 ? distance : distance * 0.6;
        targets.push({ dx: Math.cos(angle) * d, dy: Math.sin(angle) * d });
    }
    return targets;
}
