import Dexie, { Table } from "dexie";

export type StoredTrack = {
  id?: number;
  file: Blob;
  title: string;
  artist: string;
  cover?: Blob;
};

export type StoredPlaylist = {
    id?: number;
    name: string;
    image?: Blob;
    songs: number[]; // Array of track IDs
};

class MusicDB extends Dexie {
  tracks!: Table<StoredTrack, number>;
  playlists!: Table<StoredPlaylist, number>;

  constructor() {
    super("music-db");
    this.version(1).stores({
      tracks: "++id, title, artist",
    });
    this.version(2).stores({
        playlists: "++id, name",
    });
  }
}

export const db = new MusicDB();
