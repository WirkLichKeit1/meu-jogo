export interface Health {
    hp: number;
    maxHp: number;
    /** Tempo restante sem poder levar dano. */
    invulnMs: number;
    /** Tempo restante sem controle (atordoamento). */
    stunMs: number;
}

export interface DamageOptions {
    invulnMs: number;
    stunMs: number;
}

export const createHealth = (maxHp: number): Health => ({
    hp: maxHp,
    maxHp,
    invulnMs: 0,
    stunMs: 0,
});

export const isDead = (h: Health): boolean => h.hp <= 0;

/** Aplica dano, a menos que esteja invulnerável ou morto. `applied` diz se o dano valeu. */
export function takeDamage(
    h: Health,
    amount: number,
    opts: DamageOptions,
): { health: Health; applied: boolean } {
    if (isDead(h) || h.invulnMs > 0) return { health: h, applied: false };
    return {
        health: {
            ...h,
            hp: Math.max(0, h.hp - amount),
            invulnMs: opts.invulnMs,
            stunMs: opts.stunMs,
        },
        applied: true,
    };
}

export const tickHealth = (h: Health, dtMs: number): Health => ({
    ...h,
    invulnMs: Math.max(0, h.invulnMs - dtMs),
    stunMs: Math.max(0, h.stunMs - dtMs),
});
