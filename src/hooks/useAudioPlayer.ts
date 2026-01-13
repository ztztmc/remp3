import { useState, useRef, useEffect, useCallback } from "react";
import { db } from "@/lib/db";
import { extractMetadata } from "@/lib/metadata";

export type AudioTrack = {
    id: number;
    title: string;
    artist: string;
    url: string;
    cover?: string;
};

export function useAudioPlayer() {
    const [isLoading, setIsLoading] = useState(true);
    const [tracks, setTracks] = useState<AudioTrack[]>([]);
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

        setTracks(hydratedTracks);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadTracksFromDB();
    }, [loadTracksFromDB]);

    const playNext = useCallback(() => {
        if (currentIndex === null) return;
        const next = (currentIndex + 1) % tracks.length;
        const nextTrack = tracks[next];
        if (audioRef.current) {
            audioRef.current.src = nextTrack.url;
            audioRef.current.play();
            setCurrentIndex(next);
            setIsPlaying(true);
        }
    }, [currentIndex, tracks]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const update = () => {
            setProgress(audio.currentTime / audio.duration || 0);
        };

        const onLoadedMetadata = () => {
            setDuration(audio.duration);
        };

        audio.addEventListener("timeupdate", update);
        audio.addEventListener("loadedmetadata", onLoadedMetadata);
        audio.addEventListener("ended", playNext);

        return () => {
            audio.removeEventListener("timeupdate", update);
            audio.removeEventListener("loadedmetadata", onLoadedMetadata);
            audio.removeEventListener("ended", playNext);
        };
    }, [currentIndex, tracks, playNext]);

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

    const playTrack = (track: AudioTrack) => {
        const index = tracks.findIndex((t) => t.id === track.id);
        if (index === -1 || !audioRef.current) return;

        audioRef.current.src = track.url;
        audioRef.current.play();

        setCurrentIndex(index);
        setIsPlaying(true);
    };

    const playPrev = () => {
        if (currentIndex === null) return;
        const prev = (currentIndex - 1 + tracks.length) % tracks.length;
        playTrack(tracks[prev]);
    };

    const togglePlayPause = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play();
            setIsPlaying(true);
        }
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

    const addTracks = async (files: FileList | null) => {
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
    };

    const handleSeek = (value: number) => {
        if (!audioRef.current || !audioRef.current.duration) return;
        const time = (value / 100) * audioRef.current.duration;
        audioRef.current.currentTime = time;
        setProgress(value / 100);
    };

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return {
        tracks,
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
        playNext,
        playPrev,
        togglePlayPause,
        deleteTrack,
        addTracks,
        handleSeek,
        formatTime,
        setIsMuted,
        setVolume,
        setError
    };
}
