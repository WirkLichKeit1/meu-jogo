import type { DamageOptions } from '../systems/combat/health';

/** Valores provisórios de combate (px, px/s, ms). */
export const PLAYER_HEALTH = {
  maxHp: 5,
  hit: { invulnMs: 800, stunMs: 220 } satisfies DamageOptions,
};
export const PLAYER_KNOCKBACK = { speedX: 160, speedY: -140 };
export const PLAYER_ATTACK_DAMAGE = 1;

export const ENEMY_WALKER = {
  hp: 3,
  speed: 40,
  contactDamage: 1,
  patrolMinX: 140,
  patrolMaxX: 250,
  stunMs: 200,
  knockbackX: 130,
  respawnMs: 2000,
};
