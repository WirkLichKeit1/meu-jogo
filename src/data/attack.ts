import type { AttackConfig } from '../systems/player/attack';

/** Golpe provisório (px, ms). O estilo de combate definitivo ainda está em aberto. */
export const PLAYER_ATTACK: AttackConfig = {
    startupMs: 60,
    activeMs: 100,
    recoveryMs: 150,
    reachX: 26,
    height: 20,
};
