import data from "../../../../../content/zh/phase6/tracks.json";

export type Track = { id: string; title: string; terms: string[] };
export const tracks: Track[] = Array.isArray(data.tracks)
  ? data.tracks.filter((track): track is Track =>
      typeof track.id === "string" && typeof track.title === "string" && Array.isArray(track.terms)
      && track.terms.every((term) => typeof term === "string"))
  : [];
