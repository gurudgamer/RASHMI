import { useEffect, useRef, useState } from 'react';
import { CloudRain, Trees, Volume2, VolumeX } from 'lucide-react';

type SoundscapeSceneId = 'rain' | 'forest';

interface SoundscapeScene {
  id: SoundscapeSceneId;
  label: string;
  subtitle: string;
  src: string;
}

const SCENES: SoundscapeScene[] = [
  {
    id: 'rain',
    label: 'Courtyard Rain',
    subtitle: 'Monsoon rain on sandstone & garden leaves',
    src: '/audio/monsoon-courtyard-60s.mp3',
  },
  {
    id: 'forest',
    label: 'Forest Breeze',
    subtitle: 'Soft cedar canopy wind & twilight air',
    src: '/audio/forest-breeze-60s.mp3',
  },
];

const LOOP_SECONDS = 60;

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.min(LOOP_SECONDS, Math.floor(seconds)));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function FooterSoundscape() {
  const [sceneId, setSceneId] = useState<SoundscapeSceneId>('rain');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [isMuted, setIsMuted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrameRef = useRef<number | null>(null);

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];

  const cancelFade = () => {
    if (fadeFrameRef.current !== null) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  };

  // Gentle volume ramp for smooth botanical fade-in
  const rampVolumeTo = (audio: HTMLAudioElement, target: number, durationMs = 450) => {
    cancelFade();
    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      audio.volume = Math.max(
        0,
        Math.min(1, startVol + (target - startVol) * progress)
      );
      if (progress < 1) {
        fadeFrameRef.current = window.requestAnimationFrame(step);
      } else {
        fadeFrameRef.current = null;
      }
    };

    fadeFrameRef.current = window.requestAnimationFrame(step);
  };

  // Keep audio element volume synced when user adjusts slider or mute
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelFade();
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cancelFade();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setPlaybackError(null);

    if (isPlaying) {
      cancelFade();
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      audio.volume = 0;
      await audio.play();
      setIsPlaying(true);
      rampVolumeTo(audio, isMuted ? 0 : volume, 500);
    } catch {
      setIsPlaying(false);
      setPlaybackError('Audio playback was blocked by your browser.');
    }
  };

  const handleSelectScene = async (nextId: SoundscapeSceneId) => {
    if (nextId === sceneId) return;
    const wasPlaying = isPlaying;
    const nextScene = SCENES.find((s) => s.id === nextId) ?? SCENES[0];
    setSceneId(nextId);
    setElapsedSec(0);
    setPlaybackError(null);

    const audio = audioRef.current;
    if (!audio) return;

    cancelFade();
    audio.pause();
    audio.src = nextScene.src;
    audio.currentTime = 0;
    audio.load();

    if (wasPlaying) {
      try {
        audio.volume = 0;
        await audio.play();
        setIsPlaying(true);
        rampVolumeTo(audio, isMuted ? 0 : volume, 500);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const progressPct = Math.min(100, (elapsedSec / LOOP_SECONDS) * 100);

  return (
    <div
      className="mt-8 border border-[#2A231D] bg-[#191512] px-4 py-3.5 sm:px-5"
      aria-label="Botanical wellness ambient soundscape"
    >
      <audio
        ref={audioRef}
        src={activeScene.src}
        loop
        preload="none"
        onTimeUpdate={(e) => {
          setElapsedSec(e.currentTarget.currentTime);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Primary Soundscape Button + Live Loop Readout */}
        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-pressed={isPlaying}
            aria-label={
              isPlaying
                ? `Pause ${activeScene.label} botanical soundscape`
                : `Play 60-second ${activeScene.label} botanical soundscape loop`
            }
            className={`inline-flex min-h-[40px] items-center gap-2.5 border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isPlaying
                ? 'border-[#D4B26A] bg-[#D4B26A] text-[#14110F]'
                : 'border-[#D4B26A]/55 bg-[#14110F] text-[#F7F2E8] hover:border-[#D4B26A] hover:text-[#D4B26A]'
            }`}
          >
            {/* Subtle acoustic indicator bars */}
            <span
              className="inline-flex h-3.5 items-end gap-[2px]"
              aria-hidden="true"
            >
              <span
                className={`w-[2px] transition-all duration-300 ${
                  isPlaying
                    ? 'h-3 bg-[#14110F] animate-pulse'
                    : 'h-1.5 bg-[#D4B26A]'
                }`}
              />
              <span
                className={`w-[2px] transition-all duration-300 ${
                  isPlaying
                    ? 'h-3.5 bg-[#14110F] animate-pulse [animation-delay:150ms]'
                    : 'h-3 bg-[#D4B26A]'
                }`}
              />
              <span
                className={`w-[2px] transition-all duration-300 ${
                  isPlaying
                    ? 'h-2 bg-[#14110F] animate-pulse [animation-delay:300ms]'
                    : 'h-2 bg-[#D4B26A]'
                }`}
              />
            </span>

            <span>{isPlaying ? 'Soundscape · Playing' : 'Soundscape'}</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-[#F7F2E8]">
                {activeScene.label}
              </span>
              <span aria-hidden="true" className="text-[#5F5549]">
                ·
              </span>
              <span className="text-[0.7rem] text-[#D4B26A] tabular-nums">
                {formatTime(elapsedSec)} / 1:00 loop
              </span>
            </div>
            <p className="mt-0.5 text-[0.72rem] text-[#A89E8E]">
              {activeScene.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Scene Switcher + Volume Control */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Choose nature soundscape"
            className="inline-flex border border-[#2E2720] bg-[#14110F]"
          >
            {SCENES.map((scene) => {
              const isSelected = scene.id === sceneId;
              return (
                <button
                  key={scene.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectScene(scene.id)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 px-3 py-1.5 text-[0.72rem] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#29221A] font-semibold text-[#D4B26A]'
                      : 'text-[#A89E8E] hover:text-[#F7F2E8]'
                  }`}
                >
                  {scene.id === 'rain' ? (
                    <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Trees className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{scene.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? 'Unmute soundscape' : 'Mute soundscape'}
              className="flex h-8 w-8 items-center justify-center border border-[#2E2720] bg-[#14110F] text-[#C9BFA9] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <label className="flex items-center">
              <span className="sr-only">Soundscape volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const next = parseFloat(e.target.value);
                  setVolume(next);
                  if (next > 0 && isMuted) setIsMuted(false);
                }}
                className="h-1 w-20 cursor-pointer appearance-none bg-[#342C24] accent-[#D4B26A]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Subtle 60-Second Loop Progress Hairline */}
      <div
        className="mt-3 h-[2px] w-full bg-[#26201A]"
        aria-hidden="true"
      >
        <div
          className="h-full bg-[#D4B26A] transition-[width] duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {playbackError && (
        <p className="mt-2 text-xs text-[#E7B6A0]" role="status">
          {playbackError}
        </p>
      )}
    </div>
  );
}
