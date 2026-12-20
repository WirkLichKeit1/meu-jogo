import Phaser from 'phaser';

type OrientationApi = {
    lock?: (orientation: string) => Promise<void>;
    unlock?: () => void;
};

function orientationApi(): OrientationApi | undefined {
    return screen.orientation as unknown as OrientationApi | undefined;
}

/**
 * Pede tela cheia e tenta travar em horizontal.
 * Precisa ser chamado dentro de um toque do usuário. Se o navegador
 * não permitir, o jogo continua funcionando normalmente.
 */
export function enterImmersiveLandscape(scale: Phaser.Scale.ScaleManager): void {
    if (scale.isFullscreen) return;

    scale.once(Phaser.Scale.Events.ENTER_FULLSCREEN, () => {
        orientationApi()
            ?.lock?.('landscape')
            .catch(() => {
                /* travar a orientação não é permitido neste navegador */
            });
    });
    scale.once(Phaser.Scale.Events.LEAVE_FULLSCREEN, () => {
        orientationApi()?.unlock?.();
    });

    try {
        scale.startFullscreen();
    } catch {
        /* tela cheia indisponível */
    }
}

/** Alterna entre tela cheia (horizontal) e janela normal. Chamar dentro de um toque. */
export function toggleFullscreen(scale: Phaser.Scale.ScaleManager): void {
    if (scale.isFullscreen) {
        scale.stopFullscreen();
    } else {
        enterImmersiveLandscape(scale);
    }
}
