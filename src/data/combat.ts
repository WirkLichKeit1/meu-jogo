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
  contactDamage: 1,
  stunMs: 200,
  knockbackX: 130,
  respawnMs: 2000,
  speed: 40,
  patrolRadius: 55,
};

export const ENEMY_CHASER = {
  hp: 3,
  contactDamage: 1,
  stunMs: 200,
  knockbackX: 130,
  respawnMs: 2000,
  detectRange: 100,
  leash: 110,
  chaseSpeed: 75,
  returnSpeed: 45,
  alertMs: 350,
  verticalRange: 24,
  stopRange: 4,
};

export const ENEMY_FLYER = {
  hp: 2,
  contactDamage: 1,
  stunMs: 200,
  knockbackX: 130,
  respawnMs: 2000,
  rangeX: 60,
  rangeY: 14,
  periodXMs: 3500,
  periodYMs: 1800,
  followGain: 8,
};

export const BOSS = {
  hp: 8,
  /** Dano só durante a investida; encostar nele fora dela não machuca. */
  contactDamage: 1,
  stunMs: 0,
  knockbackX: 0,
  /** Chefe não reaparece sozinho. */
  respawnMs: null,
  /** Depois de cada investida ele fica cansado: é a hora de atacar. */
  recoverMs: 1400,
  phase2Threshold: 0.5,
  phase1: { idleMs: 700, telegraphMs: 800, chargeMs: 600, chargeSpeed: 130, charges: 1 },
  phase2: { idleMs: 500, telegraphMs: 550, chargeMs: 600, chargeSpeed: 170, charges: 1 },
};
