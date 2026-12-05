import React from "react";
import { EpisodePlayer, episodeLength } from "./Episode";
import { S01E03 } from "./episodes/s01e03";
import { S01E01 } from "./episodes/s01e01";
import { DUMB01 } from "./episodes/dumb01";

export const S01E03_LEN = episodeLength(S01E03);
export const S01E01_LEN = episodeLength(S01E01);
export const PagesandEpisode: React.FC = () => <EpisodePlayer ep={S01E03} />;
export const PagesandS01E01: React.FC = () => <EpisodePlayer ep={S01E01} />;
export const DUMB01_LEN = episodeLength(DUMB01);
export const PagesandDumb01: React.FC = () => <EpisodePlayer ep={DUMB01} />;
