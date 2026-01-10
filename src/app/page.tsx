"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { extractMetadata } from "@/lib/metadata";
import { db } from "@/lib/db";
import { FastAverageColor } from "fast-average-color";
import {
  CircleAlert,
  Music,
  Play,
  MoreHorizontal,
  Trash2,
  Pause,
  SkipForward,
  SkipBack,
} from "lucide-react";
import WaveTimeline from "@/components/WaveTimeline";

type AudioTrack = {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover?: string;
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [menuState, setMenuState] = useState<{
    trackId: number;
    x: number;
    y: number;
    mode: "cursor" | "button";
  } | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [theme, setTheme] = useState({
    primary: "#8b5cf6",
    secondary: "#1f2937",
    contrast: "#ffffff",
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const fac = new FastAverageColor();

  useEffect(() => {
    loadTracksFromDB();
  }, []);

  useEffect(() => {
    const close = () => setMenuState(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const update = () => {
      setProgress(audio.currentTime / audio.duration || 0);
    };

    audio.addEventListener("timeupdate", update);
    audio.addEventListener("ended", playNext);

    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("ended", playNext);
    };
  }, [currentIndex, tracks]);

  useEffect(() => {
    if (currentIndex === null || !tracks[currentIndex]?.cover) return;

    fac.getColorAsync(tracks[currentIndex].cover!).then((c) => {
      setTheme({
        primary: c.rgba,
        secondary: `rgba(${c.value[0]},${c.value[1]},${c.value[2]},0.25)`,
        contrast: c.isDark ? "#fff" : "#000",
      });
    });
  }, [currentIndex]);

  const loadTracksFromDB = async () => {
    setIsLoading(true);

    const storedTracks = await db.tracks.toArray();

    const hydratedTracks: AudioTrack[] = storedTracks.map((track) => ({
      id: track.id!,
      title: track.title,
      artist: track.artist,
      url: URL.createObjectURL(track.file),
      cover: track.cover ? URL.createObjectURL(track.cover) : undefined,
    }));

    setTracks(hydratedTracks);
    setIsLoading(false);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;

    let hasInvalid = false;

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("audio/")) {
        hasInvalid = true;
        continue;
      }

      const { title, artist, cover } = await extractMetadata(file);

      await db.tracks.add({
        file,
        title,
        artist,
        cover: cover ? await fetch(cover).then((r) => r.blob()) : undefined,
      });
    }

    await loadTracksFromDB();

    if (hasInvalid) setError("Audio files only");
  };

  const deleteTrack = async (trackId: number) => {
    const index = tracks.findIndex((t) => t.id === trackId);
    if (index === -1) return;

    const track = tracks[index];

    URL.revokeObjectURL(track.url);
    if (track.cover) URL.revokeObjectURL(track.cover);

    if (currentIndex === index) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      setCurrentIndex(null);
      setIsPlaying(false);
      setProgress(0);
    }

    await db.tracks.delete(trackId);

    setTracks((prev) => prev.filter((t) => t.id !== trackId));
  };

  const playTrack = (track: AudioTrack) => {
    const index = tracks.findIndex((t) => t.id === track.id);
    if (index === -1 || !audioRef.current) return;

    audioRef.current.src = track.url;
    audioRef.current.play();

    setCurrentIndex(index);
    setIsPlaying(true);
  };

  const playNext = () => {
    if (currentIndex === null) return;
    const next = (currentIndex + 1) % tracks.length;
    playTrack(tracks[next]);
  };

  const playPrev = () => {
    if (currentIndex === null) return;
    const prev = (currentIndex - 1 + tracks.length) % tracks.length;
    playTrack(tracks[prev]);
  };

  const handleSeek = (value: number) => {
    if (!audioRef.current || !audioRef.current.duration) return;
    const time = (value / 100) * audioRef.current.duration;
    audioRef.current.currentTime = time;
    setProgress(value / 100);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDraggingFile(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDraggingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    dragCounter.current = 0;
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const openFileDialog = () => {
    inputRef.current?.click();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-neutral-600 border-t-neutral-300 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (tracks.length > 0) {
    return (
      <div className="py-4">
        <h1 className="font-medium text-xl mb-4 text-neutral-200">
          Recently Added
        </h1>

        <div
          className="grid gap-6"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(160px, 160px))",
          }}
        >
          {tracks.map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track)}
              onContextMenu={(e) => {
                e.preventDefault();
                setMenuState({
                  trackId: track.id,
                  x: e.clientX,
                  y: e.clientY,
                  mode: "cursor",
                });
              }}
              className="relative group cursor-pointer w-40"
            >
              <div className="relative w-40 h-40 rounded-3xl overflow-hidden bg-[#37393B]/50 mb-2">
                {track.cover ? (
                  <img
                    src={track.cover}
                    alt={track.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music className="w-10 h-10 text-neutral-400" />
                  </div>
                )}

                <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity" />

                <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-[#37393B] flex items-center justify-center shadow">
                    <Play fill="currentColor" className="w-4 h-4 ml-px" />
                  </div>
                </div>

                <div
                  className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();

                    setMenuState({
                      trackId: track.id,
                      x: rect.right,
                      y: rect.bottom,
                      mode: "button",
                    });
                  }}
                >
                  <div className="w-8 h-8 rounded-full bg-[#37393B] flex items-center justify-center">
                    <MoreHorizontal className="w-4 h-4 text-neutral-200" />
                  </div>
                </div>
              </div>

              <p className="text-sm text-neutral-200 truncate">{track.title}</p>

              <p className="text-xs text-neutral-400 truncate">
                {track.artist}
              </p>
            </div>
          ))}
        </div>

        {menuState && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              left: menuState.x,
              top: menuState.y,
              transform:
                menuState.mode === "button" ? "translate(-20%, -30%)" : "none",
            }}
            className="z-999 w-41 rounded-xl bg-[#232425] shadow-lg overflow-hidden"
          >
            <button className="cursor-pointer w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-neutral-300 hover:bg-[#323335] transition-colors">
              <Image
                src="/icons/edit.svg"
                alt="Edit icon"
                width={17}
                height={17}
                className="inline-block mr-0.5"
              />
              Edit
            </button>

            <button className="cursor-pointer w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-neutral-300 hover:bg-[#323335] transition-colors">
              <Image
                src="/icons/playlist-add.svg"
                alt="Playlist add icon"
                width={20}
                height={20}
                className="inline-block -mr-px"
              />
              Add to playlist
              <Image
                src="/icons/arrow-right.svg"
                alt="Right arrow icon"
                width={20}
                height={20}
                className="inline-block -mr-1"
              />
            </button>

            <button
              onClick={() => deleteTrack(menuState.trackId)}
              className="cursor-pointer w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-400 hover:bg-red-600/25 transition-colors"
            >
              <Trash2 className="w-[17.5px] h-[17.5px]" />
              Delete
            </button>
          </div>
        )}

        <h1 className="font-medium text-xl mb-4 text-neutral-200 mt-4">
          Playlists
        </h1>
        <p className="text-sm text-neutral-400 -mt-2">
          You have not created any playlists yet.
        </p>

        {currentIndex !== null && tracks[currentIndex] && (
          <div className="fixed bottom-5 left-60 right-5 h-25 bg-[#202020] rounded-3xl shadow-xl flex items-center px-5 gap-6">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#37393B]">
              {tracks[currentIndex].cover ? (
                <img
                  src={tracks[currentIndex].cover}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Music className="w-6 h-6 text-white/60" />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <p className="font-medium truncate">
                {tracks[currentIndex].title}
              </p>
              <p className="text-sm text-neutral-400 truncate">
                {tracks[currentIndex].artist}
              </p>
            </div>

            <div className="flex items-center gap-6 mx-auto">
              <button onClick={playPrev} className="cursor-pointer">
                <Image
                  src="/icons/skip-previous.svg"
                  alt="Skip previous icon"
                  width={40}
                  height={40}
                  className="inline-block -mr-px"
                />
              </button>

              <button
                onClick={() => {
                  if (!audioRef.current) return;
                  if (isPlaying) {
                    audioRef.current.pause();
                    setIsPlaying(false);
                  } else {
                    audioRef.current.play();
                    setIsPlaying(true);
                  }
                }}
                className="cursor-pointer w-16 h-16 rounded-2xl bg-neutral-700 hover:bg-neutral-700/80 flex items-center justify-center transition-colors"
              >
                {isPlaying ? (
                  <Pause fill="currentColor" />
                ) : (
                  <Play fill="currentColor" />
                )}
              </button>

              <button onClick={playNext} className="cursor-pointer">
                <Image
                  src="/icons/skip-next.svg"
                  alt="Skip next icon"
                  width={40}
                  height={40}
                  className="inline-block -mr-px"
                />
              </button>
            </div>

            <div className="w-80">
              <WaveTimeline
                progress={progress}
                isPlaying={isPlaying}
                onSeek={handleSeek}
              />
            </div>
          </div>
        )}

        <audio ref={audioRef} />
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      className="flex flex-col items-center justify-center h-[calc(100vh-80px)]"
    >
      <div
        className={`text-neutral-400 px-10 py-8 mb-4 border-2 border-dashed border-neutral-700 rounded-3xl
        ${
          isDraggingFile
            ? "bg-neutral-800"
            : "bg-transparent border-neutral-700"
        }`}
      >
        Drag and drop audio files here or{" "}
        <span
          onClick={openFileDialog}
          className="cursor-pointer text-neutral-300 underline underline-offset-2"
        >
          click to select files
        </span>
        {error && (
          <p className="mt-2 text-sm text-center rounded-full bg-red-950 text-red-400 px-4 py-2">
            <CircleAlert className="inline mb-0.5 mr-2 w-5" />
            {error}
          </p>
        )}
      </div>

      <div className="flex gap-3 px-5 py-4 rounded-3xl max-w-112.5 bg-neutral-800">
        <Image
          src="/icons/shield.svg"
          alt="Shield icon"
          width={40}
          height={40}
          className="inline-block -mr-px"
        />
        <div className="max-w-90">
          <h2>Your files never leave your device</h2>
          <p className="text-sm text-neutral-400">
            Audio files are processed locally and never uploaded to any server.
            You can remove them anytime.
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
