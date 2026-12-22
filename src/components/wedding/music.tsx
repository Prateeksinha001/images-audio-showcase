import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  ListMusic,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import music from '@/assets/music.asset.json';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export function MusicDock({
  hindi,
  requestPlay,
  onPlaying,
}: {
  hindi: boolean;
  requestPlay: number;
  onPlaying: (value: boolean) => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [playlist, setPlaylist] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState('');
  const [tracks, setTracks] = useState([
    { name: 'Din Shagna Da · Our wedding song', url: music.url },
    { name: 'Mithila Shehnai · gentle chimes', url: '' },
    { name: 'Gulabi Suit · gentle chimes', url: '' },
    { name: 'Haldi & Satyanarayan Puja · gentle chimes', url: '' },
  ]);
  const chime = useRef<AudioContext | null>(null);
  const localUrls = useRef<string[]>([]);
  const track = tracks[index] ?? tracks[0]!;

  useEffect(
    () => () => {
      localUrls.current.forEach(URL.revokeObjectURL);
      void chime.current?.close();
    },
    [],
  );

  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);

  function stop() {
    audio.current?.pause();
    void chime.current?.suspend();
    setPlaying(false);
    onPlaying(false);
  }

  async function play() {
    setError('');
    try {
      if (track.url) {
        await chime.current?.suspend();
        await audio.current?.play();
      } else {
        audio.current?.pause();
        const context = chime.current ?? new AudioContext();
        chime.current = context;
        await context.resume();
        [261.63, 329.63, 392, 523.25].forEach((frequency, n) => {
          const osc = context.createOscillator();
          const gain = context.createGain();
          osc.type = 'sine';
          osc.frequency.value = frequency;
          gain.gain.setValueAtTime(0, context.currentTime);
          gain.gain.linearRampToValueAtTime(volume * 0.12, context.currentTime + n * 0.45 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + n * 0.45 + 2.5);
          osc.connect(gain);
          gain.connect(context.destination);
          osc.start(context.currentTime + n * 0.45);
          osc.stop(context.currentTime + n * 0.45 + 3);
        });
      }
      setPlaying(true);
      onPlaying(true);
    } catch {
      setError(
        hindi ? 'संगीत चलाने के लिए फिर से दबाएँ।' : 'Tap play again to start the music.',
      );
      setPlaying(false);
      onPlaying(false);
    }
  }

  useEffect(() => {
    if (requestPlay > 0) void play();
  }, [requestPlay]);

  useEffect(() => {
    stop();
    setError('');
    if (audio.current && track.url) {
      audio.current.load();
    }
  }, [index, track.url]);

  useEffect(() => {
    if (!playing || track.url) return;
    const timer = window.setInterval(() => {
      void play();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [playing, track.url, volume]);

  return (
    <>
      <audio
        ref={audio}
        src={track.url || undefined}
        loop
        preload="auto"
        onCanPlay={() => setError('')}
        onPause={() => {
          setPlaying(false);
          onPlaying(false);
        }}
        onPlay={() => {
          setPlaying(true);
          onPlaying(true);
        }}
        onError={() => setError('This track could not be loaded. Try a local audio file.')}
      />
      <motion.div
        className={`music-dock ${expanded ? 'is-expanded' : ''} ${playing ? 'is-playing' : ''}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <AnimatePresence>
          {expanded && (
            <motion.div
              className="dock-details"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="dock-title">
                <span>{hindi ? 'विवाह संगीत' : 'WEDDING SOUNDTRACK'}</span>
                <button aria-label="Collapse music player" onClick={() => setExpanded(false)}>
                  <X size={15} />
                </button>
              </div>
              <strong>{track.name}</strong>
              <div className="dock-controls">
                <button
                  aria-label="Previous track"
                  onClick={() => setIndex((index - 1 + tracks.length) % tracks.length)}
                >
                  <SkipBack size={17} />
                </button>
                <button
                  aria-label={playing ? 'Pause music' : 'Play music'}
                  onClick={() => (playing ? stop() : void play())}
                >
                  {playing ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <button aria-label="Next track" onClick={() => setIndex((index + 1) % tracks.length)}>
                  <SkipForward size={17} />
                </button>
                <Volume2 size={15} />
                <input
                  aria-label="Music volume"
                  type="range"
                  min="0"
                  max="1"
                  step=".05"
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                />
                <button aria-label="Open playlist" onClick={() => setPlaylist(true)}>
                  <ListMusic size={18} />
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="dock-main">
          <button
            className="music-play"
            aria-label={playing ? 'Pause soundtrack' : 'Play soundtrack'}
            onClick={() => (playing ? stop() : void play())}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className="dock-label" onClick={() => setExpanded(!expanded)}>
            <span className={`equalizer ${playing ? 'active' : ''}`}>
              <i />
              <i />
              <i />
              <i />
            </span>
            {hindi ? 'थोड़ा संगीत, थोड़ा प्यार' : 'A little music, a lot of love'}
            <Music2 size={14} />
          </button>
        </div>
      </motion.div>

      <Dialog open={playlist} onOpenChange={setPlaylist}>
        <DialogContent>
          <DialogTitle>Wedding soundtrack</DialogTitle>
          <DialogDescription>
            Your uploaded soundtrack, gentle chimes, or a song from your device.
          </DialogDescription>
          <div className="playlist">
            {tracks.map((item, n) => (
              <button
                className={n === index ? 'selected' : ''}
                key={item.name + n}
                onClick={() => {
                  setIndex(n);
                  setPlaylist(false);
                  setExpanded(true);
                }}
              >
                <Music2 size={17} />
                {item.name}
                {n === index && <span>Selected</span>}
              </button>
            ))}
          </div>
          <label className="button secondary upload-label">
            <Upload size={16} />
            Load local MP3 / WAV
            <input
              type="file"
              accept="audio/mpeg,audio/wav,.mp3,.wav"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                localUrls.current.push(url);
                setTracks([...tracks, { name: file.name, url }]);
                setIndex(tracks.length);
                setPlaylist(false);
              }}
            />
          </label>
          <small>
            Local songs stay on your device. The three additional tracks use gentle chimes until
            you load their recordings.
          </small>
        </DialogContent>
      </Dialog>
    </>
  );
}
