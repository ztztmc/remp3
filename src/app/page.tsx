"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { Music, Play, MoreHorizontal, Trash2 } from "lucide-react";
import { useAudio } from "@/context/AudioProvider";
import { usePlaylist } from "@/context/PlaylistContext";
import SongDropZone from "@/components/SongDropZone";

export default function Home() {
  const {
    playTrack,
    playTrackInQueue,
    deleteTrack,
    addTracks,
    setQueue,
    allTracks,
    isLoading,
    error: playerError,
  } = useAudio();
  const { playlists, addSongToPlaylist } = usePlaylist();
  const handleAddTracks = async (files: FileList) => {
    await addTracks(files);
  };

  const menuRef = useRef<HTMLDivElement>(null);
  const [menuState, setMenuState] = useState<{
    trackId: number;
    x: number;
    y: number;
    mode: "cursor" | "button";
    showSubmenu: boolean;
  } | null>(null);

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-188px)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-neutral-600 border-t-neutral-300 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (allTracks.length > 0) {
    return (
      <div className="py-4">
        <div
          className="grid gap-5"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(160px, 160px))",
          }}
        >
          {allTracks.map((track) => (
            <div
              key={track.id}
              onClick={() => {
                playTrackInQueue(track, allTracks);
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
              className="relative group cursor-pointer w-40"
            >
              <div className="relative w-40 h-40 rounded-xl overflow-hidden bg-secondary/75 mb-2">
                {track.cover ? (
                  <img
                    src={track.cover}
                    alt={track.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music className="w-10 h-10 text-muted" />
                  </div>
                )}

                <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity" />

                <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-foreground border border-border flex items-center justify-center shadow">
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
                      showSubmenu: false,
                    });
                  }}
                >
                  <div className="w-8 h-8 rounded-full bg-foreground border border-border flex items-center justify-center">
                    <MoreHorizontal className="w-4 h-4 text-neutral-200" />
                  </div>
                </div>
              </div>

              <p className="text-sm text-neutral-200 truncate">{track.title}</p>

              <p className="text-xs text-muted truncate">{track.artist}</p>
            </div>
          ))}
        </div>

        {menuState && (
          <div
            ref={menuRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              left: menuState.x,
              top: menuState.y,
              transform:
                menuState.mode === "button" ? "translate(-20%, -30%)" : "none",
            }}
            className="z-50 w-44 p-1 rounded-xl bg-foreground border border-border shadow-lg"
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
                  playlists.map((p) => (
                    <button
                      key={p.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        addSongToPlaylist(p.id, menuState.trackId);
                        setMenuState(null);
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
                deleteTrack(menuState.trackId);
                setMenuState(null);
              }}
              className="cursor-pointer w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-950"
            >
              <Trash2 className="w-[17.5px] h-[17.5px]" />
              Delete
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-188px)]">
      <SongDropZone
        onFilesAdded={handleAddTracks}
        error={playerError}
        className="w-full max-w-113"
      >
        <div className="text-muted px-10 py-8 mb-4 border-2 border-dashed border-border rounded-3xl pointer-events-none bg-black/20 hover:bg-black/40 transition-colors">
          Drag and drop audio files here or{" "}
          <span className="underline underline-offset-2">
            click to select files
          </span>
        </div>
      </SongDropZone>

      <div className="flex gap-3 px-5 py-4 rounded-3xl max-w-113 bg-foreground border border-border pointer-events-auto">
        <Image
          src="/icons/shield.svg"
          alt="Shield icon"
          width={40}
          height={40}
          className="inline-block -mr-px"
        />
        <div className="max-w-90">
          <h2>Your files never leave your device</h2>
          <p className="text-sm text-muted">
            Audio files are processed locally and never uploaded to any server.
            You can remove them anytime.
          </p>
        </div>
      </div>
    </div>
  );
}
