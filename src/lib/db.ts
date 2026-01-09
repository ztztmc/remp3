import Dexie, { Table } from "dexie";

export type StoredTrack = {
  id?: number;
  file: Blob;
  title: string;
  artist: string;
  cover?: Blob;
};

class MusicDB extends Dexie {
  tracks!: Table<StoredTrack, number>;

  constructor() {
    super("music-db");
    this.version(1).stores({
      tracks: "++id, title, artist",
    });
  }
}

export const db = new MusicDB();
