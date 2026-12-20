export type BossFightState = 'waiting' | 'active' | 'defeated';

export interface DeathReset {
    resetBoss: boolean;
    resetLever: boolean;
    /** O que fazer com a porta da arena ao reiniciar. */
    door: 'closed' | 'open' | 'unchanged';
}

/**
 * O que volta ao estado inicial quando o jogador morre.
 * Só a luta em andamento é reiniciada: com alavanca, a porta fecha e a alavanca desativa
 * (é preciso golpeá-la de novo); sem alavanca, a porta abre. Fora da luta, ou com o chefe
 * já derrotado, nada disso muda.
 */
export function deathReset(fight: BossFightState, hasLever: boolean): DeathReset {
    if (fight !== 'active') return { resetBoss: false, resetLever: false, door: 'unchanged' };
    return { resetBoss: true, resetLever: hasLever, door: hasLever ? 'closed' : 'open' };
}
