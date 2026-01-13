"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Play, Trash2, Music, MoreHorizontal } from "lucide-react";
import { usePlaylist } from "@/context/PlaylistContext";
import { useAudio } from "@/context/AudioProvider";
import { db } from "@/lib/db";

export default function PlaylistPage() {
  const params = useParams();
  const router = useRouter();
  const {
    playlists,
    removePlaylist,
    removeSongFromPlaylist,
    addSongToPlaylist,
  } = usePlaylist();
  const { playTrack, playTrackInQueue, setQueue, deleteTrack } = useAudio();

  const playlistId = Number(
    Array.isArray(params.id) ? params.id[0] : params.id
  );
  const playlist = playlists.find((p) => p.id === playlistId);

  const [playlistTracks, setPlaylistTracks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [menuState, setMenuState] = useState<{
    trackId: number;
    x: number;
    y: number;
    mode: "cursor" | "button";
    showSubmenu: boolean;
  } | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuState &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuState(null);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [menuState]);

  useEffect(() => {
    if (!playlist) {
      setIsLoading(false);
      return;
    }

    const loadTracks = async () => {
      setIsLoading(true);
      const stored = await db.tracks.bulkGet(playlist.songs);
      const validStored = stored.filter((t): t is NonNullable<typeof t> => !!t);

      const hydrated = validStored.map((track) => ({
        id: track.id!,
        title: track.title,
        artist: track.artist,
        url: URL.createObjectURL(track.file),
        cover: track.cover ? URL.createObjectURL(track.cover) : undefined,
      }));

      setPlaylistTracks(hydrated);
      setIsLoading(false);
    };

    loadTracks();
  }, [playlist, playlist?.songs]);

  const handlePlayPlaylist = () => {
    if (playlistTracks.length === 0) return;
    playTrackInQueue(playlistTracks[0], playlistTracks);
  };

  const handleDeletePlaylist = async () => {
    await removePlaylist(playlistId);
    router.push("/");
  };

  if (!playlist) {
    if (playlists.length > 0 && !playlists.find((p) => p.id === playlistId)) {
      return (
        <div className="p-10 text-center text-muted">Playlist not found</div>
      );
    }
    return <div className="p-10 text-center text-muted">Loading...</div>;
  }

  return (
    <div className="py-4">
      <div className="flex flex-col gap-8">
        <div className="flex items-end gap-6">
          <div className="w-52 h-52 bg-secondary rounded-xl overflow-hidden flex items-center justify-center shrink-0">
            {playlist.image ? (
              <img
                src={playlist.image}
                alt={playlist.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src="/icons/library.svg"
                alt="Playlist"
                width={64}
                height={64}
                className="opacity-20"
              />
            )}
          </div>
          <div className="flex flex-col gap-4 w-full">
            <h1 className="text-6xl font-bold tracking-tight">
              {playlist.name}
            </h1>
            <div className="mt-2 flex items-center gap-4">
              <button
                onClick={handlePlayPlaylist}
                className="cursor-pointer w-14 h-14 rounded-full bg-primary hover:bg-primary/90 text-black flex items-center justify-center transition-colors"
              >
                <Play fill="currentColor" className="ml-1 w-6 h-6" />
              </button>
              <button
                onClick={handleDeletePlaylist}
                className="cursor-pointer w-10 h-10 rounded-full border border-neutral-700 hover:border-red-500 hover:text-red-500 flex items-center justify-center transition-colors"
                title="Delete Playlist"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="text-sm text-muted py-1">
              {playlistTracks.length == 1
                ? "1 track"
                : `${playlistTracks.length} tracks`}
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          {isLoading ? (
            <div className="p-10 text-center text-muted">Loading tracks...</div>
          ) : playlistTracks.length === 0 ? (
            <div className="p-10 text-center text-muted">
              No songs in this playlist
            </div>
          ) : (
            playlistTracks.map((track, index) => (
              <div
                key={track.id}
                onClick={() => {
                  playTrackInQueue(track, playlistTracks);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setMenuState({
                    trackId: track.id,
                    x: e.clientX,
                    y: e.clientY,
                    mode: "cursor",
                    showSubmenu: false,
                  });
                }}
                className="group grid grid-cols-[16px_1fr_1fr] md:grid-cols-[16px_1fr_1fr_40px] gap-4 px-4 py-3 text-sm text-neutral-300 hover:bg-white/5 rounded-lg cursor-pointer transition-colors items-center"
              >
                <span className="text-muted group-hover:text-white tabular-nums">
                  {index + 1}
                </span>
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded bg-secondary shrink-0 overflow-hidden relative">
                    {track.cover ? (
                      <img
                        src={track.cover}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Music size={16} className="text-muted" />
                      </div>
                    )}
                    <div className="hidden group-hover:flex absolute inset-0 bg-black/40 items-center justify-center">
                      <Play
                        size={16}
                        fill="currentColor"
                        className="text-white ml-0.5"
                      />
                    </div>
                  </div>
                  <span className="truncate font-medium text-white">
                    {track.title}
                  </span>
                </div>
                <span className="truncate text-muted group-hover:text-neutral-300">
                  {track.artist}
                </span>
                <span className="text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      setMenuState({
                        trackId: track.id,
                        x: rect.right,
                        y: rect.bottom,
                        mode: "button",
                        showSubmenu: false,
                      });
                    }}
                    className="cursor-pointer p-1 rounded-full hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </span>
              </div>
            ))
          )}

          {menuState && (
            <div
              ref={menuRef}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "fixed",
                left: menuState.x,
                top: menuState.y,
                transform:
                  menuState.mode === "button" ? "translate(-100%, 0)" : "none",
              }}
              className="z-50 w-48 p-1 rounded-xl bg-foreground border border-border shadow-lg"
            >
              <button
                onMouseEnter={() =>
                  setMenuState((prev) =>
                    prev ? { ...prev, showSubmenu: false } : null
                  )
                }
                className="cursor-pointer w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-secondary"
              >
                <Image
                  src="/icons/edit.svg"
                  alt="Edit icon"
                  width={17}
                  height={17}
                  className="inline-block mr-0.5"
                />
                Edit
              </button>

              <div className="relative">
                <button
                  onMouseEnter={() =>
                    setMenuState((prev) =>
                      prev ? { ...prev, showSubmenu: true } : null
                    )
                  }
                  className="cursor-pointer w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-secondary"
                >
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
                    className="inline-block -mr-1 ml-auto"
                  />
                </button>

                {/* Submenu */}
                <div
                  className={`${
                    menuState.showSubmenu ? "block" : "hidden"
                  } absolute left-full top-0 ml-2 w-48 bg-foreground border border-border shadow-xl rounded-xl p-1 max-h-60 overflow-y-auto before:absolute before:-left-4 before:top-0 before:w-6 before:h-full before:bg-transparent z-50`}
                >
                  {playlists.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-muted/50 italic text-center">
                      No playlists
                    </p>
                  ) : (
                    playlists
                      .filter((p) => p.id !== playlistId)
                      .map((p) => (
                        <button
                          key={p.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            const {
                              addSongToPlaylist,
                            } = require("@/context/PlaylistContext");
                            addSongToPlaylist(p.id, menuState.trackId);
                          }}
                          className="w-full text-left cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-secondary truncate"
                        >
                          {p.name}
                        </button>
                      ))
                  )}
                </div>
              </div>

              <button
                onMouseEnter={() =>
                  setMenuState((prev) =>
                    prev ? { ...prev, showSubmenu: false } : null
                  )
                }
                onClick={() => {
                  removeSongFromPlaylist(playlistId, menuState.trackId);
                  setMenuState(null);
                }}
                className="cursor-pointer w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-secondary"
              >
                <Music className="w-[17px] h-[17px] -ml-[1px]" />
                Remove from playlist
              </button>

              <button
                onMouseEnter={() =>
                  setMenuState((prev) =>
                    prev ? { ...prev, showSubmenu: false } : null
                  )
                }
                onClick={() => {
                  if (
                    confirm("Delete this song from your library completely?")
                  ) {
                    deleteTrack(menuState.trackId);
                    setPlaylistTracks((prev) =>
                      prev.filter((t) => t.id !== menuState.trackId)
                    );
                  }
                  setMenuState(null);
                }}
                className="cursor-pointer w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-950"
              >
                <Trash2 className="w-[17.5px] h-[17.5px]" />
                Delete permanently
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
