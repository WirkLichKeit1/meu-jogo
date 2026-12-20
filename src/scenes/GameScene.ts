import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { setupHudCamera, setupLogicalCamera } from '../core/Camera';
import { toggleFullscreen } from '../core/Display';
import { PLAYER_ATTACK } from '../data/attack';
import { playSound, unlockAudio } from '../audio/audio';
import { settings } from '../core/Settings';
import { PLAYER_DEATH, PLAYER_HEALTH, PLAYER_KNOCKBACK } from '../data/combat';
import level1Text from '../data/levels/level1.txt?raw';
import { PLAYER_MOVEMENT } from '../data/player';
import { Effects } from '../effects/Effects';
import { createArenaBackground, createBackground, createGround } from '../art/sceneryArt';
import { playerTextureKey } from '../art/playerArt';
import { Chaser } from '../entities/Chaser';
import type { Enemy } from '../entities/Enemy';
import { Boss } from '../entities/Boss';
import { Flyer } from '../entities/Flyer';
import { Walker } from '../entities/Walker';
import { createHealth, isDead, takeDamage, tickHealth } from '../systems/combat/health';
import { knockbackVelocity } from '../systems/combat/knockback';
import { attackHitbox, initialAttackState, stepAttack } from '../systems/player/attack';
import { animationFrame, playerAnimation } from '../systems/player/animation';
import { initialAbilities, unlockAbility } from '../systems/progress/abilities';
import { initialMovementState, stepMovement } from '../systems/player/movement';
import { heartStates } from '../systems/ui/hearts';
import { deathReset, type BossFightState } from '../systems/world/bossFight';
import { touchedCheckpoint } from '../systems/world/checkpoints';
import {
    mergeSolidRuns,
    parseLevel,
    type EnemySpawn,
    type LevelData,
    type Point,
} from '../systems/world/level';
import { boundsOf } from '../utils/bounds';
import { rectsOverlap, type Rect } from '../utils/geometry';

type ButtonKey = 'left' | 'right' | 'jump' | 'dash' | 'attack';
type Hold = { left: boolean; right: boolean; jump: boolean };
type Box = Phaser.GameObjects.Rectangle;
type Img = Phaser.GameObjects.Image;

/** Profundidade do HUD: acima de tudo no mundo (paredes, partículas, inimigos). */
const HUD_DEPTH = 1000;
const DOOR_HEIGHT = 80;
const PLAYER_SIZE = { width: 14, height: 22 };
const DUMMY_SIZE = { width: 16, height: 32 };
/** Altura abaixo do mapa a partir da qual o jogador conta como caído. */
const FALL_MARGIN = 32;

/** Cena de teste: fase em texto, câmera que segue o jogador, combate provisório. */
export class GameScene extends Phaser.Scene {
    private level!: LevelData;
    /**
     * Camadas do pacote 19 (resolução 2× com HUD em câmera própria): tudo do
     * mundo vai para `worldLayer` e tudo do HUD para `hudLayer`. A câmera
     * principal ignora o `hudLayer` e a câmera do HUD ignora o `worldLayer` —
     * sem isso, cada câmera desenharia o mundo e o HUD, e o mundo apareceria
     * duas vezes. Um `Layer` ignorado esconde tudo que for adicionado a ele
     * depois, inclusive objetos criados durante o jogo (partículas, porta).
     */
    private worldLayer!: Phaser.GameObjects.Layer;
    private hudLayer!: Phaser.GameObjects.Layer;
    private abilities = initialAbilities();
    private checkpoints: { rect: Rect; box: Img; base: Point }[] = [];
    private activeCheckpoint: number | null = null;
    private pickups: { kind: 'dash' | 'doubleJump'; box: Img; collected: boolean }[] = [];
    private dashButton: Array<Box | Phaser.GameObjects.Text> = [];
    private attackButton: Array<Box | Phaser.GameObjects.Text> = [];
    private messageText!: Phaser.GameObjects.Text;
    private fx!: Effects;
    private player!: Box;
    /** Visual vetorial do jogador; o retângulo continua sendo a física. */
    private playerVisual!: Img;
    /** Brilho âmbar da lanterna ao redor do jogador (só no modo vetorial). */
    private playerGlow!: Img;
    private dummy: Img | null = null;
    private dummyRect: Rect | null = null;
    private enemies: Enemy[] = [];
    private boss: Boss | null = null;
    private bossFight: BossFightState = 'waiting';
    private dying = false;
    private gateWall: {
        box: Box;
        door: Img;
        colliders: Phaser.Physics.Arcade.Collider[];
    } | null = null;
    private lever: {
        rect: Rect;
        handle: Box;
        hint: Phaser.GameObjects.Text;
        activated: boolean;
    } | null = null;
    private bossBar: Array<Box | Phaser.GameObjects.Text> = [];
    private bossBarFill!: Box;
    private hitboxView!: Box;
    private dummyText!: Phaser.GameObjects.Text;
    private hearts: Img[] = [];
    private fpsText!: Phaser.GameObjects.Text;
    private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
    private dashKeys: Phaser.Input.Keyboard.Key[] = [];
    private attackKeys: Phaser.Input.Keyboard.Key[] = [];
    private hold: Hold = { left: false, right: false, jump: false };
    private jumpQueued = false;
    private dashQueued = false;
    private attackQueued = false;
    private motion = initialMovementState();
    private attack = initialAttackState();
    private playerHealth = createHealth(PLAYER_HEALTH.maxHp);
    private dummyHits = 0;
    private dummyLastSwing = 0;
    private pauseKey?: Phaser.Input.Keyboard.Key;

    constructor() {
        super(SCENES.game);
    }

    /** Roda a cada início da cena: zera todo o estado, pois a mesma instância é reaproveitada. */
    init(): void {
        this.abilities = initialAbilities();
        this.checkpoints = [];
        this.activeCheckpoint = null;
        this.pickups = [];
        this.dashButton = [];
        this.attackButton = [];
        this.dummy = null;
        this.dummyRect = null;
        this.enemies = [];
        this.boss = null;
        this.bossFight = 'waiting';
        this.dying = false;
        this.gateWall = null;
        this.lever = null;
        this.bossBar = [];
        this.hearts = [];
        this.dashKeys = [];
        this.attackKeys = [];
        this.hold = { left: false, right: false, jump: false };
        this.jumpQueued = false;
        this.dashQueued = false;
        this.attackQueued = false;
        this.motion = initialMovementState();
        this.attack = initialAttackState();
        this.playerHealth = createHealth(PLAYER_HEALTH.maxHp);
        this.dummyHits = 0;
        this.dummyLastSwing = 0;
    }

    create(): void {
        setupLogicalCamera(this);
        const level = parseLevel(level1Text);
        this.level = level;
        // Camadas e câmeras (pacote 19): a principal desenha o mundo com zoom 2
        // e a do HUD desenha só o HUD, também com zoom 2 e sem rolar. A ordem
        // importa: as camadas existem antes de qualquer objeto ser criado.
        this.worldLayer = this.add.layer();
        this.hudLayer = this.add.layer();
        const hudCam = setupHudCamera(this);
        this.cameras.main.ignore(this.hudLayer);
        hudCam.ignore(this.worldLayer);
        this.fx = new Effects(this, this.worldLayer);
        this.physics.world.setBounds(0, 0, level.widthPx, level.heightPx);
        // Só o fundo fica aberto: cair num buraco faz o jogador voltar ao início.
        this.physics.world.setBoundsCollision(true, true, true, false);

        // Cenário vetorial (fundo com paralaxe e chão com grama, terra e pedras).
        if (settings.vectorArt) {
            createBackground(this, level.widthPx).forEach((g) => this.worldLayer.add(g));
            if (level.gate && level.boss) {
                this.worldLayer.add(
                    createArenaBackground(
                        this,
                        level.gate.x - 24,
                        level.widthPx - (level.gate.x - 24),
                    ),
                );
            }
        }

        const solids = mergeSolidRuns(level.solid, level.tileSize).map((r) => {
            const block = this.add.rectangle(
                r.x + r.width / 2,
                r.y + r.height / 2,
                r.width,
                r.height,
                COLORS.ground,
            );
            // Com arte vetorial, o chão desenhado cobre o retângulo da física.
            block.setVisible(!settings.vectorArt);
            this.worldLayer.add(block);
            this.physics.add.existing(block, true);
            return block;
        });
        if (settings.vectorArt) {
            this.worldLayer.add(createGround(this, mergeSolidRuns(level.solid, level.tileSize)));
        }

        if (level.dummy) {
            const { x, y } = level.dummy;
            this.dummyRect = {
                x: x - DUMMY_SIZE.width / 2,
                y: y - DUMMY_SIZE.height,
                width: DUMMY_SIZE.width,
                height: DUMMY_SIZE.height,
            };
            this.dummy = this.add
                .image(x, y - DUMMY_SIZE.height / 2, 'dummy')
                .setDisplaySize(16, 32);
            this.worldLayer.add(this.dummy);
        }

        if (level.gate && level.boss && !settings.vectorArt) {
            const left = level.gate.x - 24;
            this.worldLayer.add(
                this.add
                    .rectangle(
                        left + (level.widthPx - left) / 2,
                        120,
                        level.widthPx - left,
                        240,
                        COLORS.arena,
                    )
                    .setDepth(-10),
            );
        }
        this.enemies = level.enemies.map((spawn) => this.spawnEnemy(spawn));
        if (level.boss) {
            this.boss = new Boss(this, level.boss, () => this.player.x);
            this.boss.addToLayer(this.worldLayer);
            this.enemies.push(this.boss);
        }
        this.checkpoints = level.checkpoints.map((base) => {
            const box = this.add
                .image(base.x, base.y - 14, 'checkpoint-off')
                .setDisplaySize(12, 32);
            this.worldLayer.add(box);
            return {
                base,
                rect: { x: base.x - 12, y: base.y - 32, width: 24, height: 32 },
                box,
            };
        });
        this.pickups = level.pickups.map((p) => {
            const box = this.add
                .image(p.at.x, p.at.y - 10, `pickup-${p.kind}`)
                .setDisplaySize(16, 16);
            this.worldLayer.add(box);
            // O `setDisplaySize` deixa a escala em 0,25 (textura de 64×64): o
            // tween anima a partir dessa escala base, não de 1 — `scale: 1.3`
            // absoluto faria o item pulsar até 1,3 × 64 ≈ 83 px (bug do 18).
            const s = box.scaleX;
            this.tweens.add({
                targets: box,
                scaleX: s * 1.3,
                scaleY: s * 1.3,
                yoyo: true,
                repeat: -1,
                duration: 500,
            });
            return { kind: p.kind, box, collected: false };
        });
        this.player = this.add.rectangle(
            level.playerStart.x,
            level.playerStart.y - PLAYER_SIZE.height / 2,
            PLAYER_SIZE.width,
            PLAYER_SIZE.height,
            COLORS.player,
        );
        // Com arte vetorial, o retângulo é só a física e fica invisível.
        this.player.setVisible(!settings.vectorArt);
        this.playerVisual = this.add
            .image(this.player.x, this.player.y, 'player-idle-0')
            .setDisplaySize(PLAYER_SIZE.width, PLAYER_SIZE.height)
            .setDepth(10)
            .setVisible(settings.vectorArt);
        // O jogador é pequeno e escuro e sumia no cenário e atrás dos botões
        // de toque: um brilho suave da lanterna ao redor dele (40 px, âmbar,
        // profundidade abaixo do corpo) faz ele se ler sem mudar a hitbox.
        this.playerGlow = this.add
            .image(this.player.x, this.player.y, 'player-glow')
            .setDisplaySize(40, 40)
            .setDepth(9)
            .setVisible(settings.vectorArt);
        this.hitboxView = this.add.rectangle(0, 0, 1, 1, COLORS.hitbox, 0.35).setVisible(false);
        this.worldLayer.add(this.player);
        this.worldLayer.add(this.playerVisual);
        this.worldLayer.add(this.playerGlow);
        this.worldLayer.add(this.hitboxView);

        this.physics.add.existing(this.player);
        this.body2().setCollideWorldBounds(true);
        this.physics.add.collider(this.player, solids);
        for (const e of this.enemies) this.physics.add.collider(e.box, solids);

        const cam = this.cameras.main;
        cam.setBounds(0, 0, level.widthPx, level.heightPx);
        cam.startFollow(this.player, true, 0.12, 0.12);
        cam.setDeadzone(28, 16);

        this.cursors = this.input.keyboard?.createCursorKeys();
        const codes = Phaser.Input.Keyboard.KeyCodes;
        this.dashKeys = this.addKeys([codes.X, codes.SHIFT]);
        this.attackKeys = this.addKeys([codes.Z, codes.C]);
        this.createTouchButtons();
        this.createFullscreenButton();
        this.createPauseButton();
        this.layoutActionButtons();

        const hud = { fontFamily: 'monospace', fontSize: '10px', color: COLORS.text };
        for (let i = 0; i < PLAYER_HEALTH.maxHp; i += 1) {
            const heart = this.add
                .image(10 + i * 11, 9, 'heart-full')
                .setDisplaySize(8, 8)
                // Sem `setScrollFactor(0)`: o HUD está na câmera própria, centrada
                // (ver `setupHudCamera`) — com o fator padrão (1) ele renderiza em
                // exatamente 2× a posição lógica e nunca se move. Com fator 0 e
                // zoom 2 ele renderizaria em `2 × posição − (480, 270)`, fora da
                // tela (pacote 19.1).
                .setDepth(HUD_DEPTH);
            this.hudLayer.add(heart);
            this.hearts.push(heart);
        }
        this.fpsText = this.add.text(6, 18, '', hud).setDepth(HUD_DEPTH);
        this.dummyText = this.add.text(6, 29, 'golpes: 0', hud).setDepth(HUD_DEPTH);
        this.hudLayer.add(this.fpsText);
        this.hudLayer.add(this.dummyText);
        this.applySettings();
        this.setupPause();
        this.createBossBar();
        this.createLever();
        this.messageText = this.add
            .text(GAME_WIDTH / 2, 44, '', { ...hud, fontSize: '12px' })
            .setOrigin(0.5)
            .setDepth(HUD_DEPTH)
            .setAlpha(0);
        this.hudLayer.add(this.messageText);
    }

    update(_time: number, delta: number): void {
        this.fx.update(delta);
        if (this.dying) {
            // a pausa do acerto pode ter religado a física; durante a morte ela fica parada
            this.physics.world.pause();
            return;
        }
        if (this.fx.frozen) return;
        if (this.pauseKey && Phaser.Input.Keyboard.JustDown(this.pauseKey)) {
            this.openPause();
            return;
        }

        this.playerHealth = tickHealth(this.playerHealth, delta);
        const stunned = this.playerHealth.stunMs > 0;

        const body = this.body2();
        const k = this.cursors;
        const left = this.hold.left || !!k?.left.isDown;
        const right = this.hold.right || !!k?.right.isDown;
        const jumpHeld = this.hold.jump || !!k?.up.isDown || !!k?.space.isDown;
        const keyJump =
            !!k &&
            (Phaser.Input.Keyboard.JustDown(k.up) || Phaser.Input.Keyboard.JustDown(k.space));
        const jumpPressed = this.jumpQueued || keyJump;
        const dashPressed = this.dashQueued || this.anyJustDown(this.dashKeys);
        const attackPressed = this.attackQueued || this.anyJustDown(this.attackKeys);
        this.jumpQueued = false;
        this.dashQueued = false;
        this.attackQueued = false;

        if (stunned) {
            body.setAllowGravity(true);
        } else {
            const result = stepMovement(
                this.motion,
                {
                    moveX: (right ? 1 : 0) - (left ? 1 : 0),
                    jumpHeld,
                    jumpPressed,
                    doubleJumpUnlocked: this.abilities.doubleJump,
                    dashPressed: dashPressed && this.abilities.dash,
                },
                { vx: body.velocity.x, vy: body.velocity.y, onGround: body.blocked.down },
                delta,
                PLAYER_MOVEMENT,
            );
            if (result.state.jumping && !this.motion.jumping) playSound('jump');
            if (result.state.dashMs > 0 && this.motion.dashMs === 0) playSound('dash');
            this.motion = result.state;
            body.setAllowGravity(!result.ignoreGravity);
            body.setVelocity(result.vx, result.vy);
            this.player.setFillStyle(result.ignoreGravity ? COLORS.dash : COLORS.player);
        }

        const attackBefore = this.attack.phase;
        this.attack = stepAttack(this.attack, attackPressed && !stunned, delta, PLAYER_ATTACK);
        if (attackBefore === 'idle' && this.attack.phase !== 'idle') playSound('attack');
        this.updateAttack();
        for (const e of this.enemies) e.update(delta);
        this.checkContactDamage();
        this.checkCheckpoints();
        this.checkPickups();
        this.updateBossFight();
        if (this.player.y > this.level.heightPx + FALL_MARGIN) this.respawnPlayer();

        const blink =
            this.playerHealth.invulnMs > 0 && Math.floor(this.playerHealth.invulnMs / 80) % 2;
        this.player.setAlpha(blink ? 0.35 : 1);
        this.playerVisual.setAlpha(blink ? 0.35 : 1);
        this.playerGlow.setAlpha(blink ? 0.35 : 1);
        this.updatePlayerVisual();
        heartStates(this.playerHealth.hp, PLAYER_HEALTH.maxHp).forEach((full, i) =>
            this.hearts[i].setTexture(full ? 'heart-full' : 'heart-empty'),
        );
        this.fpsText.setText(`${Math.round(this.game.loop.actualFps)} FPS`);
    }

    /** Alinha o visual vetorial ao corpo e escolhe o quadro da animação. */
    private updatePlayerVisual(): void {
        if (!settings.vectorArt) return;
        const body = this.body2();
        const animation = playerAnimation({
            onGround: body.blocked.down,
            vx: body.velocity.x,
            vy: body.velocity.y,
            dashMs: this.motion.dashMs,
            attackPhase: this.attack.phase,
            stunned: this.playerHealth.stunMs > 0,
        });
        const frameMs = animation === 'idle' ? 450 : 140;
        const frame = animationFrame(animation, this.time.now, frameMs);
        this.playerVisual.setTexture(playerTextureKey(animation, frame));
        this.playerVisual.setPosition(this.player.x, this.player.y);
        this.playerGlow.setPosition(this.player.x, this.player.y);
        this.playerVisual.setFlipX(this.motion.facing < 0);
    }

    private updateAttack(): void {
        if (this.attack.phase !== 'active') {
            this.hitboxView.setVisible(false);
            return;
        }
        const hb = attackHitbox(
            this.player.x,
            this.player.y,
            this.motion.facing,
            this.player.width,
            PLAYER_ATTACK,
        );
        this.hitboxView
            .setPosition(hb.x + hb.width / 2, hb.y + hb.height / 2)
            .setSize(hb.width, hb.height)
            .setVisible(true);

        if (this.lever && !this.lever.activated && rectsOverlap(hb, this.lever.rect)) {
            this.activateLever();
        }

        const swing = this.attack.swingId;
        if (this.dummy && this.dummyRect && this.dummyLastSwing !== swing) {
            if (rectsOverlap(hb, this.dummyRect)) {
                this.dummyLastSwing = swing;
                this.dummyHits += 1;
                this.dummyText.setText(`golpes: ${this.dummyHits}`);
                this.fx.enemyHit(this.dummy.x, this.dummy.y, COLORS.dummy, false);
                playSound('hit');
                const dummy = this.dummy;
                dummy.setTintFill();
                this.time.delayedCall(90, () => dummy.clearTint());
            }
        }
        for (const e of this.enemies) {
            if (e.alive && e.lastSwing !== swing && rectsOverlap(hb, boundsOf(e.box))) {
                e.lastSwing = swing;
                const result = e.hurt(this.player.x);
                this.fx.enemyHit(e.box.x, e.box.y, e.color, result === 'killed');
                playSound(result === 'killed' ? 'enemyKill' : 'hit');
                if (result === 'killed' && e === this.boss) this.onBossDefeated();
            }
        }
    }

    private checkContactDamage(): void {
        const playerBounds = boundsOf(this.player);
        for (const e of this.enemies) {
            if (!e.alive || e.contactDamage <= 0) continue;
            if (!rectsOverlap(playerBounds, boundsOf(e.box))) continue;
            const r = takeDamage(this.playerHealth, e.contactDamage, PLAYER_HEALTH.hit);
            if (!r.applied) return;
            this.playerHealth = r.health;
            this.fx.playerHit(this.player.x, this.player.y, COLORS.player);
            playSound('playerHit');
            const kb = knockbackVelocity(
                e.box.x,
                this.player.x,
                PLAYER_KNOCKBACK.speedX,
                PLAYER_KNOCKBACK.speedY,
            );
            this.body2().setVelocity(kb.vx, kb.vy);
            this.motion = { ...this.motion, dashMs: 0, jumping: false };
            if (isDead(this.playerHealth)) this.beginDeath();
            return;
        }
    }

    private createBossBar(): void {
        const w = 160;
        const x = (GAME_WIDTH - w) / 2;
        const bg = this.add.rectangle(x, 14, w, 8, COLORS.checkpointOff).setOrigin(0, 0.5);
        this.bossBarFill = this.add.rectangle(x, 14, w, 8, COLORS.boss).setOrigin(0, 0.5);
        const label = this.add
            .text(GAME_WIDTH / 2, 26, 'CHEFE', {
                fontFamily: 'monospace',
                fontSize: '9px',
                color: COLORS.text,
            })
            .setOrigin(0.5);
        this.bossBar = [bg, this.bossBarFill, label];
        for (const part of this.bossBar) {
            part.setDepth(HUD_DEPTH).setVisible(false);
            this.hudLayer.add(part);
        }
    }

    private updateBossFight(): void {
        const { gate } = this.level;
        if (!this.boss || !gate) return;
        if (this.bossFight === 'waiting' && this.player.x >= gate.x) this.startBossFight(gate);
        if (this.bossFight === 'active') {
            this.bossBarFill.width = 160 * Math.max(0, this.boss.hpFraction);
        }
    }

    /** Fecha a porta atrás do jogador, fixa a câmera na arena e acorda o chefe. */
    private startBossFight(gate: Point): void {
        this.bossFight = 'active';
        this.closeDoor(true);
        const arenaLeft = gate.x - 24;
        this.cameras.main.setBounds(
            arenaLeft,
            0,
            this.level.widthPx - arenaLeft,
            this.level.heightPx,
        );
        for (const part of this.bossBar) part.setVisible(true);
        this.boss?.engage();
        this.showMessage('Chefe!');
    }

    private endBossFightView(): void {
        this.cameras.main.setBounds(0, 0, this.level.widthPx, this.level.heightPx);
        for (const part of this.bossBar) part.setVisible(false);
    }

    /** Desce a porta no vão da arena. A parede invisível é quem bloqueia; a porta é só o visual. */
    private closeDoor(animate: boolean): void {
        const { gate } = this.level;
        if (!gate || this.gateWall) return;
        const x = gate.x - 16;
        const wall = this.add.rectangle(x, 120, 16, 240, COLORS.ground).setVisible(false);
        this.worldLayer.add(wall);
        this.physics.add.existing(wall, true);
        const door = this.add
            .image(x, gate.y - DOOR_HEIGHT, 'door')
            .setDisplaySize(16, DOOR_HEIGHT)
            .setOrigin(0.5, 0);
        this.worldLayer.add(door);
        // A escala base é 0,25 (textura de 64×320): `setScale(1, …)` aqui
        // anularia o `setDisplaySize` e a porta nasceria com 64×320 (bug do
        // 18 — o mundo só tem 272 px de altura). Abrir/fechar animam o
        // `scaleY` entre essa base e 0.
        const doorScale = door.scaleX;
        door.setScale(doorScale, animate ? 0 : doorScale);
        if (animate) {
            playSound('doorClose');
            this.tweens.add({
                targets: door,
                scaleY: doorScale,
                duration: 220,
                ease: 'Quad.easeIn',
            });
        }
        const colliders = [this.physics.add.collider(this.player, wall)];
        // O chefe também não pode atravessar a porta numa investida.
        if (this.boss) colliders.push(this.physics.add.collider(this.boss.box, wall));
        this.gateWall = { box: wall, door, colliders };
    }

    private openDoor(): void {
        const gateWall = this.gateWall;
        if (!gateWall) return;
        this.gateWall = null;
        playSound('doorOpen');
        gateWall.colliders.forEach((c) => c.destroy());
        gateWall.box.destroy();
        this.tweens.add({
            targets: gateWall.door,
            scaleY: 0,
            duration: 300,
            ease: 'Quad.easeOut',
            onComplete: () => gateWall.door.destroy(),
        });
    }

    /** Com alavanca no mapa, a porta da arena começa fechada até o jogador golpeá-la. */
    private createLever(): void {
        const at = this.level.lever;
        if (!at) return;
        const base = this.add.rectangle(at.x, at.y - 2, 12, 4, COLORS.checkpointOff);
        const handle = this.add
            .rectangle(at.x, at.y - 4, 3, 16, COLORS.door)
            .setOrigin(0.5, 1)
            .setAngle(-35);
        const hint = this.add
            .text(at.x, at.y - 30, 'golpeie', {
                fontFamily: 'monospace',
                fontSize: '8px',
                color: COLORS.text,
            })
            .setOrigin(0.5);
        this.worldLayer.add(base);
        this.worldLayer.add(handle);
        this.worldLayer.add(hint);
        this.lever = {
            rect: { x: at.x - 8, y: at.y - 22, width: 16, height: 22 },
            handle,
            hint,
            activated: false,
        };
        this.closeDoor(false);
    }

    private activateLever(): void {
        const lever = this.lever;
        if (!lever || lever.activated) return;
        lever.activated = true;
        lever.handle.setAngle(35).setFillStyle(COLORS.checkpoint);
        lever.hint.setVisible(false);
        this.openDoor();
        this.fx.celebrate(lever.rect.x + 8, lever.rect.y + 6, COLORS.door);
        playSound('lever');
        this.showMessage('Porta aberta');
    }

    /** O jogador morreu durante a luta: volta tudo ao estado de antes dela. */
    private abortBossFight(): void {
        const plan = deathReset(this.bossFight, this.lever !== null);
        this.bossFight = 'waiting';
        this.endBossFightView();
        if (plan.resetBoss) this.boss?.reset();
        if (plan.resetLever) this.resetLever();
        if (plan.door === 'closed') this.closeDoor(false);
        else if (plan.door === 'open') this.openDoor();
    }

    private resetLever(): void {
        const lever = this.lever;
        if (!lever) return;
        lever.activated = false;
        lever.handle.setAngle(-35).setFillStyle(COLORS.door);
        lever.hint.setVisible(true);
    }

    private onBossDefeated(): void {
        this.bossFight = 'defeated';
        this.endBossFightView();
        this.openDoor();
        // Recompensa do chefe: o dash, para a próxima fase.
        this.abilities = unlockAbility(this.abilities, 'dash');
        this.layoutActionButtons();
        const { x, y } = this.boss!.box;
        this.fx.celebrate(x, y, COLORS.boss);
        this.fx.celebrate(x, y - 16, COLORS.pickup);
        this.showMessage('Chefe derrotado! Dash desbloqueado!');
        this.time.delayedCall(300, () => playSound('victory'));
        this.time.delayedCall(2200, () => {
            if (!this.scene.isActive() || this.dying) return;
            this.scene.launch(SCENES.victory);
            this.scene.pause();
        });
    }

    private respawnPoint(): Point {
        return this.activeCheckpoint === null
            ? this.level.playerStart
            : this.checkpoints[this.activeCheckpoint].base;
    }

    private checkCheckpoints(): void {
        const touched = touchedCheckpoint(
            boundsOf(this.player),
            this.checkpoints.map((c) => c.rect),
        );
        if (touched === null || touched === this.activeCheckpoint) return;
        this.activeCheckpoint = touched;
        this.checkpoints.forEach((c, i) =>
            c.box.setTexture(i === touched ? 'checkpoint-on' : 'checkpoint-off'),
        );
        const { base } = this.checkpoints[touched];
        this.fx.celebrate(base.x, base.y - 14, COLORS.checkpoint);
        playSound('checkpoint');
        this.showMessage('Checkpoint');
    }

    private checkPickups(): void {
        const playerBounds = boundsOf(this.player);
        for (const p of this.pickups) {
            // O item é uma imagem 16×16; `boundsOf` só aceita retângulo.
            const itemBounds: Rect = { x: p.box.x - 8, y: p.box.y - 8, width: 16, height: 16 };
            if (p.collected || !rectsOverlap(playerBounds, itemBounds)) continue;
            p.collected = true;
            this.tweens.killTweensOf(p.box);
            p.box.setVisible(false);
            this.abilities = unlockAbility(this.abilities, p.kind);
            this.layoutActionButtons();
            this.fx.celebrate(p.box.x, p.box.y, COLORS.pickup);
            playSound('pickup');
            this.showMessage(
                p.kind === 'doubleJump'
                    ? 'Pulo duplo desbloqueado! (aperte pulo no ar)'
                    : 'Dash desbloqueado!  (botão >> ou tecla X)',
            );
        }
    }

    private showMessage(text: string): void {
        this.tweens.killTweensOf(this.messageText);
        this.messageText.setText(text).setAlpha(1);
        this.tweens.add({ targets: this.messageText, alpha: 0, delay: 1600, duration: 400 });
    }

    private spawnEnemy(spawn: EnemySpawn): Enemy {
        let enemy: Enemy;
        switch (spawn.kind) {
            case 'walker':
                enemy = new Walker(this, spawn.at);
                break;
            case 'chaser':
                enemy = new Chaser(this, spawn.at, () => ({
                    x: this.player.x,
                    y: this.player.y,
                    grounded: this.body2().blocked.down,
                }));
                break;
            case 'flyer':
                enemy = new Flyer(this, spawn.at);
                break;
            default:
                throw new Error(`Tipo de inimigo desconhecido: ${String(spawn.kind)}`);
        }
        enemy.addToLayer(this.worldLayer);
        return enemy;
    }

    private respawnPlayer(resetHealth = false): void {
        if (this.bossFight === 'active') this.abortBossFight();
        if (resetHealth) this.playerHealth = createHealth(PLAYER_HEALTH.maxHp);
        this.motion = initialMovementState();
        this.attack = initialAttackState();
        const at = this.respawnPoint();
        this.body2().reset(at.x, at.y - PLAYER_SIZE.height / 2);
        // A câmera pula para o jogador em vez de deslizar desde onde ele estava.
        const cam = this.cameras.main;
        cam.stopFollow();
        cam.centerOn(at.x, at.y);
        cam.startFollow(this.player, true, 0.12, 0.12);
        cam.setDeadzone(28, 16);
    }

    /** Sem vida: a tela escurece, o jogo congela e tudo reinicia no escuro.
     * O `fadeOut` é só da câmera principal: o HUD (câmera própria, pacote 19)
     * continua visível durante a morte, como os corações cheios no respawn. */
    private beginDeath(): void {
        if (this.dying) return;
        this.dying = true;
        playSound('death');
        this.cameras.main.fadeOut(PLAYER_DEATH.fadeOutMs, 0, 0, 0);
        this.time.delayedCall(PLAYER_DEATH.fadeOutMs + PLAYER_DEATH.blackMs, () =>
            this.finishDeath(),
        );
    }

    private finishDeath(): void {
        this.respawnPlayer(true);
        this.jumpQueued = false;
        this.dashQueued = false;
        this.attackQueued = false;
        this.dying = false;
        this.physics.world.resume();
        this.cameras.main.fadeIn(PLAYER_DEATH.fadeInMs, 0, 0, 0);
    }

    private body2(): Phaser.Physics.Arcade.Body {
        return this.player.body as Phaser.Physics.Arcade.Body;
    }

    private addKeys(codes: number[]): Phaser.Input.Keyboard.Key[] {
        return codes
            .map((code) => this.input.keyboard?.addKey(code))
            .filter((key): key is Phaser.Input.Keyboard.Key => key !== undefined);
    }

    private anyJustDown(keys: Phaser.Input.Keyboard.Key[]): boolean {
        return keys.some((key) => Phaser.Input.Keyboard.JustDown(key));
    }

    private createTouchButtons(): void {
        const y = GAME_HEIGHT - 34;
        this.makeButton(36, y, '<', 'left');
        this.makeButton(92, y, '>', 'right');
        this.makeButton(GAME_WIDTH - 40, y, '^', 'jump');
        this.dashButton = this.makeButton(GAME_WIDTH - 96, y, '>>', 'dash');
        this.attackButton = this.makeButton(GAME_WIDTH - 96, y, '*', 'attack');
    }

    /**
     * Sem o dash: ataque e pulo lado a lado, na mesma altura.
     * Com o dash: dash e pulo lado a lado, e o ataque acima dos dois.
     */
    private layoutActionButtons(): void {
        const y = GAME_HEIGHT - 34;
        const unlocked = this.abilities.dash;
        for (const part of this.dashButton) part.setVisible(unlocked);
        const [x, ay] = unlocked ? [GAME_WIDTH - 68, y - 50] : [GAME_WIDTH - 96, y];
        for (const part of this.attackButton) part.setPosition(x, ay);
    }

    private createPauseButton(): void {
        const x = GAME_WIDTH - 56;
        const y = 22;
        const btn = this.add
            .rectangle(x, y, 28, 28, COLORS.button, 0.12)
            .setDepth(HUD_DEPTH)
            .setInteractive();
        const label = this.add
            .text(x, y, '||', { fontFamily: 'monospace', fontSize: '12px', color: COLORS.text })
            .setOrigin(0.5)
            .setDepth(HUD_DEPTH);
        this.hudLayer.add(btn);
        this.hudLayer.add(label);
        btn.on('pointerup', () => this.openPause());
    }

    /** Pausa por botão, pela tecla ESC e automaticamente quando o app perde o foco. */
    private setupPause(): void {
        this.pauseKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        const onLostFocus = (): void => this.openPause();
        const events = this.game.events;
        events.on(Phaser.Core.Events.HIDDEN, onLostFocus);
        events.on(Phaser.Core.Events.BLUR, onLostFocus);
        // Ao voltar da pausa: soltar botões que ficaram "presos" e reaplicar as configurações.
        const onResume = (): void => {
            this.hold = { left: false, right: false, jump: false };
            this.jumpQueued = false;
            this.dashQueued = false;
            this.attackQueued = false;
            this.applySettings();
            unlockAudio();
        };
        this.events.on(Phaser.Scenes.Events.RESUME, onResume);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            events.off(Phaser.Core.Events.HIDDEN, onLostFocus);
            events.off(Phaser.Core.Events.BLUR, onLostFocus);
            this.events.off(Phaser.Scenes.Events.RESUME, onResume);
        });
    }

    private openPause(): void {
        if (this.dying || !this.scene.isActive()) return;
        this.scene.launch(SCENES.pause);
        this.scene.pause();
    }

    private applySettings(): void {
        this.fpsText.setVisible(settings.debugHud);
        this.dummyText.setVisible(settings.debugHud);
    }

    private createFullscreenButton(): void {
        const x = GAME_WIDTH - 22;
        const y = 22;
        const btn = this.add
            .rectangle(x, y, 28, 28, COLORS.button, 0.12)
            .setDepth(HUD_DEPTH)
            .setInteractive();
        const label = this.add
            .text(x, y, '[ ]', { fontFamily: 'monospace', fontSize: '12px', color: COLORS.text })
            .setOrigin(0.5)
            .setDepth(HUD_DEPTH);
        this.hudLayer.add(btn);
        this.hudLayer.add(label);
        btn.on('pointerup', () => toggleFullscreen(this.scale));
    }

    private makeButton(
        x: number,
        y: number,
        label: string,
        key: ButtonKey,
    ): Array<Box | Phaser.GameObjects.Text> {
        const btn = this.add
            .rectangle(x, y, 44, 44, COLORS.button, 0.12)
            .setDepth(HUD_DEPTH)
            .setInteractive();
        const text = this.add
            .text(x, y, label, { fontFamily: 'monospace', fontSize: '20px', color: COLORS.text })
            .setOrigin(0.5)
            .setDepth(HUD_DEPTH);
        this.hudLayer.add(btn);
        this.hudLayer.add(text);
        const set = (pressed: boolean) => () => {
            if (key === 'dash') {
                if (pressed) this.dashQueued = true;
            } else if (key === 'attack') {
                if (pressed) this.attackQueued = true;
            } else {
                this.hold[key] = pressed;
                if (pressed && key === 'jump') this.jumpQueued = true;
            }
            btn.setFillStyle(COLORS.button, pressed ? 0.3 : 0.12);
        };
        btn.on('pointerdown', set(true));
        btn.on('pointerup', set(false));
        btn.on('pointerout', set(false));
        return [btn, text];
    }
}
