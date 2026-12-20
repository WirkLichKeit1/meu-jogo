import type Phaser from 'phaser';
import { settings } from '../core/Settings';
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
    private readonly layer?: Phaser.GameObjects.Layer;
    private hitstop: Hitstop = initialHitstop();

    /**
     * `layer` é a camada do mundo: as partículas são criadas durante o jogo
     * e precisam estar nela para a câmera do HUD não as desenhar (pacote 19).
     * Sem a camada, a partícula é desenhada pelas duas câmeras — a do HUD a
     * mostraria parada no canto superior esquerdo.
     */
    constructor(scene: Phaser.Scene, layer?: Phaser.GameObjects.Layer) {
        this.scene = scene;
        this.layer = layer;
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

    /** Explosão de comemoração (checkpoint, habilidade), sem pausa nem tremor. */
    celebrate(x: number, y: number, color: number): void {
        this.burst(x, y, color, 10, 30);
    }

    private freeze(ms: number): void {
        if (!settings.effects) return;
        const wasFrozen = this.frozen;
        this.hitstop = startHitstop(this.hitstop, ms);
        if (!wasFrozen) this.scene.physics.world.pause();
    }

    private shake(ms: number, intensity: number): void {
        if (settings.effects) this.scene.cameras.main.shake(ms, intensity);
    }

    private burst(x: number, y: number, color: number, count: number, distance: number): void {
        if (!settings.effects) return;
        for (const t of burstTargets(count, distance)) {
            const p = this.scene.add.rectangle(x, y, 3, 3, color);
            this.layer?.add(p);
            this.scene.tweens.add({
                targets: p,
                x: x + t.dx,
                y: y + t.dy,
                alpha: 0,
                duration: 260,
                ease: 'Quad.easeOut',
                onComplete: () => p.destroy(),
            });
        }
    }
}
