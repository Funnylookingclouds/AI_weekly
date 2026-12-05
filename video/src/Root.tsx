import React from "react";
import { Composition, Still } from "remotion";
import { WeeklyShort, DURATION } from "./WeeklyShort";
import { FPS } from "./timing";
import * as B from "./brand/Brand";
import { PresenterProto, PROTO_LEN } from "./proto/Presenter";
import { JokeProto, JOKE_LEN } from "./proto/Joke";
import { HockeyMascots } from "./proto/HockeyMascot";
import { CastSheet, CastTurn, CastLoop } from "./cast/Sheet";
import { CastDemo, CAST_DEMO_LEN } from "./cast/Demo";
import { DocPilotFull, DOC_DURATION } from "./doc/DocPilot";
import { DocSketches, SKETCH_LEN } from "./doc/sketches";
import { DocHistoryFull, HIST_DURATION } from "./doc/DocHistory";
import { V4Proto, V4_LEN } from "./v4/Proto";
import { RigSheet } from "./v4/RigSheet";
import { PagesandEpisode, S01E03_LEN, PagesandS01E01, S01E01_LEN, PagesandDumb01, DUMB01_LEN } from "./v4/compositions";

const V = { fps: FPS, width: 1080, height: 1920 } as const;

export const Root: React.FC = () => (
  <>
    <Composition id="PagesandS01E01" component={PagesandS01E01} durationInFrames={S01E01_LEN} fps={60} width={1080} height={1920} />
    <Composition id="PagesandDumb01" component={PagesandDumb01} durationInFrames={DUMB01_LEN} fps={60} width={1080} height={1920} />
    <Composition id="PagesandS01E03" component={PagesandEpisode} durationInFrames={S01E03_LEN} fps={60} width={1080} height={1920} />
    <Still id="V4Rigs" component={RigSheet} width={2100} height={1500} />
    <Composition id="V4Proto" component={V4Proto} durationInFrames={V4_LEN} fps={60} width={1080} height={1920} />
    <Composition id="DocHistory" component={DocHistoryFull} durationInFrames={HIST_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="DocSketches" component={DocSketches} durationInFrames={SKETCH_LEN} fps={30} width={1920} height={1080} />
    <Composition id="DocPilot" component={DocPilotFull} durationInFrames={DOC_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="WeeklyShort" component={WeeklyShort} durationInFrames={DURATION} {...V} />
    {/* brand proposals (3 s each) */}
    <Composition id="IntroHyperbounce" component={B.IntroHyperbounce} durationInFrames={B.SEG} {...V} />
    <Composition id="IntroWarp" component={B.IntroWarp} durationInFrames={B.INTRO_SEG} {...V} />
    <Composition id="IntroOffTheCharts" component={B.IntroOffTheCharts} durationInFrames={B.SEG} {...V} />
    <Composition id="OutroSmash" component={B.OutroSmash} durationInFrames={B.SEG} {...V} />
    <Composition id="OutroLoading" component={B.OutroLoading} durationInFrames={B.SEG} {...V} />
    <Composition id="OutroKaraoke" component={B.OutroKaraoke} durationInFrames={B.SEG} {...V} />
    <Composition id="ProposalsReel" component={B.ProposalsReel} durationInFrames={B.REEL_LEN} {...V} />
    <Composition id="PresenterProto" component={PresenterProto} durationInFrames={PROTO_LEN} {...V} />
    <Composition id="JokeProto" component={JokeProto} durationInFrames={JOKE_LEN} {...V} />
    <Still id="HockeyMascots" component={HockeyMascots} width={1080} height={720} />
    <Still id="CastSheet" component={CastSheet} width={2600} height={1500} />
    <Still id="CastTurn" component={CastTurn} width={1600} height={1450} />
    <Composition id="CastDemo" component={CastDemo} durationInFrames={CAST_DEMO_LEN} {...V} />
    <Composition id="CastLoop" component={CastLoop} durationInFrames={450} {...V} />
    <Still id="LogoSquare" component={B.LogoSquare} width={1080} height={1080} />
    <Still id="LogoAvatar" component={B.LogoAvatar} width={800} height={800} />
  </>
);
