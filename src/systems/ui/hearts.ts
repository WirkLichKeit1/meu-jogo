/** Um item por coração: cheio (true) ou vazio (false). */
export const heartStates = (hp: number, maxHp: number): boolean[] =>
    Array.from({ length: maxHp }, (_, i) => i < hp);
