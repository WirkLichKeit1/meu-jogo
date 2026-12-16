import type Phaser from 'phaser';
import { EFFECTS } from '../data/effects';
import { burstTargets } from '../systems/effects/burst';
import {
  initialHitstop,
  isFrozen,
  startHitstop,
  tickHitstop,
  type Hitstop,
} from '../systems/effects/hitstop';

/** Pausa no acerto, tremor de tela e explosões de partículas (retângulos com tween). */
export class Effects {
  private readonly scene: Phaser.Scene;
  private hitstop: Hitstop = initialHitstop();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /** Verdadeiro durante a pausa do acerto: a cena deve pular a lógica do quadro. */
  get frozen(): boolean {
    return isFrozen(this.hitstop);
  }

  update(deltaMs: number): void {
    if (!this.frozen) return;
    this.hitstop = tickHitstop(this.hitstop, deltaMs);
    if (!this.frozen) this.scene.physics.world.resume();
  }

  enemyHit(x: number, y: number, color: number, killed: boolean): void {
    const burst = killed ? EFFECTS.burst.enemyKill : EFFECTS.burst.enemyHit;
    this.burst(x, y, color, burst.count, burst.distance);
    this.shake(EFFECTS.shake.enemyHit.ms, EFFECTS.shake.enemyHit.intensity);
    this.freeze(killed ? EFFECTS.hitstopMs.enemyKill : EFFECTS.hitstopMs.enemyHit);
  }

  playerHit(x: number, y: number, color: number): void {
    const burst = EFFECTS.burst.playerHit;
    this.burst(x, y, color, burst.count, burst.distance);
    this.shake(EFFECTS.shake.playerHit.ms, EFFECTS.shake.playerHit.intensity);
    this.freeze(EFFECTS.hitstopMs.playerHit);
  }

  private freeze(ms: number): void {
    if (!EFFECTS.enabled) return;
    const wasFrozen = this.frozen;
    this.hitstop = startHitstop(this.hitstop, ms);
    if (!wasFrozen) this.scene.physics.world.pause();
  }

  private shake(ms: number, intensity: number): void {
    if (EFFECTS.enabled) this.scene.cameras.main.shake(ms, intensity);
  }

  private burst(x: number, y: number, color: number, count: number, distance: number): void {
    if (!EFFECTS.enabled) return;
    burstTargets(count, distance).forEach((t, i) => {
      const size = 2 + (i % 3);
      const p = this.scene.add.rectangle(x, y, size, size, color);
      this.scene.tweens.add({
        targets: p,
        x: x + t.dx,
        // as partículas caem um pouco enquanto somem
        y: y + t.dy + 10,
        alpha: 0,
        scale: 0.3,
        duration: 260,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    });
  }
}
