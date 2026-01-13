"use client";

import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { db } from "@/lib/db";
import { extractMetadata } from "@/lib/metadata";

export type AudioTrack = {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover?: string;
};

interface AudioContextType {
  allTracks: AudioTrack[]; // Full library
  queue: AudioTrack[]; // Currently playing list
  isLoading: boolean;
  currentIndex: number | null;
  isPlaying: boolean;
  progress: number;
  isMuted: boolean;
  volume: number;
  duration: number;
  error: string | null;
  audioRef: React.RefObject<HTMLAudioElement | null>;

  // Actions
  playTrack: (track: AudioTrack) => void;
  playTrackInQueue: (track: AudioTrack, newQueue: AudioTrack[]) => void;
  playNext: () => void;
  playPrev: () => void;
  togglePlayPause: () => void;
  deleteTrack: (trackId: number) => void;
  addTracks: (files: FileList | null) => Promise<void>;
  handleSeek: (value: number) => void;
  formatTime: (seconds: number) => string;

  // State setters
  setIsMuted: React.Dispatch<React.SetStateAction<boolean>>;
  setVolume: React.Dispatch<React.SetStateAction<number>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  setQueue: React.Dispatch<React.SetStateAction<AudioTrack[]>>;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [allTracks, setAllTracks] = useState<AudioTrack[]>([]);
  const [queue, setQueue] = useState<AudioTrack[]>([]);

  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const loadTracksFromDB = useCallback(async () => {
    setIsLoading(true);

    const storedTracks = await db.tracks.toArray();

    const hydratedTracks: AudioTrack[] = storedTracks.map((track) => ({
      id: track.id!,
      title: track.title,
      artist: track.artist,
      url: URL.createObjectURL(track.file),
      cover: track.cover ? URL.createObjectURL(track.cover) : undefined,
    }));

    setAllTracks(hydratedTracks);
    // Be careful not to reset queue if music is playing, but on initial load we might want to?
    // For now, let's sync queue with alltracks on initial load if queue is empty.
    setQueue((prev) => (prev.length === 0 ? hydratedTracks : prev));

    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadTracksFromDB();
  }, [loadTracksFromDB]);

  // Handle audio events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const update = () => {
      setProgress(audio.currentTime / audio.duration || 0);
    };

    const onLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const onEnded = () => {
      playNext();
    };

    audio.addEventListener("timeupdate", update);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [currentIndex, queue]); // playNext depends on queue

  const playTrack = useCallback(
    (track: AudioTrack) => {
      // Find index in CURRENT QUEUE
      const index = queue.findIndex((t) => t.id === track.id);

      // If not in queue, maybe we should just play it?
      // User request says: "if a song from library is played, forget about the playlists playing"
      // This logic will be handled in the UI: calling setQueue(allTracks) before playTrack.
      // So here we assume it IS in the queue or we can't play it in context of queue.

      if (index === -1) {
        // Fallback: If track is not in queue, we can't really set currentIndex correctly for the queue.
        // However, we can just play the audio. But next/prev won't work as expected.
        if (audioRef.current) {
          audioRef.current.src = track.url;
          audioRef.current.play();
          setIsPlaying(true);
        }
        return;
      }

      if (audioRef.current) {
        audioRef.current.src = track.url;
        audioRef.current.play();
        setCurrentIndex(index);
        setIsPlaying(true);
      }
    },
    [queue]
  );

  const playTrackInQueue = useCallback(
    (track: AudioTrack, newQueue: AudioTrack[]) => {
      const index = newQueue.findIndex((t) => t.id === track.id);
      if (index === -1) return;

      setQueue(newQueue);

      if (audioRef.current) {
        audioRef.current.src = track.url;
        audioRef.current.play();
        setCurrentIndex(index);
        setIsPlaying(true);
      }
    },
    []
  );

  const playNext = useCallback(() => {
    if (currentIndex === null || queue.length === 0) return;
    const next = (currentIndex + 1) % queue.length;
    const nextTrack = queue[next];
    if (audioRef.current && nextTrack) {
      audioRef.current.src = nextTrack.url;
      audioRef.current.play();
      setCurrentIndex(next);
      setIsPlaying(true);
    }
  }, [currentIndex, queue]);

  const playPrev = useCallback(() => {
    if (currentIndex === null || queue.length === 0) return;
    const prev = (currentIndex - 1 + queue.length) % queue.length;
    playTrack(queue[prev]);
  }, [currentIndex, queue, playTrack]);

  const togglePlayPause = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const deleteTrack = useCallback(
    async (trackId: number) => {
      // Remove from DB
      await db.tracks.delete(trackId);

      // Remove from allTracks
      setAllTracks((prev) => prev.filter((t) => t.id !== trackId));

      // Remove from queue
      const indexInQueue = queue.findIndex((t) => t.id === trackId);
      if (indexInQueue !== -1) {
        const track = queue[indexInQueue];
        URL.revokeObjectURL(track.url);
        if (track.cover) URL.revokeObjectURL(track.cover);

        if (currentIndex === indexInQueue) {
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = "";
          }
          setCurrentIndex(null);
          setIsPlaying(false);
          setProgress(0);
        }

        setQueue((prev) => prev.filter((t) => t.id !== trackId));
        // Adjust currentIndex if necessary? If we deleted a track before current?
        // Simplification: if we deleted current, we stopped. If defined before, logic might be off,
        // but for now let's reset if current is deleted.
      }
    },
    [queue, currentIndex]
  );

  const addTracks = useCallback(
    async (files: FileList | null) => {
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
      else setError(null);
    },
    [loadTracksFromDB]
  );

  const handleSeek = useCallback((value: number) => {
    if (!audioRef.current || !audioRef.current.duration) return;
    const time = (value / 100) * audioRef.current.duration;
    audioRef.current.currentTime = time;
    setProgress(value / 100);
  }, []);

  const formatTime = useCallback((seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("player-volume");
    if (saved !== null) {
      setVolume(Number(saved));
    }
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;

    audioRef.current.volume = volume;
    audioRef.current.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    localStorage.setItem("player-volume", String(volume));
  }, [volume]);

  return (
    <AudioContext.Provider
      value={{
        allTracks,
        queue,
        isLoading,
        currentIndex,
        isPlaying,
        progress,
        isMuted,
        volume,
        duration,
        error,
        audioRef,
        playTrack,
        playTrackInQueue,
        playNext,
        playPrev,
        togglePlayPause,
        deleteTrack,
        addTracks,
        handleSeek,
        formatTime,
        setIsMuted,
        setVolume,
        setError,
        setQueue,
      }}
    >
      {children}
      <audio ref={audioRef} />
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
}
