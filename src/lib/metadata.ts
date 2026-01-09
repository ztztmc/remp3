import * as mm from "music-metadata-browser";

const extractMetadata = async (file: File) => {
  try {
    const metadata = await mm.parseBlob(file);

    const title =
      metadata.common.title ??
      file.name.replace(/\.[^/.]+$/, "");

    const artist =
      metadata.common.artist ??
      "Unknown artist";

    let cover: string | undefined;

    if (metadata.common.picture?.[0]) {
      const picture = metadata.common.picture[0];
      cover = URL.createObjectURL(
        new Blob([new Uint8Array(picture.data)], { type: picture.format })
      );
    }

    return { title, artist, cover };
  } catch {
    return {
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: "Unknown artist",
    };
  }
};

export { extractMetadata };
