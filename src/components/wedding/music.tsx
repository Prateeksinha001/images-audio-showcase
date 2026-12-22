import { useEffect, useRef } from 'react';
import music from '@/assets/music.asset.json';

export function MusicDock() {
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const element = audio.current;
    if (!element) return;

    element.volume = 0.5;

    const tryPlay = () => {
      void element.play().catch(() => {
        // Browser autoplay policy may block unmuted playback until first user gesture
      });
    };

    tryPlay();

    const onFirstInteraction = () => {
      if (element.paused) {
        tryPlay();
      }
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };

    window.addEventListener('pointerdown', onFirstInteraction, { once: true, passive: true });
    window.addEventListener('touchstart', onFirstInteraction, { once: true, passive: true });
    window.addEventListener('keydown', onFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };
  }, []);

  return <audio ref={audio} src={music.url} autoPlay loop preload="auto" />;
}
