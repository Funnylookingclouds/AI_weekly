/** Cold open + chapter 1 + chapter 2 */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { C, TITLE, HANDF, Cam, Layer, drift, Pop, Tag, Stamp, BigCard, Doodle, SlideIn, Boil, clamp, sp, IllusTag, W } from "./kit";
import { Person, At, Riders, BERTHA, KARL, EUGEN, RICHARD, CUGNOT, FLAGMAN, TOWN } from "./chars";
import { Motorwagen, Horse, Fardier, Snail, BrickWall, Houses, Hills, Sun, Cloud, Shop, Doc, Icon, Newspaper } from "./props";
import { useT } from "./time";

// ---------------------------------------------------------------- shared sets
export const Sky: React.FC<{ mode?: "day" | "dawn" | "night" | "sunset" }> = ({ mode = "day" }) => {
  const g = { day: [C.sky, C.sky2], dawn: ["#5b6d8f", "#f2b98a"], night: ["#1d2639", "#3a4a66"], sunset: ["#f08a5d", "#f7d38a"] }[mode];
  return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${g[0]}, ${g[1]})` }} />;
};
export const Ground: React.FC<{ y?: number; c?: string; road?: boolean }> = ({ y = 820, c = "#c9a874", road = true }) => (
  <div style={{ position: "absolute", left: -400, top: y, width: W + 800, height: 700, background: c, borderTop: `6px solid ${C.ink}` }}>
    {road && <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 90, background: "#b8935c", borderTop: `4px dashed ${C.ink}55`, borderBottom: `4px dashed ${C.ink}55` }} />}
  </div>
);
export const Workshop: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, #9b6a44 0 118px, #8a5a3b 118px 122px, #a8754d 122px 240px, #8a5a3b 240px 244px)" }} />
    <div style={{ position: "absolute", left: 1340, top: 150, width: 360, height: 280, background: "#cfe6e0", border: `8px solid ${C.ink}`, boxShadow: "inset 0 0 0 14px #6b4a2b" }} />
    <svg width={W} height={1080} style={{ position: "absolute" }}>
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${200 + i * 150} 200)`}><path d="M0 0 L 0 120" stroke={C.ink} strokeWidth={10} strokeLinecap="round" /><rect x={-24} y={-20} width={48} height={36} rx={6} fill="#9aa0a8" stroke={C.ink} strokeWidth={5} /></g>)}
    </svg>
    <div style={{ position: "absolute", left: -100, top: 860, width: W + 200, height: 300, background: "#6b4a2b", borderTop: `6px solid ${C.ink}` }} />
  </>
);
const Std: React.FC<{ seed?: number; push?: number; punch?: number; children: React.ReactNode }> = ({ seed = 0, push = 0.06, punch = 0, children }) => {
  const { f } = useT();
  return <Cam c={drift(f, seed, push, punch)}>{children}</Cam>;
};
/** paper "studio" backdrop for fact cards */
export const Studio: React.FC<{ c1?: string; c2?: string; children: React.ReactNode; seed?: number }> = ({ c1 = C.sand, c2 = C.sand2, children, seed = 1 }) => {
  const { f } = useT();
  return (
    <Cam c={drift(f, seed, 0.05)}>
      <Layer d={0.2}><AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${c1}, ${c2})` }} />
        <svg width={W} height={1080} style={{ position: "absolute", opacity: 0.18 }}>{[...Array(16)].map((_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 251) % 1080} r={40 + (i % 4) * 30} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 14" />)}</svg>
      </Layer>
      <Layer d={1}>{children}</Layer>
    </Cam>
  );
};

// ================================================================= COLD OPEN
export const Cold1: React.FC = () => {
  const { f, w } = useT();
  const sneak = interpolate(f, [w("cold_01", "tiptoes"), w("cold_01", "steals")], [0, 1], clamp);
  const lightUp = interpolate(f, [0, 300], [0, 1], clamp);
  return (
    <Std seed={1}>
      <Layer d={0.1}><Sky mode="dawn" /><div style={{ position: "absolute", left: 1500, top: 620 - lightUp * 120 }}><Sun r={70} c="#f7c98a" /></div></Layer>
      <Layer d={0.35}><div style={{ position: "absolute", left: -100, top: 150 }}><Houses w={2300} seed="dawn" night lit={[1, 12, 30]} /></div></Layer>
      <Layer d={0.7}>
        <Ground y={800} c="#7b6a55" road={false} />
        <div style={{ position: "absolute", left: 120, top: 260 }}><Shop sign="BENZ & CIE." col="#d9c7a5" kind="workshop" /></div>
        {/* sleeping Karl in window */}
        <div style={{ position: "absolute", left: 760, top: 240, width: 260, height: 200, background: "#f2c46d", border: `8px solid ${C.ink}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 30, top: 30 }}><At x={100} y={300} s={0.5}><Person L={KARL} e="sleep" f={f} /></At></div>
        </div>
        <Doodle at={20} x={1050} y={230} text="z" size={70} color={C.teal} />
        <Doodle at={45} x={1090} y={180} text="Z" size={90} color={C.teal} />
      </Layer>
      <Layer d={1}>
        <div style={{ position: "absolute", left: 160 + sneak * 260, top: 400 }}><Motorwagen a={sneak * 200} cover={1 - interpolate(f, [w("cold_01", "steals"), w("cold_01", "steals") + 20], [0, 1], clamp)} /></div>
        <At x={1300 - sneak * 260} y={900} s={0.95}><Person L={BERTHA} e="smirk" arms={f < w("cold_01", "wakes") + 30 ? "wave" : "point"} f={f} walk={sneak > 0 && sneak < 1 ? 0.6 : 0} flip /></At>
        <At x={1560 - sneak * 200} y={910} s={0.95}><Person L={EUGEN} e="worried" f={f} walk={sneak > 0 && sneak < 1 ? 0.6 : 0} flip look={[-1, 0]} /></At>
        <At x={1720 - sneak * 180} y={915} s={0.95}><Person L={RICHARD} e="shock" f={f} walk={sneak > 0 && sneak < 1 ? 0.6 : 0} flip look={[-1, 0]} /></At>
        <Tag at={w("cold_01", "august")} x={420} y={150} text="Mannheim, August 1888" size={56} />
        <Stamp at={w("cold_01", "steals")} text="STOLEN?!" x={1180} y={300} />
      </Layer>
    </Std>
  );
};

export const Cold2: React.FC = () => {
  const { f, w } = useT();
  return (
    <Studio c1="#f6e7c4" c2="#e2c58f">
      <div style={{ position: "absolute", left: 560, top: 380 }}><Motorwagen a={f * 2} f={f} /></div>
      <Tag at={w("cold_02", "three")} x={1260} y={760} text="3 wheels" arrow={[-60, -90]} />
      <Tag at={w("cold_02", "roof")} x={700} y={300} text="no roof" arrow={[100, 90]} rot={4} />
      <Tag at={w("cold_02", "less")} x={1500} y={330} text="less than 1 horsepower" arrow={[-170, 60]} />
      <SlideIn at={w("cold_02", "horse")} x={60} y={520} dx={-500} dy={0}><Horse f={f} laugh /></SlideIn>
      <Doodle at={w("cold_02", "horse") + 10} x={300} y={500} text="HA!" color={C.red} />
      <Doodle at={w("cold_02", "nobody")} x={1600} y={180} text="?" color={C.teal} size={150} />
    </Studio>
  );
};

export const Cold3: React.FC = () => {
  const { f } = useT();
  const x = interpolate(f, [0, 130], [-600, 2000]);
  return (
    <Std seed={3} push={0.03}>
      <Layer d={0.1}><Sky mode="day" /><div style={{ position: "absolute", left: 200, top: 60 }}><Sun f={f} /></div><div style={{ position: "absolute", left: 900 - f, top: 80 }}><Cloud /></div></Layer>
      <Layer d={0.4}><Hills y={330} seed="c3" /></Layer>
      <Layer d={1}>
        <Ground y={800} c="#c9a874" />
        <div style={{ position: "absolute", left: x, top: 450, transform: "scale(0.9)" }}><Motorwagen a={f * 14} f={f} smoke shake={2}>
          <Riders f={f} e="determined" boys="happy" />
        </Motorwagen></div>
        {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: x - 120 - i * 40, top: 560 + i * 26, width: 90 + i * 20, height: 6, background: C.ink, opacity: 0.4, borderRadius: 4 }} />)}
        <Tag at={30} x={960} y={200} text="farther than anyone, ever" size={64} rot={-2} />
      </Layer>
    </Std>
  );
};

export const Cold4: React.FC = () => {
  const { f, w } = useT();
  return (
    <Studio c1="#f3d9a0" c2="#d9a75e" seed={4}>
      <BigCard at={4} kicker="the first real" big="ROAD TRIP" sub="in history" y={420} size={170} />
      <Stamp at={w("cold_04", "getaway")} text="A GETAWAY" x={1300} y={760} size={96} rot={-8} />
      <SlideIn at={w("cold_04", "inventor")} x={60} y={580} dx={-400} dy={0}><At x={200} y={500} s={0.9}><Person L={KARL} e="sleep" f={f} arms="cross" /></At></SlideIn>
      <Doodle at={w("cold_04", "inventor") + 6} x={200} y={600} text="zzz" size={70} color={C.teal} />
    </Studio>
  );
};

export const Cold5: React.FC = () => {
  const { f, w } = useT();
  const items: [string, "bottle" | "hatpin" | "garter" | "boot", string][] = [["pharmacy", "bottle", "a pharmacy"], ["hatpin", "hatpin", "a hatpin"], ["garter", "garter", "a garter"], ["shoemaker", "boot", "a shoemaker"]];
  return (
    <Studio c1="#f6e7c4" c2="#e4cf9e" seed={5}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: TITLE, fontSize: 70, color: C.ink }}>SHE'LL NEED…</div>
      {items.map(([k, ic, label], i) => (
        <Pop key={k} at={w("cold_05", k)} x={190 + i * 410} y={330} rot={i % 2 ? 4 : -4} from={0.1}>
          <div style={{ width: 330, height: 400, background: C.cream, border: `6px solid ${C.ink}`, borderRadius: 18, boxShadow: `10px 12px 0 ${C.ink}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
            <Icon k={ic} s={220} f={f} />
            <div style={{ fontFamily: HANDF, fontSize: 52 }}>{label}</div>
          </div>
        </Pop>
      ))}
      <Doodle at={w("cold_05", "shoemaker") + 12} x={1730} y={300} text="?!" />
    </Studio>
  );
};

// ================================================================= CHAPTER 1
export const C1Street: React.FC = () => {
  const { f, w, s } = useT();
  const manure = Math.floor(interpolate(f, [s("ch1_02"), s("ch1_02") + 380], [0, 9], clamp));
  return (
    <Std seed={6}>
      <Layer d={0.1}><Sky /><div style={{ position: "absolute", left: 1400 - f * 0.3, top: 60 }}><Cloud s={1.2} /></div></Layer>
      <Layer d={0.4}><div style={{ position: "absolute", left: -200, top: 120 }}><Houses w={2400} seed="st" /></div></Layer>
      <Layer d={1}>
        <Ground y={760} c="#c4a57a" />
        {[0, 1, 2].map((i) => { const x = ((f * (2 + i) + i * 700) % 2600) - 500; return <div key={i} style={{ position: "absolute", left: x, top: 470 + i * 60, transform: `scale(${0.8 + i * 0.1})` }}><Horse f={f} walk={1} c={[C.brown2, "#6b4a2b", "#d9c7a5"][i]} /></div>; })}
        {[...Array(manure)].map((_, i) => <div key={i} style={{ position: "absolute", left: 150 + ((i * 337) % 1600), top: 880 + (i % 3) * 40 }}><svg width={90} height={50}><path d="M5 45 Q 20 5 45 20 Q 70 5 85 45 Z" fill="#6b4a2b" stroke={C.ink} strokeWidth={4} /></svg></div>)}
        {f > s("ch1_02") && <At x={1700} y={1000} s={0.85}><Person L={TOWN(1)} e="angry" arms="nose" f={f} /></At>}
        {f > s("ch1_02") && <At x={260} y={1010} s={0.8}><Person L={TOWN(0)} e="worried" arms="nose" f={f} flip /></At>}
        {f >= s("ch1_02") && <Tag at={w("ch1_02", "horses")} x={960} y={160} text="horses. everywhere." size={64} />}
        {f >= s("ch1_02") && <Stamp at={w("ch1_02", "manure")} text="MANURE CRISIS" x={980} y={360} rot={-6} />}
        {f >= s("ch1_02") && [...Array(10)].map((_, i) => <div key={"fly" + i} style={{ position: "absolute", left: 400 + ((i * 173 + f * 7 * (i % 2 ? 1 : -1)) % 1100 + 1100) % 1100, top: 820 + Math.sin(f / 3 + i) * 40, fontSize: 30 }}><svg width={20} height={14}><ellipse cx={10} cy={8} rx={6} ry={4} fill={C.ink} /><ellipse cx={6} cy={3} rx={5} ry={3} fill="#fff" stroke={C.ink} strokeWidth={1.5} /><ellipse cx={14} cy={3} rx={5} ry={3} fill="#fff" stroke={C.ink} strokeWidth={1.5} /></svg></div>)}
      </Layer>
    </Std>
  );
};

export const C1Cugnot: React.FC = () => {
  const { f, w, s } = useT();
  const x = interpolate(f, [w("ch1_03", "built"), w("ch1_03", "built") + 500], [-300, 900], clamp);
  return (
    <Std seed={7} push={0.04}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={0.4}><Hills y={360} seed="cg" c1="#a9b96a" /></Layer>
      <Layer d={1}>
        <Ground y={800} c="#c9a874" />
        <div style={{ position: "absolute", left: x, top: 420, transform: "scale(0.85)" }}><Fardier a={f * 1.5} f={f} /></div>
        {f > w("ch1_03", "slower") - 20 && <At x={interpolate(f, [w("ch1_03", "slower") - 20, w("ch1_03", "slower") + 200], [-100, 1500], clamp)} y={960} s={0.75}><Person L={TOWN(3)} e="smirk" f={f} walk={1} /></At>}
        <At x={1650} y={980} s={0.9}><Person L={CUGNOT} e={f > w("ch1_03", "slower") ? "worried" : "happy"} arms="point" f={f} flip /></At>
        <Tag at={w("ch1_03", "1769")} x={420} y={150} text="1769" size={80} />
        <Tag at={w("ch1_03", "nicolasjoseph")} x={1500} y={360} text="Nicolas-Joseph Cugnot" />
        <Tag at={w("ch1_03", "steampowered")} x={800} y={300} text="steam wagon for cannons" rot={3} />
        <Tag at={w("ch1_03", "huge")} x={420} y={340} text="huge ✓" rot={-5} size={44} />
        <Tag at={w("ch1_03", "unstable")} x={420} y={420} text="unstable ✓" rot={-3} size={44} />
        <Tag at={w("ch1_03", "slower")} x={420} y={500} text="slower than walking ✓" rot={-4} size={44} bg="#f7d6cf" />
      </Layer>
    </Std>
  );
};

export const C1Wall: React.FC = () => {
  const { f, w } = useT();
  const hit = w("ch1_04", "wall");
  const x = interpolate(f, [0, hit], [-500, 640], clamp);
  const boom = interpolate(f, [hit, hit + 8], [0, 1], clamp);
  return (
    <Std seed={8} punch={f > hit && f < hit + 10 ? 1 : 0}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={1}>
        <Ground y={820} c="#c9a874" road={false} />
        <div style={{ position: "absolute", left: 1150, top: 160 }}><BrickWall w={520} h={660} hole={boom * 0.9} /></div>
        {boom > 0 && [...Array(14)].map((_, i) => { const k = Math.min(1, (f - hit) / 30); return <div key={i} style={{ position: "absolute", left: 1350 + Math.cos(i) * 400 * k, top: 480 + Math.sin(i * 1.7) * 250 * k + k * k * 300, width: 80, height: 34, background: "#c4654a", border: `3px solid ${C.ink}`, transform: `rotate(${i * 40 * k}deg)` }} />; })}
        <div style={{ position: "absolute", left: x, top: 440, transform: `scale(0.85) rotate(${boom * -6}deg)` }}><Fardier a={f * 2} f={f} /></div>
        <Doodle at={hit} x={1300} y={300} text="CRASH!" size={130} />
        <Stamp at={w("ch1_04", "legend")} text="LEGEND?" x={500} y={200} color={C.teal} />
        <Tag at={w("ch1_04", "historians")} x={520} y={400} text="historians: not sure 🤔" size={50} />
        <Tag at={w("ch1_04", "honestly")} x={540} y={520} text="…sounds right though" size={50} rot={3} bg="#f7d6cf" />
      </Layer>
    </Std>
  );
};

export const C1RedFlag: React.FC = () => {
  const { f, w } = useT();
  const walkStart = w("ch1_05", "someone");
  const docOut = walkStart - 10;
  const p = interpolate(f, [walkStart, walkStart + 700], [0, 1], clamp);
  return (
    <Std seed={9} push={0.03}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={0.4}><Hills y={360} seed="rf" /></Layer>
      <Layer d={1}>
        <Ground y={800} c="#c9a874" />
        {f >= walkStart - 10 && <>
          <At x={300 + p * 700} y={960} s={0.85}><Person L={FLAGMAN} e="tired" arms="up" f={f} walk={0.5} /></At>
          <div style={{ position: "absolute", left: 300 + p * 700 + 20, top: 470 }}><Icon k="flag" s={170} f={f} /></div>
          <div style={{ position: "absolute", left: -380 + p * 700, top: 470, transform: "scale(0.7)" }}><Fardier a={f} f={f} /></div>
          <div style={{ position: "absolute", left: 200 + p * 1100, top: 880 }}><Snail f={f} /></div>
          <Doodle at={w("ch1_05", "warn") + 15} x={1400} y={760} text="beep beep" size={56} color={C.teal} rot={-4} />
          <Tag at={walkStart + 10} x={1400} y={250} text="60 yards ahead 🚩" size={56} />
        </>}
        {f < docOut + 10 && (
          <SlideIn at={0} x={560} y={110}>
            <div style={{ opacity: interpolate(f, [docOut, docOut + 10], [1, 0], clamp) }}>
              <Doc w={800} h={720} title={"LOCOMOTIVE ACT\n1865"} seal>
                <div style={{ fontSize: 46, lineHeight: 1.5 }}>
                  <div>the "Red Flag Act"</div>
                  {f > w("ch1_05", "four") && <div>• country: <b style={{ fontFamily: TITLE, color: C.red }}>4 mph</b></div>}
                  {f > w("ch1_05", "two") && <div>• town: <b style={{ fontFamily: TITLE, color: C.red }}>2 mph</b></div>}
                </div>
              </Doc>
            </div>
          </SlideIn>
        )}
      </Layer>
    </Std>
  );
};

export const C1Future: React.FC = () => {
  const { f } = useT();
  return (
    <Std seed={10}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={1}>
        <Ground y={800} c="#c9a874" />
        <At x={700 + f * 0.6} y={960} s={0.85}><Person L={FLAGMAN} e="tired" arms="up" f={f} walk={0.4} /></At>
        <div style={{ position: "absolute", left: 720 + f * 0.6, top: 470 }}><Icon k="flag" s={170} f={f} /></div>
        <div style={{ position: "absolute", left: 100 + f * 0.6, top: 470, transform: "scale(0.75)" }}><Motorwagen a={f} f={f} /></div>
        <Tag at={5} x={460} y={280} text="THE FUTURE" size={60} arrow={[0, 140]} bg="#cfe6e0" />
        <Doodle at={40} x={1500} y={300} text="…" size={140} color={C.ink} />
      </Layer>
    </Std>
  );
};

export const C1Germany: React.FC = () => {
  const { f, w } = useT();
  const zoom = interpolate(f, [w("ch1_07", "workshop"), w("ch1_07", "workshop") + 60], [0, 1], clamp);
  return (
    <Studio c1="#f6e7c4" c2="#d9c08f" seed={11}>
      <Tag at={w("ch1_07", "small")} x={300} y={200} text="small" size={60} />
      <Tag at={w("ch1_07", "light")} x={300} y={300} text="light" size={60} rot={4} />
      <Tag at={w("ch1_07", "something")} x={300} y={400} text="not steam" size={60} rot={-2} />
      <Pop at={w("ch1_07", "germany") - 6} x={1000} y={120}>
        <div style={{ transform: `scale(${1 + zoom * 0.25})`, transformOrigin: "50% 60%" }}>
          <Shop sign="WORKSHOP" kind="workshop" col="#d9c7a5" />
          <div style={{ position: "absolute", left: 190, top: 330, width: 180, height: 200, background: `radial-gradient(circle, ${C.sun}, transparent 70%)`, opacity: 0.6 + 0.4 * Math.sin(f / 3) }} />
        </div>
      </Pop>
      <Doodle at={w("ch1_07", "germany") + 10} x={1560} y={160} text="clang!" size={64} color={C.teal} />
      <Tag at={w("ch1_07", "germany")} x={1280} y={820} text="Germany" size={58} />
    </Studio>
  );
};

// ================================================================= CHAPTER 2
export const C2Karl: React.FC = () => {
  const { f, w, s } = useT();
  const inC2 = f >= s("ch2_02");
  return (
    <Std seed={12}>
      <Layer d={0.2}><Workshop /></Layer>
      <Layer d={1}>
        <div style={{ position: "absolute", left: 230, top: 600, width: 700, height: 40, background: "#7a5032", border: `6px solid ${C.ink}` }} />
        <div style={{ position: "absolute", left: 300, top: 540, width: 300, height: 70, background: "#e8eef2", border: `4px solid ${C.ink}`, transform: "rotate(-4deg)" }}><svg width={300} height={70}><path d="M20 50 l 60 -30 l 60 30 l 60 -30 M210 20 h 60" stroke="#2f5d8a" strokeWidth={4} fill="none" /></svg></div>
        <At x={1150} y={980} s={1.1}><Person L={KARL} e={inC2 ? "worried" : "determined"} arms={inC2 ? "shrug" : "think"} f={f} flip look={[-1, 0.5]} /></At>
        <Pop at={w("ch2_01", "karl")} x={1380} y={250}><div style={{ background: C.red, color: C.cream, fontFamily: TITLE, fontSize: 58, padding: "6px 28px", border: `6px solid ${C.ink}`, transform: "rotate(-3deg)" }}>KARL BENZ</div></Pop>
        {!inC2 && <Tag at={w("ch2_01", "brilliant")} x={500} y={190} text="brilliant engineer ✓" size={56} />}
        {!inC2 && <Tag at={w("ch2_01", "terrible")} x={520} y={300} text="terrible businessman ✗" size={56} rot={3} bg="#f7d6cf" />}
        {inC2 && <Tag at={w("ch2_02", "company")} x={480} y={180} text="company: falling apart" size={52} />}
        {inC2 && <Tag at={w("ch2_02", "partner")} x={500} y={280} text="partner: unreliable" size={52} rot={3} />}
        {inC2 && <Tag at={w("ch2_02", "money")} x={480} y={380} text="money: gone" size={52} rot={-3} bg="#f7d6cf" />}
        {inC2 && <Pop at={w("ch2_02", "money")} x={1500} y={600}><svg width={200} height={200}><path d="M30 60 L 170 60 L 160 170 L 40 170 Z" fill="#6b4a2b" stroke={C.ink} strokeWidth={6} /><path d={`M80 40 q 10 -30 30 -10`} stroke={C.ink} strokeWidth={4} fill="none" /><text x={100} y={30} fontFamily={HANDF} fontSize={40} textAnchor="middle" transform={`translate(0 ${-((f % 30) / 30) * 30})`}>🦋</text></svg></Pop>}
      </Layer>
    </Std>
  );
};

export const C2Bertha: React.FC = () => {
  const { f, w } = useT();
  return (
    <Std seed={13}>
      <Layer d={0.2}><AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #fff2c8, ${C.sand2} 55%, #b89a63)` }} /></Layer>
      <Layer d={1}>
        {[...Array(12)].map((_, i) => <div key={i} style={{ position: "absolute", left: 960 + Math.cos(i / 12 * 6.28 + f / 60) * 420, top: 520 + Math.sin(i / 12 * 6.28 + f / 60) * 300, transform: `scale(${0.4 + 0.2 * Math.sin(f / 10 + i)})` }}><Icon k="heart" s={80} /></div>)}
        <At x={960} y={1000} s={1.15}><Person L={BERTHA} e="smirk" arms="hips" f={f} /></At>
        <Pop at={w("ch2_03", "bertha")} x={1260} y={240}><div style={{ background: C.teal, color: C.cream, fontFamily: TITLE, fontSize: 58, padding: "6px 28px", border: `6px solid ${C.ink}`, transform: "rotate(3deg)" }}>BERTHA RINGER</div></Pop>
        <Tag at={w("ch2_03", "bet")} x={460} y={260} text="the one who believed" size={56} />
      </Layer>
    </Std>
  );
};

export const C2Dowry: React.FC = () => {
  const { f, w } = useT();
  const fly = interpolate(f, [w("ch2_04", "dowry"), w("ch2_04", "dowry") + 60], [0, 1], clamp);
  return (
    <Studio c1="#f6e7c4" c2="#e2c58f" seed={14}>
      <At x={360} y={980} s={0.95}><Person L={BERTHA} e="happy" arms="hold" f={f} /></At>
      <div style={{ position: "absolute", left: 300, top: 560 }}><Icon k="chest" s={220} /></div>
      {[...Array(8)].map((_, i) => { const k = Math.max(0, Math.min(1, fly * 1.6 - i * 0.08)); return k > 0 && k < 1 ? <div key={i} style={{ position: "absolute", left: 400 + k * 900, top: 560 - Math.sin(k * 3.14) * 300 + i * 6 }}><Icon k="coin" s={80} /></div> : null; })}
      <div style={{ position: "absolute", left: 1300, top: 330 }}><Shop sign="BENZ & CIE." kind="workshop" col="#d9c7a5" /></div>
      <Tag at={w("ch2_04", "rescue")} x={1580} y={250} text="saved! ✓" size={56} />
      {f > w("ch2_04", "twist") - 10 && <div style={{ position: "absolute", left: 420, top: 140, fontFamily: TITLE, fontSize: 90, color: C.ink, textDecoration: f > w("ch2_04", "longer") ? `line-through 10px ${C.red}` : "none" }}>INVESTOR</div>}
      <Stamp at={w("ch2_04", "longer")} text="JUST 'THE WIFE'" x={860} y={330} rot={-8} size={70} />
      {f > w("ch2_04", "his") && <Tag at={w("ch2_04", "his")} x={1100} y={830} text={'her money → "his" money'} size={54} bg="#f7d6cf" />}
    </Studio>
  );
};

export const C2Fail: React.FC = () => {
  const { f, w } = useT();
  const fails = ["failed", "again", "again"].map((k, i) => w("ch2_05", k, k === "again" ? i - 1 : 0));
  return (
    <Std seed={15}>
      <Layer d={0.2}><Workshop /></Layer>
      <Layer d={1}>
        <div style={{ position: "absolute", left: 640, top: 520 }}><Icon k="gear" s={260} f={f} /></div>
        {[...Array(4)].map((_, i) => { const k = ((f / 20 + i / 4) % 1); return <div key={i} style={{ position: "absolute", left: 720 + Math.sin(i) * 40, top: 520 - k * 300, width: 80 + k * 140, height: 80 + k * 140, borderRadius: "50%", background: "#cfcfcf", border: `4px solid ${C.ink}`, opacity: 1 - k }} />; })}
        <At x={1250} y={990} s={1.05}><Person L={KARL} e="tired" arms="think" f={f} flip /></At>
        <Tag at={w("ch2_05", "obsession")} x={460} y={180} text="engine on FUEL, not steam" size={54} />
        {fails.map((fr, i) => <Stamp key={i} at={fr} text="FAIL" x={300 + i * 160} y={420 + i * 120} rot={-12 + i * 10} size={70} />)}
        {f > w("ch2_05", "debts") && [...Array(Math.min(8, Math.floor((f - w("ch2_05", "debts")) / 6)))].map((_, i) => <div key={i} style={{ position: "absolute", left: 1500 + (i % 2) * 30, top: 900 - i * 34, width: 240, height: 34, background: C.cream, border: `4px solid ${C.ink}`, fontFamily: HANDF, fontSize: 24, paddingLeft: 10 }}>IOU · BILL · DEBT</div>)}
        {f > w("ch2_05", "friends") && <At x={180} y={1000} s={0.8}><Person L={TOWN(4)} e="sad" arms="shrug" f={f} /></At>}
      </Layer>
    </Std>
  );
};

export const C2Patent: React.FC = () => {
  const { f, w, s } = useT();
  const cert = f >= s("ch2_07");
  return (
    <Studio c1="#f3e7c9" c2="#d8bf8a" seed={16}>
      <SlideIn at={0} x={560} y={80}>
        <Doc w={800} h={880} title={"KAISERLICHES\nPATENTAMT"} seal>
          <div style={{ fontSize: 44, lineHeight: 1.45 }}>
            <div>Patent No.</div>
            {f > w("ch2_06", "37435") - 4 && <div style={{ fontFamily: TITLE, fontSize: 120, color: C.red }}>37435</div>}
            {f > w("ch2_06", "29th") - 4 && <div>filed: <b>29 January 1886</b></div>}
            {f > w("ch2_06", "vehicle") - 4 && <div>"vehicle powered by a gas engine"</div>}
            <div style={{ marginTop: 20 }}>— K. Benz, Mannheim</div>
          </div>
        </Doc>
      </SlideIn>
      {cert && <Stamp at={s("ch2_07") + 10} text="BIRTH CERTIFICATE" x={1480} y={640} size={74} rot={-10} color={C.teal} />}
      {cert && <Tag at={s("ch2_07") + 30} x={1600} y={300} text="…of the automobile 👶" size={54} />}
      <IllusTag />
    </Studio>
  );
};

export const C2Nobody: React.FC = () => {
  const { f, w } = useT();
  return (
    <Std seed={17}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={0.4}><div style={{ position: "absolute", left: -200, top: 120 }}><Houses w={2400} seed="nb" /></div></Layer>
      <Layer d={1}>
        <Ground y={760} c="#c4a57a" />
        <div style={{ position: "absolute", left: 520, top: 430 }}><Motorwagen a={0} f={f} /></div>
        <At x={420} y={980} s={1}><Person L={KARL} e={f > w("ch2_08", "nobody") ? "sad" : "happy"} arms={f > w("ch2_08", "nobody") ? "shrug" : "wave"} f={f} /></At>
        <div style={{ position: "absolute", left: interpolate(f, [w("ch2_08", "nobody"), w("ch2_08", "nobody") + 120], [2000, -300], clamp), top: 830, transform: `rotate(${f * 6}deg)` }}><svg width={120} height={120}><circle cx={60} cy={60} r={50} fill="none" stroke="#9b7a4a" strokeWidth={6} strokeDasharray="20 8" /><circle cx={60} cy={60} r={30} fill="none" stroke="#9b7a4a" strokeWidth={5} strokeDasharray="12 8" /></svg></div>
        <Tag at={w("ch2_08", "nobody")} x={1400} y={260} text="*crickets*" size={60} />
      </Layer>
    </Std>
  );
};
