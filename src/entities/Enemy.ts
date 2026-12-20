import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { settings } from '../core/Settings';
import { createHealth, isDead, takeDamage, tickHealth } from '../systems/combat/health';
import type { Point } from '../systems/world/level';
import { PLAYER_ATTACK_DAMAGE } from '../data/combat';

export interface EnemyStats {
    hp: number;
    width: number;
    height: number;
    color: number;
    stunMs: number;
    knockbackX: number;
    /** `null`: não reaparece sozinho (chefe). */
    respawnMs: number | null;
    contactDamage: number;
    gravity: boolean;
}

/**
 * Base dos inimigos: vida, dano, knockback, atordoamento e reaparecimento.
 *
 * A física continua no retângulo (`box`), que é a hitbox. A arte vetorial é
 * uma imagem separada (`visual`) que segue o corpo a cada quadro. Com
 * `settings.vectorArt` desligado, a imagem some e o retângulo volta a
 * aparecer — a volta de segurança do experimento do pacote 18.
 */
export abstract class Enemy {
    readonly box: Phaser.GameObjects.Rectangle;
    readonly color: number;
    alive = true;
    lastSwing = 0;
    protected health;
    protected readonly scene: Phaser.Scene;
    protected readonly stats: EnemyStats;
    /** Centro do corpo na posição inicial. */
    protected readonly start: Point;
    private readonly visual: Phaser.GameObjects.Image;
    private readonly initialTexture: string;
    private lastFlip = false;

    /** `base` é o centro da base do tile marcado no mapa. */
    constructor(scene: Phaser.Scene, base: Point, stats: EnemyStats, initialTexture: string) {
        this.scene = scene;
        this.stats = stats;
        this.color = stats.color;
        this.health = createHealth(stats.hp);
        this.start = { x: base.x, y: base.y - stats.height / 2 };
        this.box = scene.add.rectangle(
            this.start.x,
            this.start.y,
            stats.width,
            stats.height,
            stats.color,
        );
        scene.physics.add.existing(this.box);
        this.body.setCollideWorldBounds(true);
        this.body.setAllowGravity(stats.gravity);
        this.initialTexture = initialTexture;
        this.visual = scene.add
            .image(this.start.x, this.start.y, initialTexture)
            .setDisplaySize(stats.width, stats.height)
            .setDepth(10);
        // Não chamar `syncVisual()` aqui: ele chama `frameTexture()`, que é
        // sobrescrito nas subclasses e lê campos (`state`) que só existem
        // depois que o `super()` termina — na construção, `state` ainda é
        // `undefined` e o jogo quebra ao iniciar a fase. A sincronização
        // completa acontece no primeiro `update()`, com tudo já inicializado.
        this.visual.setVisible(settings.vectorArt);
        this.box.setVisible(!settings.vectorArt);
    }

    /** Dano ao encostar no jogador; subclasses podem zerar em certos momentos. */
    get contactDamage(): number {
        return this.stats.contactDamage;
    }

    protected get body(): Phaser.Physics.Arcade.Body {
        return this.box.body as Phaser.Physics.Arcade.Body;
    }

    /** Comportamento próprio; só roda se estiver vivo e sem atordoamento. */
    protected abstract think(deltaMs: number): void;

    /** Textura atual do visual; subclasses devolvem o quadro/modo certo. */
    protected frameTexture(): string {
        return this.initialTexture;
    }

    /** Fração de vida restante (0 a 1). */
    get hpFraction(): number {
        return this.health.hp / this.health.maxHp;
    }

    /**
     * Coloca o corpo e o visual na camada do mundo (pacote 19): sem isso, a
     * câmera do HUD desenharia o inimigo uma segunda vez, parado no canto
     * superior esquerdo. A física não muda — a camada só organiza o desenho.
     */
    addToLayer(layer: Phaser.GameObjects.Layer): void {
        layer.add(this.box);
        layer.add(this.visual);
    }

    update(deltaMs: number): void {
        this.health = tickHealth(this.health, deltaMs);
        if (!this.alive || this.health.stunMs > 0) {
            this.syncVisual();
            return;
        }
        this.think(deltaMs);
        this.syncVisual();
    }

    /** Alinha o visual ao corpo: posição, quadro, direção e visibilidade. */
    private syncVisual(): void {
        const vx = this.body.velocity.x;
        if (vx > 4) this.lastFlip = false;
        else if (vx < -4) this.lastFlip = true;
        this.visual.setPosition(this.box.x, this.box.y);
        this.visual.setFlipX(this.lastFlip);
        if (this.alive) this.visual.setTexture(this.frameTexture());
        this.visual.setVisible(this.alive && settings.vectorArt);
        this.box.setVisible(this.alive && !settings.vectorArt);
    }

    /** Devolve `killed` se o golpe derrotou o inimigo. */
    hurt(playerX: number): 'hit' | 'killed' {
        const r = takeDamage(this.health, PLAYER_ATTACK_DAMAGE, {
            invulnMs: 0,
            stunMs: this.stats.stunMs,
        });
        this.health = r.health;
        this.box.setFillStyle(COLORS.dash);
        this.visual.setTintFill();
        this.scene.time.delayedCall(90, () => {
            this.box.setFillStyle(this.stats.color);
            this.visual.clearTint();
        });
        this.body.setVelocityX((this.box.x >= playerX ? 1 : -1) * this.stats.knockbackX);
        if (!this.stats.gravity) this.body.setVelocityY(0);

        if (!isDead(this.health)) return 'hit';
        this.alive = false;
        this.box.setVisible(false);
        this.visual.setVisible(false);
        this.body.enable = false;
        if (this.stats.respawnMs !== null) {
            this.scene.time.delayedCall(this.stats.respawnMs, () => this.reset());
        }
        return 'killed';
    }

    /** Volta ao estado inicial: vida cheia, na posição de origem, vivo. */
    reset(): void {
        this.health = createHealth(this.stats.hp);
        this.body.enable = true;
        this.body.reset(this.start.x, this.start.y);
        this.box.setFillStyle(this.stats.color);
        this.visual.clearTint();
        this.alive = true;
        this.syncVisual();
    }
}
