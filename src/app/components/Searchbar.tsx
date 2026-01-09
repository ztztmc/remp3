import Image from "next/image";

export default function Searchbar() {
  return (
    <div className="bg-[#37393B]/50 rounded-full w-fit pl-4 py-3">
      <Image
        src="/icons/search.svg"
        alt="Search"
        width={20}
        height={20}
        className="inline-block mr-2 mb-0.5 opacity-80"
      />
      <input
        type="text"
        placeholder="Search songs and playlists"
        className="focus:outline-none focus:ring-0"
      />
    </div>
  );
}
