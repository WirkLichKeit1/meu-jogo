import Phaser from 'phaser';

/** Canal de eventos global para comunicação entre cenas e sistemas. */
export const EventBus = new Phaser.Events.EventEmitter();
