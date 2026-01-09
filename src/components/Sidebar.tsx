import Image from "next/image";
import { ChevronDown, PlusIcon } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-60 fixed left-0 top-0 h-screen px-7 py-5 shrink-0">
      <header className="mt-1 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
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
      <h2 className="cursor-pointer flex items-center gap-2 text-lg font-semibold bg-[#37393B] hover:bg-[#37393B]/80 w-fit mb-4 px-6 py-4 rounded-3xl transition-colors">
        <PlusIcon className="-ml-1.5 mb-0.5" /> New
      </h2>
      <ul className="flex flex-col gap-1">
        <li className="cursor-pointer bg-[#37393B] px-3 pt-2 pb-1 rounded-full">
          <Image
            src="/icons/home.svg"
            alt="Home"
            width={20}
            height={20}
            className="inline-block mr-2 mb-1.5"
          />
          Home
        </li>
        <li className="cursor-pointer flex justify-between hover:bg-[#37393B]/50 px-3 pt-2 pb-1 rounded-full transition-colors">
          <div>
            <Image
              src="/icons/library.svg"
              alt="Library"
              width={20}
              height={20}
              className="inline-block mr-2 mb-1.5"
            />
            Playlists
          </div>
          <div className="flex gap-1">
            <PlusIcon width={21} />
            <ChevronDown />
          </div>
        </li>
      </ul>
    </aside>
  );
}
