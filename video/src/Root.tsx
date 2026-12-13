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
import { InkProto, INK_LEN, INK_FPS } from "./ink/InkProto";
import { PetRockInk, PR_LEN, PR_FPS } from "./ink/PetRockInk";
import { VsPixelMountain, VS_LEN, VS_FPS } from "./ink/VsPixelMountain";
import { FirstCar, FC_DURATION } from "./pagesand/FirstCar";
import { ThumbA, ThumbB } from "./pagesand/Thumbs";
import { CarPilot, PILOT_DURATION } from "./pagesand/pilot/CarPilot";
import { CarFull, CarHybrid, PILOT_DURATION as CAR_FULL_DURATION } from "./pagesand/car/CarPilot";
import { ThumbCarA, ThumbCarB } from "./pagesand/car/Thumbs";
import { StickyThumbA, StickyThumbB } from "./pagesand/sticky/StickyThumbs";
import { StickClubStyle } from "./stickclub/StyleFrame";
import { Joke7, JOKE7_DURATION } from "./stickclub/Joke7";
import { StickyMask, MASK_DURATION } from "./pagesand/sticky/StickyMask";
import { StairsPilot, STAIRS_DURATION } from "./stairs/StairsPilot";
import { ConceptSheriff, ConceptDash, ConceptStan } from "./characters/Concepts";
import { FactKidney, FactRoblox, FactSecurity, FactMath, FactRobloxTalk, ROBLOX2_DURATION, KIDNEY_DURATION, ROBLOX_DURATION, SECURITY_DURATION, MATH_DURATION } from "./facts/Facts";
import { SheriffEp1, SHERIFF1_DURATION } from "./characters/SheriffEp1";
import { SheriffEp2, SHERIFF2_DURATION } from "./characters/SheriffEp2";
import { SheriffEp3, SHERIFF3_DURATION } from "./characters/SheriffEp3";
import { TW1Sheriff, TW1Fact, TW1Planet, TW1A_DURATION, TW1B_DURATION, TW1C_DURATION } from "./pilots/TestWeek1";
import { Gulch3D, GULCH3D_DURATION } from "./pilots/Gulch3D";
import { SheriffEp4, SHERIFF4_DURATION } from "./characters/SheriffEp4";
import { SheriffEp5, SHERIFF5_DURATION } from "./characters/SheriffEp5";
import { SheriffEp7, SHERIFF7_DURATION } from "./characters/SheriffEp7";
import { HybridEp7, HYBRID7_DURATION } from "./hybrid/HybridEp7";
import { TickTock1, TICKTOCK1_DURATION } from "./ticktock/TickTock1";
import { TickTock2, TICKTOCK2_DURATION } from "./ticktock/TickTock2";
import { Car3DTest, DURATION_3D } from "./pagesand/car3d/Car3DTest";
import { StickTest, STICK_DURATION } from "./pagesand/car3d/StickTest";
import { StickyPilot, STICKY_PILOT_DURATION } from "./pagesand/sticky/StickyPilot";
import { StickyFull, STICKY_FULL_DURATION } from "./pagesand/sticky/StickyFull";
import { StickyPart2, PART2_DURATION } from "./pagesand/sticky/StickyPart2";
import { ChannelAvatar, ChannelBanner, ChannelWatermark } from "./brand/ChannelArt";

const V = { fps: FPS, width: 1080, height: 1920 } as const;

export const Root: React.FC = () => (
  <>
    <Composition id="VsPixelMountain" component={VsPixelMountain} durationInFrames={VS_LEN} fps={VS_FPS} width={1080} height={1920} />
    <Composition id="PetRockInk" component={PetRockInk} durationInFrames={PR_LEN} fps={PR_FPS} width={1080} height={1920} />
    <Composition id="InkProto" component={InkProto} durationInFrames={INK_LEN} fps={INK_FPS} width={1920} height={1080} />
    <Composition id="V4Proto" component={V4Proto} durationInFrames={V4_LEN} fps={60} width={1080} height={1920} />
    <Still id="PagesandThumbA" component={ThumbA} width={1280} height={720} />
    <Still id="PagesandThumbB" component={ThumbB} width={1280} height={720} />
    <Still id="PagesandCarThumbA" component={ThumbCarA} width={1280} height={720} />
    <Still id="PagesandCarThumbB" component={ThumbCarB} width={1280} height={720} />
    <Composition id="PagesandStickyMask" component={StickyMask} durationInFrames={MASK_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Joke7Chatbots" component={Joke7} durationInFrames={JOKE7_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="StairsPilot" component={StairsPilot} durationInFrames={STAIRS_DURATION} fps={60} width={1080} height={1920} />
    <Still id="ConceptSheriff" component={ConceptSheriff} width={1080} height={1920} />
    <Still id="ConceptDash" component={ConceptDash} width={1080} height={1920} />
    <Still id="ConceptStan" component={ConceptStan} width={1080} height={1920} />
    <Composition id="FactKidney" component={FactKidney} durationInFrames={KIDNEY_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="FactRoblox" component={FactRoblox} durationInFrames={ROBLOX_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="FactSecurity" component={FactSecurity} durationInFrames={SECURITY_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="FactMath" component={FactMath} durationInFrames={MATH_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="FactRobloxTalk" component={FactRobloxTalk} durationInFrames={ROBLOX2_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="SheriffEp1" component={SheriffEp1} durationInFrames={SHERIFF1_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="SheriffEp2" component={SheriffEp2} durationInFrames={SHERIFF2_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="SheriffEp3" component={SheriffEp3} durationInFrames={SHERIFF3_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="TW1Sheriff" component={TW1Sheriff} durationInFrames={TW1A_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="TW1Fact" component={TW1Fact} durationInFrames={TW1B_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="TW1Planet" component={TW1Planet} durationInFrames={TW1C_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="Gulch3D" component={Gulch3D} durationInFrames={GULCH3D_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="SheriffEp4" component={SheriffEp4} durationInFrames={SHERIFF4_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="SheriffEp5" component={SheriffEp5} durationInFrames={SHERIFF5_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="SheriffEp7" component={SheriffEp7} durationInFrames={SHERIFF7_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="HybridEp7" component={HybridEp7} durationInFrames={HYBRID7_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="TickTock1" component={TickTock1} durationInFrames={TICKTOCK1_DURATION} fps={60} width={1080} height={1920} />
    <Composition id="TickTock2" component={TickTock2} durationInFrames={TICKTOCK2_DURATION} fps={60} width={1080} height={1920} />
    <Still id="StickClubStyleA" component={StickClubStyle} width={1080} height={1920} defaultProps={{ variant: 0 }} />
    <Still id="StickClubStyleB" component={StickClubStyle} width={1080} height={1920} defaultProps={{ variant: 1 }} />
    <Still id="PagesandStickyThumbA" component={StickyThumbA} width={1280} height={720} />
    <Still id="PagesandStickyThumbB" component={StickyThumbB} width={1280} height={720} />
    <Composition id="PagesandCarFull" component={CarFull} durationInFrames={CAR_FULL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="PagesandCarHybrid" component={CarHybrid} durationInFrames={CAR_FULL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="PagesandCar3DTest" component={Car3DTest} durationInFrames={DURATION_3D} fps={30} width={1920} height={1080} />
    <Composition id="PagesandStickyFull" component={StickyFull} durationInFrames={STICKY_FULL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="PagesandStickyPart2" component={StickyPart2} durationInFrames={PART2_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="PagesandStickyPilot" component={StickyPilot} durationInFrames={STICKY_PILOT_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="PagesandStickTest" component={StickTest} durationInFrames={STICK_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="PagesandCarPilot" component={CarPilot} durationInFrames={PILOT_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="PagesandFirstCar" component={FirstCar} durationInFrames={FC_DURATION} fps={30} width={1920} height={1080} />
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
    <Still id="ChannelAvatar" component={ChannelAvatar} width={800} height={800} />
    <Still id="ChannelBanner" component={ChannelBanner} width={2560} height={1440} />
    <Still id="ChannelWatermark" component={ChannelWatermark} width={300} height={300} />
    <Still id="LogoAvatar" component={B.LogoAvatar} width={800} height={800} />
  </>
);
