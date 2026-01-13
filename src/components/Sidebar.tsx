"use client";

import Image from "next/image";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { usePlaylist } from "@/context/PlaylistContext";
import CreateModal from "./CreateModal";

export default function Sidebar() {
  const [showModal, setShowModal] = useState(false);
  const [modalTab, setModalTab] = useState<"mp3" | "playlist">("mp3");
  const { playlists } = usePlaylist();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <aside className="w-60 fixed left-0 top-0 h-screen border border-transparent border-r-border px-5 py-4 shrink-0 bg-black z-40">
      <header className="mt-1 mb-4">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => router.push("/")}
          >
            <Image
              src="/logo-white.png"
              alt="Logo"
              width={32}
              height={32}
              priority
            />
            <span className="font-medium text-xl">remp3</span>
          </div>
        </div>
      </header>
      <h2
        onClick={() => {
          setModalTab("mp3");
          setShowModal(true);
        }}
        className="cursor-pointer flex items-center gap-1 text-lg font-medium text-black bg-primary hover:bg-primary/80 w-fit mb-4 px-4 h-12 rounded-xl transition-colors"
      >
        <PlusIcon className="-ml-1.5 w-5.5" /> New
      </h2>
      <ul className="flex flex-col gap-1 mb-1">
        <li
          onClick={() => router.push("/")}
          className={`cursor-pointer px-3 pt-2 pb-1 rounded-xl transition-colors ${
            pathname === "/" ? "bg-secondary" : "hover:bg-hover"
          }`}
        >
          <Image
            src="/icons/home.svg"
            alt="Home"
            width={20}
            height={20}
            className="inline-block mr-2 mb-1.5"
          />
          Library
        </li>
      </ul>

      <div className="mb-2 px-3 pt-2 pb-1 flex justify-between items-center">
        <span className="flex items-center gap-2">
          <Image
            src="/icons/library.svg"
            alt="Library"
            width={20}
            height={20}
            className="inline-block mb-0.5"
          />
          Playlists
        </span>
        <PlusIcon
          width={16}
          className="cursor-pointer"
          onClick={() => {
            setModalTab("playlist");
            setShowModal(true);
          }}
        />
      </div>

      <ul className="flex flex-col gap-1 overflow-y-auto max-h-[calc(100vh-250px)]">
        {playlists.length !== 0 &&
          playlists.map((playlist) => (
            <li
              key={playlist.id}
              onClick={() => router.push(`/playlist/${playlist.id}`)}
              className={`cursor-pointer px-3 py-1 rounded-xl text-sm truncate transition-colors flex items-center gap-3 ${
                pathname === `/playlist/${playlist.id}`
                  ? "bg-secondary"
                  : "hover:bg-hover"
              }`}
            >
              <div className="w-8 h-8 rounded-md bg-secondary shrink-0 overflow-hidden">
                {playlist.image ? (
                  <img
                    src={playlist.image}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted">
                    <Image
                      src="/icons/library.svg"
                      alt="Playlist"
                      width={12}
                      height={12}
                      className="opacity-50"
                    />
                  </div>
                )}
              </div>
              {playlist.name}
            </li>
          ))}
      </ul>

      {showModal && (
        <CreateModal
          onClose={() => setShowModal(false)}
          initialTab={modalTab}
        />
      )}
    </aside>
  );
}
