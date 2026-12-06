/** Chapter 3 + chapter 4 */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { C, TITLE, HANDF, Cam, Layer, drift, Pop, Tag, Stamp, BigCard, Doodle, SlideIn, clamp, IllusTag, W } from "./kit";
import { Person, At, Riders, BERTHA, KARL, EUGEN, RICHARD, DAIMLER, MAYBACH, PHARMA, COBBLER, TOWN } from "./chars";
import { Motorwagen, Horse, BrickWall, Houses, Hills, Sun, Cloud, Shop, Doc, Icon, Newspaper, Cyclist, RouteMap } from "./props";
import { Sky, Ground, Workshop, Studio } from "./scenes1";
import { useT } from "./time";

const Std: React.FC<{ seed?: number; push?: number; punch?: number; children: React.ReactNode }> = ({ seed = 0, push = 0.06, punch = 0, children }) => {
  const { f } = useT();
  return <Cam c={drift(f, seed, push, punch)}>{children}</Cam>;
};
const Country: React.FC<{ mode?: "day" | "sunset"; seed?: string; f: number }> = ({ mode = "day", seed = "cy", f }) => (
  <>
    <Layer d={0.08}><Sky mode={mode} /><div style={{ position: "absolute", left: 1380, top: mode === "sunset" ? 380 : 60 }}><Sun f={f} c={mode === "sunset" ? "#f6894a" : C.sun} /></div><div style={{ position: "absolute", left: 700 - (f * 0.4) % 900, top: 90 }}><Cloud /></div></Layer>
    <Layer d={0.35}><Hills y={330} seed={seed} c1={mode === "sunset" ? "#b7a35a" : C.grass} c2={mode === "sunset" ? "#93814a" : C.grass2} /></Layer>
  </>
);
// ================================================================= CHAPTER 3
export const C3Specs: React.FC = () => {
  const { f, w, s } = useT();
  const horse = f >= s("ch3_02");
  return (
    <Studio c1="#f6e7c4" c2="#dcc08a" seed={20}>
      <div style={{ position: "absolute", left: 600, top: 380, transform: `scale(1.1)` }}><Motorwagen a={f * 1.5} f={f} /></div>
      <Pop at={w("ch3_01", "meet")} x={560} y={110}><div style={{ fontFamily: TITLE, fontSize: 70, color: C.ink }}>BENZ PATENT-MOTORWAGEN</div></Pop>
      <Tag at={w("ch3_01", "three")} x={1400} y={860} text="3 wheels" arrow={[-120, -100]} />
      <Tag at={w("ch3_01", "singlecylinder")} x={1620} y={360} text="1 cylinder" arrow={[-120, 60]} rot={4} />
      <Tag at={w("ch3_01", "quarters")} x={560} y={330} text="≈ 0.75 horsepower" arrow={[150, 110]} bg="#f7d6cf" />
      {horse && <SlideIn at={s("ch3_02")} x={40} y={560} dx={-500} dy={0}><Horse f={f} laugh={f > w("ch3_02", "replace") - 10} /></SlideIn>}
      {horse && <Pop at={w("ch3_02", "less")} x={150} y={420}><div style={{ background: C.cream, border: `5px solid ${C.ink}`, padding: "6px 16px", fontFamily: HANDF, fontSize: 40, transform: "rotate(-6deg)" }}>spec sheet: 0.75 HP</div></Pop>}
      {horse && <Doodle at={w("ch3_02", "replace")} x={300} y={500} text="HA HA!" size={90} />}
      {horse && <Stamp at={w("ch3_02", "replace") + 6} text="< 1 HORSE" x={1450} y={240} />}
    </Studio>
  );
};

export const C3Race: React.FC = () => {
  const { f, w } = useT();
  const carX = interpolate(f, [0, 400], [100, 700]);
  const cyc = interpolate(f, [w("ch3_03", "cyclist") - 10, w("ch3_03", "cyclist") + 90], [-400, 2000], clamp);
  return (
    <Std seed={21} push={0.03}>
      <Country f={f} seed="race" />
      <Layer d={1}>
        <Ground y={800} c="#c9a874" />
        <div style={{ position: "absolute", left: carX, top: 440 }}><Motorwagen a={f * 6} f={f} smoke /></div>
        <div style={{ position: "absolute", left: cyc, top: 560 }}><Cyclist f={f} /></div>
        <Pop at={w("ch3_03", "sixteen")} x={1300} y={120}>
          <svg width={420} height={320} viewBox="0 0 420 320"><path d="M30 230 A 180 180 0 0 1 390 230" fill={C.cream} stroke={C.ink} strokeWidth={8} /><line x1={210} y1={230} x2={210 + Math.cos(Math.PI * (1 - 0.18)) * 150} y2={230 - Math.sin(Math.PI * (1 - 0.18)) * 150} stroke={C.red} strokeWidth={10} strokeLinecap="round" /><text x={210} y={300} textAnchor="middle" fontFamily={TITLE} fontSize={56}>16 km/h</text></svg>
        </Pop>
        <Tag at={w("ch3_03", "ten")} x={1500} y={540} text="≈ 10 mph" size={56} />
        <Doodle at={w("ch3_03", "beat") + 4} x={1200} y={500} text="ding ding!" size={56} color={C.teal} />
      </Layer>
    </Std>
  );
};

export const C3Mannheim: React.FC = () => {
  const { f, w } = useT();
  const hit = w("ch3_04", "wall");
  const x = interpolate(f, [0, hit], [-200, 820], clamp);
  const laugh = f > w("ch3_04", "laughed");
  const papers = f > w("ch3_04", "noisy") - 6;
  return (
    <Std seed={22} punch={f > hit && f < hit + 8 ? 1 : 0}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={0.4}><div style={{ position: "absolute", left: -200, top: 100 }}><Houses w={2400} seed="mh" /></div></Layer>
      <Layer d={1}>
        <Ground y={760} c="#c4a57a" />
        <div style={{ position: "absolute", left: 1380, top: 360 }}><BrickWall w={260} h={420} seed="mw" /></div>
        <div style={{ position: "absolute", left: x, top: 400, transform: `rotate(${f > hit ? -3 : 0}deg)` }}><Motorwagen a={f * 4} f={f} shake={f > hit ? 0 : 1.5} /></div>
        <Doodle at={hit} x={1400} y={330} text="BONK" size={100} />
        <Stamp at={hit + 4} text="REPORTEDLY" x={1060} y={300} size={50} color={C.teal} />
        {[0, 1, 2, 3, 4].map((i) => <At key={i} x={200 + i * 340} y={1110} s={0.6}><Person L={TOWN(i + 2)} e={laugh ? "laugh" : "shock"} arms={f > w("ch3_04", "pointed") ? (i % 2 ? "point" : "hips") : "down"} f={f + i * 7} flip={i > 2} /></At>)}
        {laugh && <Doodle at={w("ch3_04", "laughed")} x={300} y={600} text="HA!" size={80} />}
        {laugh && <Doodle at={w("ch3_04", "laughed") + 8} x={1600} y={620} text="LOL" size={70} color={C.teal} />}
        <Tag at={w("ch3_04", "mannheim")} x={420} y={140} text="Mannheim, July 1886" size={54} />
        {papers && <SlideIn at={w("ch3_04", "noisy") - 6} x={560} y={120} dy={-600}><div style={{ transform: "rotate(-4deg)" }}><Newspaper head="A NOISY, SMELLY TOY?" sub="(illustration)" w={800} /></div></SlideIn>}
      </Layer>
    </Std>
  );
};

export const C3Tinker: React.FC = () => {
  const { f, w, s } = useT();
  const dark = f >= s("ch3_06");
  return (
    <Std seed={23}>
      <Layer d={0.2}><Workshop /></Layer>
      <Layer d={1}>
        <div style={{ position: "absolute", left: 520, top: 440 }}><Motorwagen a={f} f={f} /></div>
        <At x={1350} y={990} s={1.05}><Person L={KARL} e="determined" arms="hammer" f={f} flip /></At>
        <Tag at={w("ch3_05", "perfectionist")} x={460} y={170} text="perfectionist" size={60} />
        {["fixing", "tweaking", "testing"].map((k, i) => <Tag key={k} at={w("ch3_05", k)} x={300 + i * 330} y={300} text={`${k} ✓`} size={48} rot={i * 3 - 3} />)}
        <Tag at={w("ch3_05", "short")} x={1500} y={300} text="short trips only" size={48} bg="#f7d6cf" />
        {dark && <AbsoluteFill style={{ background: "#0b0d14", opacity: interpolate(f, [s("ch3_06"), s("ch3_06") + 20], [0, 0.72], clamp) }} />}
        {dark && <Doodle at={s("ch3_06") + 15} x={900} y={420} text="?" size={240} color={C.sun} rot={0} />}
        {dark && <Tag at={w("ch3_06", "really")} x={960} y={860} text="what can it REALLY do?" size={60} />}
      </Layer>
    </Std>
  );
};

export const C3Daimler: React.FC = () => {
  const { f, w } = useT();
  const split = interpolate(f, [0, 20], [0, 1], clamp);
  return (
    <Std seed={24} push={0.03}>
      <Layer d={0.2}><Workshop /></Layer>
      <Layer d={1}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, overflow: "hidden" }}>
          <At x={480} y={980} s={1}><Person L={KARL} e="worried" arms="think" f={f} look={[1, 0]} /></At>
          <div style={{ position: "absolute", left: 300, top: 150, fontFamily: TITLE, fontSize: 64 }}>MANNHEIM</div>
        </div>
        <div style={{ position: "absolute", left: 960 + (1 - split) * 960, top: 0, width: 960, height: 1080, overflow: "hidden", background: "#c9d6c4", borderLeft: `10px solid ${C.ink}` }}>
          <At x={360} y={980} s={0.95}><Person L={DAIMLER} e="determined" arms="hammer" f={f} flip /></At>
          <At x={680} y={980} s={0.95}><Person L={MAYBACH} e="happy" arms="hold" f={f} flip /></At>
          <div style={{ position: "absolute", left: 60, top: 150, fontFamily: TITLE, fontSize: 64 }}>STUTTGART</div>
          <Tag at={w("ch3_07", "gottlieb")} x={380} y={300} text="Gottlieb Daimler" size={48} />
          <Tag at={w("ch3_07", "wilhelm")} x={660} y={400} text="Wilhelm Maybach" size={48} rot={3} />
        </div>
        <Pop at={w("ch3_07", "hundred")} x={960} y={560}><div style={{ transform: "translate(-50%,-50%)", background: C.sun, border: `6px solid ${C.ink}`, padding: "8px 26px", fontFamily: TITLE, fontSize: 60, whiteSpace: "nowrap" }}>≈ 100 km apart</div></Pop>
        <Stamp at={w("ch3_07", "never")} text="NEVER MET?" x={960} y={760} size={76} />
        <Tag at={w("ch3_07", "historians")} x={960} y={850} text="as far as historians know" size={44} />
      </Layer>
    </Std>
  );
};

export const C3Toy: React.FC = () => {
  const { f, w, s } = useT();
  const shed = f >= s("ch3_09");
  return (
    <Studio c1={shed ? "#d8c7a3" : "#f6e7c4"} c2={shed ? "#9b8461" : "#dcc08a"} seed={25}>
      {!shed && <BigCard at={4} kicker="somebody had to prove" big="NOT A TOY" sub="…and fast" size={160} />}
      {!shed && <div style={{ position: "absolute", left: 1500, top: 620 }}><Icon k="clock" s={260} f={f * 4} /></div>}
      {shed && <>
        <div style={{ position: "absolute", left: 160, top: 380 }}><Shop sign="SHED" kind="workshop" col="#bfae8a" /></div>
        <Pop at={w("ch3_09", "sales")} x={900} y={160}>
          <svg width={760} height={480} viewBox="0 0 760 480"><rect x={10} y={10} width={740} height={460} rx={14} fill={C.cream} stroke={C.ink} strokeWidth={6} /><text x={40} y={70} fontFamily={TITLE} fontSize={44}>SALES</text>
            <path d={`M60 140 L 220 200 L 380 300 L ${380 + Math.min(1, (f - w("ch3_09", "sales")) / 40) * 300} ${300 + Math.min(1, (f - w("ch3_09", "sales")) / 40) * 120}`} stroke={C.red} strokeWidth={12} fill="none" strokeLinecap="round" />
            <line x1={60} y1={430} x2={720} y2={430} stroke={C.ink} strokeWidth={5} /><text x={690} y={410} fontFamily={HANDF} fontSize={36} textAnchor="end">≈ 0</text></svg>
        </Pop>
        <Tag at={w("ch3_09", "money")} x={1300} y={800} text="money: running out (again)" size={50} bg="#f7d6cf" />
      </>}
    </Studio>
  );
};

export const C3Decide: React.FC = () => {
  const { f, w, s } = useT();
  const decide = f >= s("ch3_11");
  return (
    <Std seed={26}>
      <Layer d={0.2}><Workshop /><AbsoluteFill style={{ background: "#0b0d14", opacity: 0.45 }} /></Layer>
      <Layer d={1}>
        <div style={{ position: "absolute", left: 150, top: 450, filter: "brightness(0.85)" }}><Motorwagen a={0} f={f} /></div>
        <At x={1300} y={1000} s={1.15}><Person L={BERTHA} e={decide ? "determined" : "worried"} arms={decide ? "hips" : "think"} f={f} flip look={[-1, 0.3]} /></At>
        {[["dowry", "chest"], ["future", "clock"], ["family", "family"]].map(([k, ic], i) => (
          <Pop key={k} at={w("ch3_10", k)} x={260 + i * 260} y={140}><div style={{ background: C.cream, border: `5px solid ${C.ink}`, borderRadius: 14, padding: 10, textAlign: "center" }}><Icon k={ic as "chest"} s={150} f={f} /><div style={{ fontFamily: HANDF, fontSize: 40 }}>{k}</div></div></Pop>
        ))}
        {!decide && <Tag at={w("ch3_10", "die")} x={760} y={430} text="not dying in a shed." size={60} bg="#f7d6cf" />}
        {decide && <Doodle at={w("ch3_11", "decision")} x={1360} y={300} text="!" size={200} />}
        {decide && <Pop at={w("ch3_11", "telegram")} x={600} y={250}><div style={{ transform: "rotate(-6deg)" }}><Icon k="telegram" s={260} /></div></Pop>}
      </Layer>
    </Std>
  );
};

// ================================================================= CHAPTER 4
export const C4RollOut: React.FC = () => {
  const { f, w } = useT();
  const roll = interpolate(f, [w("ch4_01", "rolled"), w("ch4_01", "rolled") + 90], [0, 1], clamp);
  return (
    <Std seed={30}>
      <Layer d={0.1}><Sky mode="dawn" /></Layer>
      <Layer d={0.35}><div style={{ position: "absolute", left: -100, top: 150 }}><Houses w={2300} seed="dawn2" night lit={[3, 21]} /></div></Layer>
      <Layer d={1}>
        <Ground y={800} c="#7b6a55" road={false} />
        <div style={{ position: "absolute", left: 200 + roll * 450, top: 440 }}><Motorwagen a={roll * 300} f={f} /></div>
        <At x={260 + roll * 450} y={930} s={0.9}><Person L={EUGEN} e="worried" arms="push" f={f} walk={roll > 0 && roll < 1 ? 0.6 : 0} flip /></At>
        <At x={120 + roll * 450} y={935} s={0.9}><Person L={RICHARD} e="happy" arms="push" f={f} walk={roll > 0 && roll < 1 ? 0.6 : 0} flip /></At>
        <At x={1500} y={960} s={1}><Person L={BERTHA} e="smirk" arms="wave" f={f} flip /></At>
        <Pop at={w("ch4_01", "eugen")} x={140 + roll * 450} y={560}><div style={{ background: C.red, color: C.cream, fontFamily: TITLE, fontSize: 46, padding: "4px 18px", border: `5px solid ${C.ink}` }}>EUGEN · 15</div></Pop>
        <Pop at={w("ch4_01", "richard")} x={0 + roll * 450} y={640}><div style={{ background: C.sun, color: C.ink, fontFamily: TITLE, fontSize: 46, padding: "4px 18px", border: `5px solid ${C.ink}` }}>RICHARD · 13</div></Pop>
        <Tag at={w("ch4_01", "august")} x={460} y={150} text="August 1888" size={60} />
      </Layer>
    </Std>
  );
};

export const C4Map: React.FC = () => {
  const { f, w, s } = useT();
  const p = interpolate(f, [w("ch4_02", "pforzheim"), w("ch4_02", "pforzheim") + 200], [0, 1], clamp);
  const empty = f >= s("ch4_03");
  if (empty) return <C4Empty />;
  return (
    <Studio c1="#f3e7c9" c2="#d9c08f" seed={31}>
      <div style={{ position: "absolute", left: 140, top: 120, transform: "scale(0.9)", transformOrigin: "0 0" }}><RouteMap progress={p} /></div>
      <Pop at={w("ch4_02", "mothers")} x={1180} y={180}><div style={{ background: C.cream, border: `5px solid ${C.ink}`, borderRadius: 14, padding: "10px 20px", fontFamily: HANDF, fontSize: 46 }}>plan: visit mum 🏠</div></Pop>
      <BigCard at={w("ch4_02", "hundred")} big="≈100 km" sub="≈ 65 miles" x={1480} y={520} w={620} size={130} rot={2} />
      <Stamp at={w("ch4_02", "nobody")} text="NEVER DONE BEFORE" x={1480} y={860} size={56} />
    </Studio>
  );
};

const C4Empty: React.FC = () => {
  const { f, w } = useT();
  return (
    <Std seed={32}>
      <Country f={f} seed="empty" />
      <Layer d={1}>
        <Ground y={800} c="#c9a874" />
        {[["gas", "no gas stations"], ["road", "no road signs"], ["mechanics", "no mechanics"]].map(([k, t], i) => (
          <Pop key={k} at={w("ch4_03", k)} x={300 + i * 520} y={330} rot={i % 2 ? 4 : -4}>
            <svg width={300} height={480}><path d="M150 140 L 150 480" stroke={C.ink} strokeWidth={14} /><rect x={20} y={20} width={260} height={140} rx={10} fill={C.cream} stroke={C.ink} strokeWidth={6} /><text x={150} y={110} fontFamily={HANDF} fontSize={36} textAnchor="middle">{t}</text><path d="M40 30 L 260 150 M260 30 L 40 150" stroke={C.red} strokeWidth={10} opacity={0.8} /></svg>
          </Pop>
        ))}
        <div style={{ position: "absolute", left: interpolate(f, [w("ch4_03", "horses"), w("ch4_03", "horses") + 250], [-500, 2000], clamp), top: 540 }}><Horse f={f} walk={1} /></div>
        <Tag at={w("ch4_03", "own")} x={960} y={160} text="if it broke: on their own" size={56} bg="#f7d6cf" />
        <Pop at={w("ch4_03", "thirtynine")} x={1500} y={630}><div style={{ background: C.teal, color: C.cream, fontFamily: TITLE, fontSize: 52, padding: "4px 20px", border: `5px solid ${C.ink}`, transform: "rotate(-4deg)" }}>BERTHA · 39</div></Pop>
      </Layer>
    </Std>
  );
};

export const C4Pharmacy: React.FC = () => {
  const { f, w, s } = useT();
  const st = f >= s("ch4_05");
  const stopX = interpolate(f, [0, w("ch4_04", "stopped")], [-500, 120], clamp);
  return (
    <Std seed={33}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={0.4}><div style={{ position: "absolute", left: -300, top: 150 }}><Houses w={2600} seed="wl" /></div></Layer>
      <Layer d={1}>
        <Ground y={800} c="#c4a57a" />
        <div style={{ position: "absolute", left: 900, top: 250 }}><Shop sign="STADT-APOTHEKE" kind="pharmacy" /></div>
        <div style={{ position: "absolute", left: stopX, top: 450 }}><Motorwagen a={stopX} f={f} shake={f < w("ch4_04", "stopped") ? 1.5 : 0}><Riders f={f} e={f > w("ch4_04", "stopped") ? "smirk" : "worried"} /></Motorwagen></div>
        <Pop at={w("ch4_04", "fuel")} x={500} y={120}>
          <svg width={300} height={200} viewBox="0 0 300 200"><path d="M30 170 A 120 120 0 0 1 270 170" fill={C.cream} stroke={C.ink} strokeWidth={7} /><line x1={150} y1={170} x2={150 - Math.cos(0.2 + Math.sin(f / 3) * 0.05) * 100} y2={170 - Math.sin(0.2) * 100} stroke={C.red} strokeWidth={8} /><text x={40} y={150} fontFamily={TITLE} fontSize={32} fill={C.red}>E</text><text x={240} y={150} fontFamily={TITLE} fontSize={32}>F</text></svg>
        </Pop>
        {f > w("ch4_04", "stopped") + 10 && <At x={1480} y={990} s={0.95}><Person L={PHARMA} e={st ? "happy" : "shock"} arms="hold" f={f} flip /></At>}
        {f > w("ch4_04", "stopped") + 10 && <div style={{ position: "absolute", left: 1330, top: 560 }}><Icon k="bottle" s={120} /></div>}
        <Tag at={w("ch4_04", "wiesloch")} x={1180} y={180} text="Wiesloch" size={56} />
        <Tag at={w("ch4_04", "ligroin")} x={600} y={330} text="ligroin (a cleaning solvent)" size={50} bg="#cfe6e0" />
        {st && <Stamp at={w("ch4_05", "filling")} text="WORLD'S FIRST FILLING STATION" x={1180} y={180} size={50} color={C.teal} rot={-4} />}
        {st && <Tag at={w("ch4_05", "often")} x={1180} y={280} text="(as it's often called)" size={40} />}
      </Layer>
    </Std>
  );
};

/** close-up fix: hatpin / garter / brakes. */
export const C4Fix: React.FC<{ kind: "hatpin" | "garter" }> = ({ kind }) => {
  const { f, w } = useT();
  const seg = kind === "hatpin" ? "ch4_06" : "ch4_07";
  const fix = w(seg, kind === "hatpin" ? "hatpin" : "garter");
  const done = f > fix + 30;
  return (
    <Studio c1="#3d3a46" c2="#1f1b16" seed={34}>
      <svg width={W} height={1080} style={{ position: "absolute" }}>
        {kind === "hatpin" ? <>
          <path d="M200 560 L 1720 560" stroke="#9aa0a8" strokeWidth={70} strokeLinecap="round" />
          <path d="M200 560 L 1720 560" stroke={C.ink} strokeWidth={80} strokeLinecap="round" fill="none" opacity={0.25} />
          {!done && <circle cx={960} cy={560} r={38} fill="#5a4a2a" stroke={C.ink} strokeWidth={5} />}
          {done && [...Array(5)].map((_, i) => <circle key={i} cx={(960 + ((f - fix) * 14 + i * 120)) % 1800} cy={560} r={12} fill={C.teal2} />)}
        </> : <>
          <path d="M300 560 Q 960 480 1620 560" stroke={C.red} strokeWidth={20} fill="none" />
          <path d="M300 560 Q 960 480 1620 560" stroke={C.ink} strokeWidth={30} fill="none" opacity={0.2} />
          {!done && [...Array(6)].map((_, i) => <path key={i} d={`M960 520 l ${Math.cos(i + f) * 80} ${Math.sin(i * 2 + f) * 80}`} stroke={C.sun} strokeWidth={8} strokeLinecap="round" />)}
        </>}
      </svg>
      {kind === "hatpin" && <div style={{ position: "absolute", left: interpolate(f, [fix - 20, fix + 10], [1600, 860], clamp), top: 380, transform: "rotate(-30deg)" }}><Icon k="hatpin" s={300} /></div>}
      {kind === "garter" && f > fix - 5 && <div style={{ position: "absolute", left: 830, top: 420, transform: `scale(${Math.min(1, (f - fix + 5) / 12)})` }}><Icon k="garter" s={260} /></div>}
      <Pop at={w(seg, kind === "hatpin" ? "clogged" : "shorted")} x={960} y={160}><div style={{ transform: "translate(-50%,0)", fontFamily: TITLE, fontSize: 64, color: C.cream, whiteSpace: "nowrap" }}>{kind === "hatpin" ? "PROBLEM 2: FUEL LINE CLOGGED" : "PROBLEM 3: WIRE SHORTED"}</div></Pop>
      {kind === "garter" && <SlideIn at={fix + 10} x={1400} y={600} dx={600} dy={0}><At x={150} y={450} s={0.6}><Person L={EUGEN} e="shock" arms="eyes" f={f} flip /></At><div style={{ position: "absolute", left: 160, top: 0 }}><At x={150} y={460} s={0.55}><Person L={RICHARD} e="shock" arms="eyes" f={f} flip /></At></div></SlideIn>}
      <Stamp at={fix + 24} text="FIXED" x={960} y={880} color={C.teal} size={90} />
    </Studio>
  );
};

export const C4Hill: React.FC = () => {
  const { f, w } = useT();
  const push = w("ch4_08", "pushed");
  const p = interpolate(f, [push - 40, push + 220], [0, 1], clamp);
  return (
    <Std seed={35} push={0.03}>
      <Country f={f} seed="hill" />
      <Layer d={1}>
        <svg width={W} height={1080} style={{ position: "absolute" }}><path d="M-100 1000 L 2000 340 L 2000 1200 L -100 1200 Z" fill="#c9a874" stroke={C.ink} strokeWidth={6} /></svg>
        <div style={{ position: "absolute", left: 200 + p * 900, top: 520 - p * 285, transform: "rotate(-17deg)", transformOrigin: "50% 100%" }}>
          <Motorwagen a={p * 200} f={f} smoke>{f < push && <Riders f={f} boys="worried" e="worried" />}{f >= push && <Riders f={f} e="determined" noBoys />}</Motorwagen>
          {f >= push && <div style={{ position: "absolute", left: -120, top: 40 }}><At x={150} y={440} s={0.55}><Person L={EUGEN} e="tired" arms="push" f={f} walk={0.6} flip /></At></div>}
          {f >= push && <div style={{ position: "absolute", left: -40, top: 60 }}><At x={150} y={440} s={0.5}><Person L={RICHARD} e="tired" arms="push" f={f} walk={0.6} flip /></At></div>}
        </div>
        {f >= push && [...Array(4)].map((_, i) => <div key={i} style={{ position: "absolute", left: 120 + p * 900 + i * 30, top: 380 - p * 285 + ((f * 3 + i * 20) % 60), width: 16, height: 24, borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%", background: "#7fc3e0", border: `3px solid ${C.ink}` }} />)}
        <Pop at={w("ch4_08", "fourth")} x={960} y={140}><div style={{ transform: "translate(-50%,0)", fontFamily: TITLE, fontSize: 64, whiteSpace: "nowrap" }}>PROBLEM 4: HILLS</div></Pop>
        <Tag at={w("ch4_08", "less")} x={1500} y={300} text="0.75 HP vs. hill: hill wins" size={46} />
        <Doodle at={push + 8} x={600} y={300} text="HNNNG!" size={80} color={C.red} />
      </Layer>
    </Std>
  );
};

export const C4Brakes: React.FC = () => {
  const { f, w } = useT();
  const cob = w("ch4_09", "shoemaker");
  return (
    <Std seed={36}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={0.4}><div style={{ position: "absolute", left: -200, top: 160 }}><Houses w={2400} seed="br" /></div></Layer>
      <Layer d={1}>
        <Ground y={800} c="#c4a57a" />
        <div style={{ position: "absolute", left: 1000, top: 250 }}><Shop sign="SCHUHMACHER" kind="cobbler" awning={C.red} /></div>
        <div style={{ position: "absolute", left: 160, top: 450 }}><Motorwagen a={0} f={f} /></div>
        <Pop at={w("ch4_09", "wooden")} x={250} y={110}><div style={{ background: C.cream, border: `5px solid ${C.ink}`, borderRadius: 12, padding: 12 }}><svg width={300} height={180}><rect x={40} y={60} width={220} height={60} rx={8} fill={C.brown2} stroke={C.ink} strokeWidth={5} /><path d="M60 120 l 30 -20 l 40 25 l 40 -30 l 40 22" stroke={C.ink} strokeWidth={4} fill="none" />{f > cob + 20 && <rect x={40} y={110} width={220} height={18} fill="#5b3d22" stroke={C.ink} strokeWidth={4} />}<text x={150} y={40} fontFamily={HANDF} fontSize={32} textAnchor="middle">{f > cob + 20 ? "wood + leather" : "wooden brake block"}</text></svg></div></Pop>
        {f > cob - 10 && <At x={1250} y={1000} s={0.95}><Person L={COBBLER} e="happy" arms="hammer" f={f} flip /></At>}
        <Doodle at={cob + 20} x={1050} y={520} text="tap tap" size={56} color={C.teal} />
        <Pop at={w("ch4_09", "fifth")} x={960} y={140}><div style={{ transform: "translate(-50%,0)", fontFamily: TITLE, fontSize: 64, whiteSpace: "nowrap", color: C.ink }}>PROBLEM 5: BRAKES</div></Pop>
        <Stamp at={w("ch4_09", "story")} text="THE STORY GOES…" x={760} y={330} size={50} color={C.teal} rot={-5} />
        <Tag at={w("ch4_09", "first")} x={1500} y={190} text="the first brake pads?" size={50} />
      </Layer>
    </Std>
  );
};

export const C4Arrive: React.FC = () => {
  const { f, w, s } = useT();
  const tele = f >= s("ch4_11");
  const x = interpolate(f, [0, 300], [-600, 520], clamp);
  return (
    <Std seed={37} push={0.04}>
      <Country f={f} mode="sunset" seed="arr" />
      <Layer d={0.45}><div style={{ position: "absolute", left: 900, top: 230 }}><Houses w={1200} seed="pf" /></div></Layer>
      <Layer d={1}>
        <Ground y={800} c="#b89a63" />
        <div style={{ position: "absolute", left: x, top: 450 }}><Motorwagen a={x} f={f} smoke={x < 500}><Riders f={f} e="happy" boys="sleep" /></Motorwagen></div>
        <Tag at={w("ch4_10", "pforzheim")} x={1400} y={180} text="Pforzheim!" size={70} />
        <Doodle at={w("ch4_10", "exhausted")} x={500} y={330} text="zzz" size={60} color={C.teal} />
        {tele && <SlideIn at={s("ch4_11")} x={560} y={160} dy={-700}><div style={{ transform: "rotate(-3deg)" }}><Doc w={800} h={520} title="TELEGRAM" tone="#f3e3b8"><div style={{ fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 40, lineHeight: 1.5 }}>TO: KARL BENZ, MANNHEIM<br />ARRIVED IN PFORZHEIM. STOP.</div></Doc></div></SlideIn>}
        {tele && <IllusTag />}
      </Layer>
    </Std>
  );
};
