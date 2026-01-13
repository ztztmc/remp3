"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { db, StoredPlaylist } from "@/lib/db";

export type Playlist = {
  id: number;
  name: string;
  image?: string;
  songs: number[];
};

interface PlaylistContextType {
  playlists: Playlist[];
  createPlaylist: (name: string, image?: Blob) => Promise<void>;
  addSongToPlaylist: (playlistId: number, songId: number) => Promise<void>;
  removePlaylist: (playlistId: number) => Promise<void>;
  removeSongFromPlaylist: (playlistId: number, songId: number) => Promise<void>;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(
  undefined
);

export function PlaylistProvider({ children }: { children: ReactNode }) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  const loadPlaylists = useCallback(async () => {
    const stored = await db.playlists.toArray();
    const hydrated: Playlist[] = stored.map((p) => ({
      id: p.id!,
      name: p.name,
      image: p.image ? URL.createObjectURL(p.image) : undefined,
      songs: p.songs || [],
    }));
    setPlaylists(hydrated);
  }, []);

  useEffect(() => {
    loadPlaylists();
  }, [loadPlaylists]);

  const createPlaylist = useCallback(
    async (name: string, image?: Blob) => {
      await db.playlists.add({
        name,
        image,
        songs: [],
      });
      await loadPlaylists();
    },
    [loadPlaylists]
  );

  const addSongToPlaylist = useCallback(
    async (playlistId: number, songId: number) => {
      const playlist = await db.playlists.get(playlistId);
      if (!playlist) return;

      if (!playlist.songs.includes(songId)) {
        playlist.songs.push(songId);
        await db.playlists.put(playlist);
        await loadPlaylists();
      }
    },
    [loadPlaylists]
  );

  const removePlaylist = useCallback(
    async (playlistId: number) => {
      await db.playlists.delete(playlistId);
      const pl = playlists.find((p) => p.id === playlistId);
      if (pl && pl.image) URL.revokeObjectURL(pl.image);

      await loadPlaylists();
    },
    [playlists, loadPlaylists]
  );

  const removeSongFromPlaylist = useCallback(
    async (playlistId: number, songId: number) => {
      const playlist = await db.playlists.get(playlistId);
      if (!playlist) return;

      const newSongs = playlist.songs.filter((id) => id !== songId);
      if (newSongs.length !== playlist.songs.length) {
        playlist.songs = newSongs;
        await db.playlists.put(playlist);
        await loadPlaylists();
      }
    },
    [loadPlaylists]
  );

  return (
    <PlaylistContext.Provider
      value={{
        playlists,
        createPlaylist,
        addSongToPlaylist,
        removePlaylist,
        removeSongFromPlaylist,
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
}

export function usePlaylist() {
  const context = useContext(PlaylistContext);
  if (!context) {
    throw new Error("usePlaylist must be used within a PlaylistProvider");
  }
  return context;
}
