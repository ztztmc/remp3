"use client";

import { useState, useRef } from "react";
import { X, Image as ImageIcon } from "lucide-react";
import SongDropZone from "@/components/SongDropZone";
import { useAudio } from "@/context/AudioProvider";
import { usePlaylist } from "@/context/PlaylistContext";

interface CreateModalProps {
  onClose: () => void;
  initialTab?: "mp3" | "playlist";
}

export default function CreateModal({
  onClose,
  initialTab = "mp3",
}: CreateModalProps) {
  const [activeTab, setActiveTab] = useState<"mp3" | "playlist">(initialTab);
  const { addTracks } = useAudio();
  const { createPlaylist } = usePlaylist();

  const [playlistName, setPlaylistName] = useState("");
  const [playlistImage, setPlaylistImage] = useState<Blob | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handlePlaylistImage = (files: FileList) => {
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("image/")) {
        setPlaylistImage(file);
        setImagePreview(URL.createObjectURL(file));
      }
    }
  };

  const handleCreatePlaylist = async () => {
    if (!playlistName.trim()) return;
    await createPlaylist(playlistName, playlistImage || undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-[500px] h-[300px] bg-foreground border border-border rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("mp3")}
              className={`text-sm font-medium pb-1 border-b-2 transition-colors ${
                activeTab === "mp3"
                  ? "text-white border-primary"
                  : "cursor-pointer text-muted border-transparent hover:text-white"
              }`}
            >
              Add mp3
            </button>
            <button
              onClick={() => setActiveTab("playlist")}
              className={`text-sm font-medium pb-1 border-b-2 transition-colors ${
                activeTab === "playlist"
                  ? "text-white border-primary"
                  : "cursor-pointer text-muted border-transparent hover:text-white"
              }`}
            >
              Create Playlist
            </button>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer text-muted hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {activeTab === "mp3" ? (
            <div className="h-48">
              <SongDropZone
                onFilesAdded={async (files) => {
                  await addTracks(files);
                  onClose();
                }}
                className="w-full h-full rounded-xl border-2 border-dashed border-neutral-700 hover:border-neutral-500 hover:bg-secondary/20 flex flex-col items-center justify-center gap-2 text-muted hover:text-white transition-all group"
              >
                Drag and drop audio files here or click to select files
              </SongDropZone>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="flex gap-6">
                <div className="shrink-0 group relative w-32 h-32 bg-secondary rounded-xl flex items-center justify-center overflow-hidden cursor-pointer border border-border border-dashed hover:border-solid hover:border-neutral-500 transition-all">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted group-hover:text-white">
                      <ImageIcon size={24} />
                      <span className="text-xs">Add Cover</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) =>
                      e.target.files && handlePlaylistImage(e.target.files)
                    }
                  />
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <label className="text-sm font-medium">Playlist Name</label>
                  <input
                    type="text"
                    value={playlistName}
                    onChange={(e) => setPlaylistName(e.target.value)}
                    placeholder="My Cool Playlist"
                    className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>
              <button
                onClick={handleCreatePlaylist}
                disabled={!playlistName.trim()}
                className="cursor-pointer w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-black font-medium py-3 rounded-xl transition-colors"
              >
                Create Playlist
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
