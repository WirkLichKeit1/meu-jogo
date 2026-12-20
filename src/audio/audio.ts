import { settings } from '../core/Settings';
import { SOUNDS, type SoundName } from './sounds';
import { volumeGain } from './volume';

type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
const lastPlayed = new Map<SoundName, number>();
/** Evita empilhar o mesmo som várias vezes no mesmo instante. */
const MIN_GAP_MS = 35;

/** Cria/retoma o contexto de áudio. Navegadores só permitem depois de um toque do jogador. */
export function unlockAudio(): void {
    if (!ctx) {
        const Ctor: AudioCtor | undefined =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
        if (!Ctor) return;
        try {
            ctx = new Ctor();
        } catch {
            return;
        }
    }
    if (ctx.state === 'suspended') void ctx.resume();
}

function noiseBuffer(c: AudioContext): AudioBuffer {
    if (noise) return noise;
    const buffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    noise = buffer;
    return buffer;
}

export function playSound(name: SoundName): void {
    const c = ctx;
    const master = volumeGain(settings.volume);
    if (!c || c.state !== 'running' || master === 0) return;

    const nowMs = performance.now();
    if (nowMs - (lastPlayed.get(name) ?? -Infinity) < MIN_GAP_MS) return;
    lastPlayed.set(name, nowMs);

    const def = SOUNDS[name];
    const t0 = c.currentTime;
    const dur = def.durationMs / 1000;
    const peak = def.volume * master;

    const gain = c.createGain();
    gain.gain.setValueAtTime(peak, t0);
    if (def.notes) {
        // arpejos mantêm o volume e só caem no fim
        gain.gain.setValueAtTime(peak, t0 + dur - 0.05);
    }
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    gain.connect(c.destination);

    if (def.type === 'noise') {
        const src = c.createBufferSource();
        src.buffer = noiseBuffer(c);
        src.loop = true;
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(def.from, t0);
        filter.frequency.exponentialRampToValueAtTime(def.to, t0 + dur);
        src.connect(filter);
        filter.connect(gain);
        src.start(t0);
        src.stop(t0 + dur);
        return;
    }

    const osc = c.createOscillator();
    osc.type = def.type;
    if (def.notes) {
        const step = (def.noteMs ?? 100) / 1000;
        def.notes.forEach((f, i) => osc.frequency.setValueAtTime(f, t0 + i * step));
    } else {
        osc.frequency.setValueAtTime(def.from, t0);
        osc.frequency.exponentialRampToValueAtTime(def.to, t0 + dur);
    }
    osc.connect(gain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
}
