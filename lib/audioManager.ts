import { Howl } from 'howler';

class AudioManager {
  private static instance: AudioManager;
  private sounds: Map<string, Howl> = new Map();
  private m_isMuted: boolean = false;

  private constructor() {}

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  public setMuted(muted: boolean) {
    this.m_isMuted = muted;
    this.sounds.forEach(sound => {
      sound.mute(muted);
    });
  }

  public isMuted(): boolean {
    return this.m_isMuted;
  }

  public getSound(src: string, options: any = {}): Howl {
    if (!this.sounds.has(src)) {
      const sound = new Howl({
        src: [src],
        mute: this.m_isMuted,
        ...options
      });
      this.sounds.set(src, sound);
    } else {
      // If sound already exists, update its options if needed
      const sound = this.sounds.get(src)!;
      if (options.volume !== undefined) sound.volume(options.volume);
      if (options.loop !== undefined) sound.loop(options.loop);
      sound.mute(this.m_isMuted);
    }
    return this.sounds.get(src)!;
  }

  public play(src: string) {
    const sound = this.sounds.get(src);
    if (sound && !sound.playing()) {
      sound.play();
    }
  }

  public pause(src: string) {
    const sound = this.sounds.get(src);
    if (sound && sound.playing()) {
      sound.pause();
    }
  }

  public stop(src: string) {
    const sound = this.sounds.get(src);
    if (sound && (sound.playing() || sound.state() === 'loaded')) {
      sound.stop();
    }
  }

  public unload(src: string) {
    const sound = this.sounds.get(src);
    if (sound) {
      sound.unload();
      this.sounds.delete(src);
    }
  }
}

export const audioManager = AudioManager.getInstance();
