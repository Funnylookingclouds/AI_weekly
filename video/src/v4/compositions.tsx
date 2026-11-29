import React from "react";
import { EpisodePlayer, episodeLength } from "./Episode";
import { S01E03 } from "./episodes/s01e03";

export const S01E03_LEN = episodeLength(S01E03);
export const PagesandEpisode: React.FC = () => <EpisodePlayer ep={S01E03} />;
