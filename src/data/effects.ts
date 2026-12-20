/** Efeitos de combate provisórios (ms). O interruptor está em `settings.effects`. */
export const EFFECTS = {
    hitstopMs: { enemyHit: 60, enemyKill: 110, playerHit: 90 },
    shake: {
        enemyHit: { ms: 80, intensity: 0.002 },
        playerHit: { ms: 160, intensity: 0.006 },
    },
    burst: {
        enemyHit: { count: 6, distance: 20 },
        enemyKill: { count: 12, distance: 36 },
        playerHit: { count: 8, distance: 28 },
    },
};
