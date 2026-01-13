"use client";

import Image from "next/image";
import { Music, Play, Pause, VolumeX, Volume2 } from "lucide-react";
import WaveTimeline from "@/components/player/WaveTimeline";
import VolumeSlider from "@/components/player/VolumeSlider";
import { useAudio } from "@/context/AudioProvider";

export default function PlayerBar() {
  const {
    queue,
    currentIndex,
    isPlaying,
    progress,
    isMuted,
    volume,
    duration,
    playNext,
    playPrev,
    togglePlayPause,
    handleSeek,
    formatTime,
    setIsMuted,
    setVolume,
  } = useAudio();

  if (currentIndex === null || !queue[currentIndex]) return null;

  const currentTrack = queue[currentIndex];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-25 bg-black border border-transparent border-t-border flex items-center px-5 gap-6 z-50">
      <div className="flex items-center gap-5 w-full">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-secondary/75">
          {currentTrack.cover ? (
            <img
              src={currentTrack.cover}
              className="w-full h-full object-cover"
              alt={currentTrack.title}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Music className="w-6 h-6 text-muted" />
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1 min-w-0 gap-2">
          <div className="flex items-center gap-2">
            <div className="w-28 min-w-28 max-w-28">
              <p className="text-sm text-white truncate">
                {currentTrack.title}
              </p>
              <p className="text-xs text-muted truncate">
                {currentTrack.artist}
              </p>
            </div>
            <div className="flex flex-col flex-1 gap-2">
              <div className="flex items-center gap-1 mx-auto">
                <button
                  onClick={playPrev}
                  className="cursor-pointer w-10 h-10 rounded-xl hover:bg-secondary transition-all"
                >
                  <Image
                    src="/icons/skip-previous.svg"
                    alt="Skip previous icon"
                    width={32}
                    height={32}
                    className="inline-block -mr-px"
                  />
                </button>

                <button
                  onClick={togglePlayPause}
                  className="cursor-pointer w-10 h-10 rounded-xl text-black bg-primary hover:bg-primary/80 flex items-center justify-center transition-all"
                >
                  {isPlaying ? (
                    <Pause fill="currentColor" />
                  ) : (
                    <Play fill="currentColor" />
                  )}
                </button>

                <button
                  onClick={playNext}
                  className="cursor-pointer w-10 h-10 rounded-xl hover:bg-secondary transition-all"
                >
                  <Image
                    src="/icons/skip-next.svg"
                    alt="Skip next icon"
                    width={32}
                    height={32}
                    className="inline-block -mr-px"
                  />
                </button>
              </div>

              <div className="w-100 mx-auto flex items-center gap-3">
                <span className="text-xs text-muted font-mono w-10 text-right">
                  {formatTime(progress * duration)}
                </span>
                <div className="flex-1">
                  <WaveTimeline
                    progress={progress}
                    isPlaying={isPlaying}
                    onSeek={handleSeek}
                  />
                </div>
                <span className="text-xs text-muted font-mono w-10">
                  {formatTime(duration)}
                </span>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2 w-48">
              <button
                onClick={() => setIsMuted((m) => !m)}
                className="cursor-pointer text-muted hover:text-white transition"
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>

              <VolumeSlider
                value={volume}
                onChange={(v) => {
                  setVolume(v);
                  if (isMuted && v > 0) setIsMuted(false);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
