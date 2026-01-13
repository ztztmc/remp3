import Image from "next/image";

export default function Searchbar() {
  return (
    <div className="border border-border rounded-xl w-fit pl-4 pr-2 py-2">
      <Image
        src="/icons/search.svg"
        alt="Search"
        width={16}
        height={16}
        className="inline-block mr-2 mb-0.5 opacity-80"
      />
      <input
        type="text"
        placeholder="Search songs and playlists"
        className="focus:outline-none focus:ring-0 w-48"
      />
    </div>
  );
}
