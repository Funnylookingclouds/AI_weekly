/** Sheriff Byte ep 3 – "Case Files: a planet, a padlock & 13 patients" (≈54 s, week 50).
 * One continuous "zoom-through" film: starfield → dot → keyhole/vault → dial → CT ring → red dot → case board → starfield (loop).
 * Retention kit: payoff in frame 0 (moving dot), open loop ("one got locked in a vault"), CASE 1/2/3 meter, a new visual every ~2 s,
 * silence holes before twists, costume-swap gags. Voice Kokoro am_fenrir + am_michael (quote). Score/foley: scripts/make_sheriff_ep3_audio.py. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, Pose2D, Mood2D } from "./Concepts";
import { Captions, Stamp, Burst, Flash } from "../facts/Facts";
import words from "./data/sheriff-ep3.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f2c14e", RED = "#ff4f5e", CYAN = "#3ff0e0", GREEN = "#5ef0a0", INK = "#2b2622", PAPER = "#f3ead6";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d); };
const te = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.end - OFF) * FPS; throw new Error("word " + d); };
export const SHERIFF3_DURATION = Math.ceil((W[W.length - 1].end - OFF + 1.45) * FPS);
const QUOTE = [tw("please"), te("nine")];
const mouthAt = (f: number) => { if (f >= QUOTE[0] - 4 && f <= QUOTE[1] + 4) return 0; const t = f / FPS + OFF; const w = W.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0; };
const sfx = (at: number, name: string, v = 0.5) => <Sequence key={name + at} from={Math.max(0, Math.round(at))} durationInFrames={150}><Audio src={staticFile(`sheriff3/${name}.mp3`)} volume={v} /></Sequence>;
const sp = (f: number, at: number, damping = 12, stiffness = 220) => spring({ frame: f - at, fps: FPS, config: { damping, stiffness } });

// ---------------------------------------------------------------- shared art
const STARS = [...Array(260)].map((_, i) => ({ x: random(`sx${i}`) * 1080, y: random(`sy${i}`) * 1920, r: 0.8 + random(`sr${i}`) ** 3 * 3.2, p: random(`sp${i}`) * 6 }));
export const Starfield: React.FC<{ f: number; tint?: string }> = ({ f, tint = "#1a1440" }) =>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><radialGradient id="neb" cx="70%" cy="30%" r="70%"><stop offset="0" stopColor="#6a3cff" stopOpacity={0.45} /><stop offset="0.5" stopColor={tint} stopOpacity={0.4} /><stop offset="1" stopColor="#05040c" stopOpacity={1} /></radialGradient></defs>
    <rect width={1080} height={1920} fill="#05040c" /><rect width={1080} height={1920} fill="url(#neb)" />
    {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.45 + 0.55 * Math.abs(Math.sin(f / 40 + s.p))} />)}
  </svg>;
const Dot: React.FC<{ x: number; y: number; r?: number; glow?: string }> = ({ x, y, r = 9, glow = GOLD }) =>
  <><circle cx={x} cy={y} r={r * 3} fill={glow} opacity={0.18} /><circle cx={x} cy={y} r={r} fill="#fff" stroke={glow} strokeWidth={3} /></>;
export const Planet: React.FC<{ r: number; x: number; y: number; f: number; c1?: string; c2?: string }> = ({ r, x, y, f, c1 = "#d9c7b0", c2 = "#6b5a7a" }) =>
  <svg width={r * 2.4} height={r * 2.4} viewBox={`${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}`} style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, overflow: "visible" }}>
    <defs><radialGradient id={`pl${c1}`} cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor={c1} /><stop offset="1" stopColor={c2} /></radialGradient>
      <clipPath id={`pc${c1}`}><circle r={r} /></clipPath></defs>
    <circle r={r * 1.12} fill={c1} opacity={0.12} />
    <circle r={r} fill={`url(#pl${c1})`} stroke="#111" strokeWidth={Math.max(3, r / 22)} />
    <g clipPath={`url(#pc${c1})`}>{[...Array(9)].map((_, i) => { const a = random(`ca${i}`) * 6.28 + f / 300, d = random(`cd${i}`) * r * 0.8;
      return <ellipse key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.9} rx={r * (0.06 + random(`cr${i}`) * 0.1)} ry={r * (0.05 + random(`cr${i}`) * 0.08)} fill={c2} opacity={0.35} />; })}</g>
  </svg>;

// ---------------------------------------------------------------- HUD
const CaseMeter: React.FC<{ act: number }> = ({ act }) =>
  <div style={{ position: "absolute", left: 50, top: 118, display: "flex", gap: 10, alignItems: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: "#fff" }}>
    <span style={{ opacity: 0.85 }}>CASE</span>
    {[1, 2, 3].map((i) => <div key={i} style={{ width: 74, height: 22, borderRadius: 6, border: "3px solid #fff", background: i < act ? GOLD : i === act ? `linear-gradient(90deg, ${GOLD} 60%, transparent 60%)` : "transparent", opacity: i <= act ? 1 : 0.5 }} />)}
    <span style={{ opacity: 0.85 }}>{act >= 1 && act <= 3 ? `${act}/3` : act > 3 ? "CLOSED" : "FILES"}</span>
  </div>;
const Counter: React.FC<{ label: string; value: string; color: string; o: number; y?: number }> = ({ label, value, color, o, y = 180 }) =>
  o <= 0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o, transform: `scale(${0.9 + 0.1 * o})` }}>
    <div style={{ display: "inline-block", background: "rgba(6,5,14,0.82)", border: `6px solid ${color}`, borderRadius: 22, padding: "6px 34px 12px", boxShadow: `0 0 30px ${color}55` }}>
      <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: "#fff" }}>{label}</div>
      <div style={{ fontFamily: "Alfa Slab One", fontSize: 96, lineHeight: 1, color, textShadow: "0 7px 0 #000" }}>{value}</div>
    </div></div>;
const Tag: React.FC<{ f: number; at: number; text: string; color: string; x: number; y: number; rot?: number; size?: number; until?: number }> = ({ f, at, text, color, x, y, rot = -4, size = 34, until = 1e9 }) => {
  if (f < at || f > until) return null; const s = sp(f, at, 10, 260);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: "#111", fontFamily: FONT.grot, fontWeight: 700, fontSize: size, letterSpacing: 2, padding: "6px 16px", borderRadius: 10, border: "4px solid #111", whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>{text}</div>;
};
const Source: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 50, right: 50, top: 1272, fontFamily: FONT.grot, fontSize: 24, color: "#fff", opacity: 0.8, textShadow: "0 2px 6px #000" }}>{text}</div>;

// ---------------------------------------------------------------- hook: three case cards
const CARD_X = [230, 540, 850];
const CaseCard: React.FC<{ i: number; f: number; at: number; x: number; y: number; s?: number; rot?: number; locked?: number; stamp?: string; stampAt?: number; stampColor?: string }> = ({ i, f, at, x, y, s = 1, rot = 0, locked = -1, stamp, stampAt = 1e9, stampColor = RED }) => {
  if (f < at) return null; const k = sp(f, at, 11, 240);
  const lk = locked >= 0 && f >= locked ? sp(f, locked, 9, 300) : 0;
  return <div style={{ position: "absolute", left: x - 135, top: y - 170, width: 270, height: 340, transform: `scale(${k * s}) rotate(${rot + (1 - k) * 20}deg)`, background: PAPER, border: "7px solid #111", borderRadius: 12, boxShadow: "0 14px 0 rgba(0,0,0,0.45)" }}>
    <div style={{ position: "absolute", top: 12, width: "100%", textAlign: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: INK }}>CASE {i + 1}</div>
    <svg width={256} height={220} viewBox="-128 -110 256 220" style={{ position: "absolute", left: 0, top: 52 }}>
      {i === 0 && <><rect x={-110} y={-100} width={220} height={200} rx={10} fill="#0b0820" />{[...Array(18)].map((_, j) => <circle key={j} cx={-100 + random(`c0${j}`) * 200} cy={-90 + random(`c1${j}`) * 180} r={1.6} fill="#fff" />)}
        <circle cx={10} cy={-6} r={26} fill={GOLD} opacity={0.25} /><circle cx={10} cy={-6} r={10} fill="#fff" stroke={GOLD} strokeWidth={3} /><circle cx={10} cy={-6} r={34} fill="none" stroke={RED} strokeWidth={5} /></>}
      {i === 1 && <g transform="scale(1.2)"><path d="M-34 -10 L-34 -40 Q-34 -76 0 -76 Q34 -76 34 -40 L34 -10" stroke="#111" strokeWidth={14} fill="none" /><rect x={-56} y={-14} width={112} height={92} rx={12} fill={GOLD} stroke="#111" strokeWidth={8} /><circle cx={0} cy={22} r={12} fill="#111" /><rect x={-5} y={24} width={10} height={30} fill="#111" /></g>}
      {i === 2 && <>{[...Array(48)].map((_, j) => <circle key={j} cx={-96 + (j % 8) * 27} cy={-80 + Math.floor(j / 8) * 30} r={9} fill={[5, 18, 33].includes(j) ? RED : "#9db0a5"} stroke="#111" strokeWidth={2} />)}</>}
    </svg>
    <div style={{ position: "absolute", bottom: 14, width: "100%", textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 34, color: INK }}>{["A PLANET", "A PADLOCK", "13 PATIENTS"][i]}</div>
    {lk > 0 && <svg width={300} height={380} viewBox="-150 -190 300 380" style={{ position: "absolute", left: -15, top: -20, overflow: "visible", transform: `scale(${2 - lk})`, opacity: Math.min(1, lk * 1.5) }}>
      <path d="M-150 -190 L150 190 M150 -190 L-150 190" stroke="#777" strokeWidth={16} strokeDasharray="22 10" /><path d="M-150 -190 L150 190 M150 -190 L-150 190" stroke="#bbb" strokeWidth={6} strokeDasharray="22 10" />
      <g transform="translate(0 10) scale(1.1)"><path d="M-34 -10 L-34 -40 Q-34 -76 0 -76 Q34 -76 34 -40 L34 -10" stroke="#111" strokeWidth={14} fill="none" /><rect x={-56} y={-14} width={112} height={92} rx={12} fill="#8a8f99" stroke="#111" strokeWidth={8} /></g></svg>}
    {stamp && f >= stampAt && <div style={{ position: "absolute", left: "50%", top: "46%", transform: `translate(-50%,-50%) rotate(-12deg) scale(${2.2 - 1.2 * sp(f, stampAt, 9, 300)})`, border: `7px solid ${stampColor}`, color: stampColor, background: "rgba(243,234,214,0.85)", fontFamily: FONT.grot, fontWeight: 700, fontSize: 38, padding: "4px 14px", borderRadius: 10, whiteSpace: "nowrap" }}>{stamp}</div>}
  </div>;
};

// ---------------------------------------------------------------- act 1: space
const ChatBubble: React.FC<{ f: number; at: number; text: string }> = ({ f, at, text }) => {
  if (f < at) return null; const k = sp(f, at, 12, 240); const n = Math.floor(interpolate(f, [at + 6, at + 50], [0, text.length], cl));
  return <div style={{ position: "absolute", left: 120, right: 120, top: 330, transform: `scale(${k})`, transformOrigin: "20% 100%" }}>
    <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: "#cfc8ff", marginBottom: 8 }}>STUDENT → CLAUDE</div>
    <div style={{ background: "#f6f3ff", border: "6px solid #111", borderRadius: 30, padding: "22px 30px", fontFamily: FONT.grot, fontWeight: 700, fontSize: 56, color: "#1a1430", boxShadow: "0 12px 0 rgba(0,0,0,0.4)" }}>
      {text.slice(0, n)}<span style={{ opacity: Math.floor(f / 15) % 2 ? 1 : 0 }}>|</span></div>
  </div>;
};
const FRAMES = 7;
const ImageStack: React.FC<{ f: number; at: number; align: number; found: number }> = ({ f, at, align, found }) => {
  if (f < at) return null; const k = sp(f, at, 14, 200); const flip = Math.floor((f - at) / 5);
  return <div style={{ position: "absolute", left: 160, top: 300, width: 760, height: 600, transform: `scale(${k})` }}>
    {[...Array(FRAMES)].map((_, i) => { const idx = (i + flip) % FRAMES; const spread = (1 - align) * 14;
      return <svg key={i} width={600} height={460} viewBox="0 0 600 460" style={{ position: "absolute", left: 80 + (i - 3) * spread * 3, top: 70 + (i - 3) * spread * 2, opacity: align > 0.5 ? (i === FRAMES - 1 ? 1 : 0.18) : 1 }}>
        <rect width={600} height={460} fill="#0a0818" stroke="#cfd6ff" strokeWidth={4} />
        {[...Array(40)].map((_, j) => <circle key={j} cx={random(`st${j}`) * 600} cy={random(`su${j}`) * 460} r={1 + random(`sv${j}`) * 2} fill="#fff" opacity={0.8} />)}
        <circle cx={150 + idx * 45} cy={300 - idx * 22} r={5} fill="#fff" />
        <text x={14} y={30} fontFamily="Space Grotesk" fontSize={20} fill="#9aa3c8">NASA TESS · FRAME {idx + 1}</text>
      </svg>; })}
    {align > 0.5 && <svg width={760} height={600} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[...Array(FRAMES)].map((_, i) => <circle key={i} cx={80 + 150 + i * 45} cy={70 + 300 - i * 22} r={6} fill={GOLD} opacity={Math.min(1, (align - 0.5) * 2)} />)}
      <path d={`M${80 + 150} ${70 + 300} L${80 + 150 + 6 * 45} ${70 + 300 - 6 * 22}`} stroke={GOLD} strokeWidth={4} strokeDasharray="10 8" opacity={Math.min(1, (align - 0.5) * 2)} />
      {f >= found && <circle cx={80 + 150 + 6 * 45} cy={70 + 300 - 6 * 22} r={20 + 30 * (1 - sp(f, found, 9, 240))} fill="none" stroke={RED} strokeWidth={6} />}
    </svg>}
  </div>;
};

// ---------------------------------------------------------------- act 2: vault
const LOCKS = [...Array(12)].map((_, i) => ({ a: (i / 12) * Math.PI * 2, crack: [1, 4, 7, 10].includes(i) }));
const LockIcon: React.FC<{ x: number; y: number; s: number; crack: number; red: number; c?: string }> = ({ x, y, s, crack, red, c = GOLD }) =>
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20 -6 L-20 -24 Q-20 -46 0 -46 Q20 -46 20 -24 L20 -6" stroke="#111" strokeWidth={9} fill="none" />
    <rect x={-32} y={-8} width={64} height={52} rx={8} fill={c} stroke="#111" strokeWidth={6} />
    {crack > 0 && <path d={`M-10 -8 L2 10 L-6 22 L6 44`} stroke="#111" strokeWidth={5} fill="none" strokeDasharray={`${crack * 70} 200`} />}
    {red > 0 && <rect x={-36} y={8} width={72 * red} height={18} fill="#111" />}
  </g>;
const VaultDoor: React.FC<{ f: number; open: number; spin: number }> = ({ f, open, spin }) =>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <rect width={1080} height={1920} fill="#141820" />
    {[...Array(14)].map((_, i) => <rect key={i} x={0} y={i * 140} width={1080} height={136} fill={i % 2 ? "#1a1f2a" : "#171c26"} />)}
    <g transform={`translate(540 640)`}>
      <circle r={380} fill="#0c0f14" />
      <g transform={`translate(${-open * 300} 0) scale(${1 - open * 0.15} 1)`}>
        <circle r={350} fill="#7c8595" stroke="#111" strokeWidth={14} /><circle r={300} fill="#8d97a8" stroke="#111" strokeWidth={8} />
        {[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 325} cy={Math.sin(a) * 325} r={12} fill="#5c6474" stroke="#111" strokeWidth={4} />; })}
        <g transform={`rotate(${spin})`}>{[0, 60, 120].map((a) => <rect key={a} x={-200} y={-14} width={400} height={28} rx={14} fill="#c9a227" stroke="#111" strokeWidth={6} transform={`rotate(${a})`} />)}
          <circle r={70} fill="#c9a227" stroke="#111" strokeWidth={8} />{[...Array(24)].map((_, i) => <path key={i} d="M0 -62 L0 -50" stroke="#111" strokeWidth={4} transform={`rotate(${i * 15})`} />)}</g>
        <circle r={22} fill="#111" /><rect x={-7} y={0} width={14} height={36} fill="#111" />
      </g>
    </g>
    <rect x={0} y={1060} width={1080} height={860} fill="#0e1117" /><path d="M0 1060 L1080 1060" stroke="#000" strokeWidth={8} />
    {[...Array(5)].map((_, i) => <path key={i} d={`M${140 + i * 200} 0 L${80 + i * 200} 1060`} stroke="#fff" strokeOpacity={0.03} strokeWidth={60} />)}
  </svg>;

// ---------------------------------------------------------------- act 3: scanner + 4,000 people
const PCOLS = 50, PROWS = 80, GX0 = 140, GY0 = 300, CELL = 16;
const PEOPLE_PATH = (() => { let d = ""; for (let r = 0; r < PROWS; r++) for (let c = 0; c < PCOLS; c++) { const x = GX0 + c * CELL + 8, y = GY0 + r * 10 + 4; d += `M${x - 3} ${y}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`; } return d; })();
const SICK = [...Array(13)].map((_, i) => { const c = Math.floor(random(`kc${i}`) * PCOLS), r = Math.floor(random(`kr${i}`) * PROWS); return { x: GX0 + c * CELL + 8, y: GY0 + r * 10 + 4 }; });
const MISSED = 9;

// ---------------------------------------------------------------- the film
export const SheriffEp3: React.FC = () => {
  const f = useCurrentFrame(); const D = SHERIFF3_DURATION;
  const c1 = tw("case", 1), c2 = tw("case", 2), c3 = tw("case", 3), fin = tw("a", 6), facts = tw("facts");
  const tThree = tw("three"), tVault = tw("vault"), tLooking = tw("looking");
  const tStudent = tw("student"), tPlease = tw("please"), tSearched = tw("searched"), tNo = tw("no"), tFive = tw("five"), tDot = tw("dot"), tDwarf = tw("dwarf"), tNineH = tw("nine", 3), tWide = tw("wide"),
    tTwist = tw("twist"), tMIT = tw("mit"), tCo = tw("co-author");
  const tOpenAI = tw("openai"), tModels = tw("models"), tWeak = tw("weak"), tInternet = tw("internet"), tWhich = tw("which"), tNobody = tw("nobody's"), tLocked2 = tw("locked", 2), tThreat = tw("threat");
  const tFour = tw("four"), tThirteen = tw("thirteen", 1), tAIfound = tw("ai", 2), tAll = tw("all"), tEven = tw("even"), tMissed = tw("missed"), tSympt = tw("symptoms"), tMost = tw("most");
  const tPlanetF = tw("planet", 4), tPadlock = tw("padlock"), tPatients = tw("patients");
  const LOOP = D - 30;
  const act = f < c1 ? 0 : f < c2 ? 1 : f < c3 ? 2 : f < fin ? 3 : 4;
  const accent = [GOLD, CYAN, RED, GREEN, GOLD][act];

  // --- camera: per-act push-in + keyword punches + zoom-through transitions
  const actStart = [0, c1, c2, c3, fin][act], actEnd = [c1, c2, c3, fin, D][act];
  const push = 1 + 0.045 * interpolate(f, [actStart, actEnd], [0, 1], cl);
  const punches = [tThree, tVault, tDot, tNineH, tMIT, tWeak, tNobody, tLocked2, tThirteen, tAll, tMissed, tPlanetF, tPadlock, tPatients];
  const punch = punches.reduce((p, k) => p + (f >= k && f < k + 18 ? 0.05 * Math.sin(((f - k) / 18) * Math.PI) : 0), 0);
  const targets: [number, number, number, number][] = [[c2, 600, 560, 1], [c3, 540, 640, 1], [fin, SICK[MISSED].x, SICK[MISSED].y, 1], [D, CARD_X[0] + 10, 520, 1]];
  let zIn = 1, zx = 540, zy = 960, blur = 0;
  for (const [b, x, y] of targets) { if (f >= b - 22 && f < b) { const k = Easing.in(Easing.cubic)((f - (b - 22)) / 22); zIn = 1 + k * 7; zx = x; zy = y; blur = k * 8; } }
  const entries: [number, number, number][] = [[c2, 540, 640], [c3, 540, 640], [fin, 540, 700]];
  let zOut = 1;
  for (const [b, x, y] of entries) { if (f >= b && f < b + 20) { const k = Easing.out(Easing.cubic)((f - b) / 20); zOut = 4 - 3 * k; zx = x; zy = y; blur = (1 - k) * 8; } }
  const sc = push * (1 + punch) * zIn * zOut;
  const shake = [tVault, tLocked2].reduce((s, k) => s + (f >= k && f < k + 14 ? Math.sin(f * 2.7) * 14 * (1 - (f - k) / 14) : 0), 0);
  const cam = `translate(${zx}px, ${zy}px) scale(${sc}) translate(${-zx + shake}px, ${-zy}px)`;

  // --- sheriff: outfit by act, spin-swap on each "Case"
  const swaps = [c1, c2, c3, facts - 6];
  const sw = swaps.find((k) => f >= k - 9 && f < k + 9);
  const spin = sw !== undefined ? Math.cos(((f - (sw - 9)) / 18) * Math.PI) : 1;
  const outfit = f < c1 ? "sheriff" : f < c2 ? "astro" : f < c3 ? "guard" : f < facts - 6 ? "doctor" : "sheriff";
  const pose: Pose2D = act === 0 ? (f < tThree ? { armL: [-25, 70], armR: [110, -20], legL: [-14, 0], legR: [14, 0] } : { armL: [-150, -20], armR: [40, 40], legL: [-16, 0], legR: [16, 0] })
    : act === 1 ? { armL: [-60 + Math.sin(f / 30) * 10, 40], armR: [80, -20], legL: [-20 + Math.sin(f / 25) * 8, 20], legR: [16, 30], lean: Math.sin(f / 40) * 4 }
    : act === 2 ? { armL: [-25, 70], armR: [95, -10], legL: [-18, 0], legR: [18, 0], lean: f >= tNobody && f < tLocked2 ? -6 : 0 }
    : act === 3 ? { armL: [-30, 60], armR: [70, -60], legL: [-14, 0], legR: [14, 0] }
    : f < facts ? { armL: [-150, -20], armR: [40, 40], legL: [-16, 0], legR: [16, 0] } : { armL: [-170, 35], armR: [30, 30], legL: [-14, 0], legR: [14, 0], lean: -3 };
  const mood: Mood2D = act === 0 ? (f < tVault ? "determined" : "smug") : act === 1 ? (f >= tDot && f < tDot + 60 ? "shock" : f >= tTwist && f < tMIT + 30 ? "shock" : "grin")
    : act === 2 ? (f >= tNobody && f < tLocked2 ? "smug" : "determined") : act === 3 ? (f >= tMissed && f < tMissed + 50 ? "shock" : "happy") : "grin";
  const hatTip = act === 4 && f >= facts ? interpolate(f, [facts, facts + 14], [0, 1], cl) : 0;
  const floatY = act === 1 ? Math.sin(f / 26) * 14 : 0;
  const hop = [tThree, tDot, tAll, tPlanetF].reduce((h, k) => h + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 20 : 0), 0);
  const sheriff = <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g transform={`translate(190 0) scale(${spin} 1) translate(-190 0)`}><Stick2D x={190} y={1250 - hop + floatY + Math.sin(f / 18) * 3} s={0.72} pose={pose} mood={mood} outfit={outfit} look={1} open={mouthAt(f)} hatTip={hatTip} fl={f} /></g>
  </svg>;

  // ---------------------------------------------------------------- scenes
  let scene: React.ReactNode = null;
  if (act === 0) {
    const fly = interpolate(f, [c1 - 16, c1], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
    const sweep = interpolate(f, [tLooking - 10, tThree], [-200, 1200], cl);
    scene = <><Starfield f={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Dot x={260 + f * 1.4} y={520 - f * 0.5} />
        {f < tThree + 10 && <g transform={`translate(${sweep} 600)`}><circle r={120} fill="#bfe9ff" fillOpacity={0.15} stroke="#fff" strokeWidth={10} /><rect x={70} y={70} width={30} height={160} rx={10} fill="#6b3f1f" stroke="#111" strokeWidth={6} transform="rotate(-45 85 150)" /></g>}</svg>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-fly * 1400}px)`, opacity: 1 - fly * 0.6 }}>
        {[0, 1, 2].map((i) => <CaseCard key={i} i={i} f={f} at={tThree + i * 7} x={CARD_X[i]} y={540} rot={[-6, 2, 7][i]} locked={i === 1 ? tVault - 2 : -1} stamp={i === 1 ? "LOCKED" : undefined} stampAt={tVault + 6} />)}
      </div>
      <Tag f={f} at={tLooking} text="WEEK 50 · CASE FILES" color={GOLD} x={540} y={300} rot={-3} size={38} until={c1} />
      {sheriff}</>;
  } else if (act === 1) {
    const align = interpolate(f, [tDot - 30, tDot], [0, 1], cl);
    const showPlanet = f >= tDwarf - 6;
    const pk = showPlanet ? sp(f, tDwarf - 6, 13, 160) : 0;
    scene = <><Starfield f={f} tint="#203a6a" />
      {f < tSearched - 10 && <ChatBubble f={f} at={tStudent} text="Please find Planet Nine." />}
      {f >= tSearched - 10 && !showPlanet && <ImageStack f={f} at={tSearched - 10} align={align} found={tDot} />}
      {f >= tNo && f < tFive && <div style={{ position: "absolute", left: 640, top: 200, width: 320, height: 320, transform: `scale(${sp(f, tNo, 10, 260)})` }}>
        <svg width={320} height={320} viewBox="-160 -160 320 320"><circle r={110} fill="none" stroke="#9aa3c8" strokeWidth={6} strokeDasharray="16 12" /><text y={18} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={56} fill="#9aa3c8">P9?</text><path d="M-120 -120 L120 120 M120 -120 L-120 120" stroke={RED} strokeWidth={18} strokeLinecap="round" /></svg></div>}
      {showPlanet && <>
        <Planet r={200 * pk} x={600} y={600} f={f} />
        {f >= tNineH - 20 && <><Planet r={60} x={890} y={900} f={f} c1="#e8d8c8" c2="#8a6a5a" /><Planet r={20} x={890} y={980} f={f} c1="#d9c7b0" c2="#6b5a7a" />
          <div style={{ position: "absolute", left: 960, top: 880, fontFamily: FONT.grot, fontWeight: 700, fontSize: 24, color: "#fff" }}>Pluto</div>
          <div style={{ position: "absolute", left: 920, top: 966, fontFamily: FONT.grot, fontWeight: 700, fontSize: 24, color: GOLD }}>new?</div></>}
        <Tag f={f} at={tDwarf + 10} text="CANDIDATE · NOT CONFIRMED" color={GOLD} x={600} y={850} rot={-4} size={34} />
      </>}
      <Stamp at={tMIT + 4} text="ALSO SPOTTED BY MIT" color={CYAN} x={600} y={250} rot={-7} size={50} />
      <Tag f={f} at={tCo} text="NOW: CO-AUTHOR ✓" color={GREEN} x={620} y={360} rot={4} size={40} />
      {sheriff}
      <Source text="Claude + NASA TESS data · Anthropic, Dec 8 · candidate TESS TNO-2, also in an MIT study" /></>;
  } else if (act === 2) {
    const shut = interpolate(f, [tLocked2 - 18, tLocked2], [1, 0], { ...cl, easing: Easing.in(Easing.cubic) });
    const open = f < tLocked2 - 18 ? interpolate(f, [c2, c2 + 30], [0, 1], cl) : shut;
    const globe = f >= tWeak - 10 && f < tLocked2 - 18;
    const gk = globe ? sp(f, tWeak - 10, 13, 200) : 0;
    scene = <><VaultDoor f={f} open={open} spin={f * 2 + (f > tLocked2 ? (f - tLocked2) * 10 : 0)} />
      {f >= tOpenAI && f < tWeak - 10 && <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", gap: 60 }}>
        {["OPENAI", "ANTHROPIC"].map((n, i) => <div key={n} style={{ width: 340, height: 260, background: "#5a4632", border: "8px solid #111", borderRadius: 12, transform: `scale(${sp(f, tOpenAI + i * 20, 11, 240)}) rotate(${i ? 3 : -3}deg)`, position: "relative", boxShadow: "0 12px 0 rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", top: 20, width: "100%", textAlign: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: PAPER }}>{n}</div>
          <div style={{ position: "absolute", top: 80, left: 30, right: 30, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 44, color: "#fff" }}>NEW MODEL</div>
          {f >= tModels - 30 && <div style={{ position: "absolute", top: 160, left: "50%", transform: `translateX(-50%) rotate(-8deg) scale(${sp(f, tModels - 30 + i * 8, 9, 300)})`, border: `6px solid ${RED}`, color: RED, background: "#111", fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, padding: "2px 12px", borderRadius: 8, whiteSpace: "nowrap" }}>UNRELEASED</div>}
        </div>)}</div>}
      {globe && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform={`translate(540 640) scale(${gk})`}>
        <circle r={210} fill="#1d3b6a" stroke={CYAN} strokeWidth={6} />{[-140, -70, 0, 70, 140].map((y) => <ellipse key={y} cx={0} cy={0} rx={Math.sqrt(210 * 210 - y * y)} ry={20} transform={`translate(0 ${y})`} fill="none" stroke={CYAN} strokeOpacity={0.4} strokeWidth={3} />)}
        <ellipse rx={90} ry={210} fill="none" stroke={CYAN} strokeOpacity={0.4} strokeWidth={3} /><text y={18} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={44} fill="#fff">INTERNET</text>
        {LOCKS.map((l, i) => <LockIcon key={i} x={Math.cos(l.a + f / 200) * 300} y={Math.sin(l.a + f / 200) * 300} s={1.1} crack={l.crack ? interpolate(f, [tWeak + i * 3, tWeak + 20 + i * 3], [0, 1], cl) : 0} red={f >= tNobody ? interpolate(f, [tNobody + i * 2, tNobody + 10 + i * 2], [0, 1], cl) : 0} c={l.crack && f >= tWeak ? "#ffb347" : GOLD} />)}
        {f >= tWhich && f < tNobody && [1, 4, 7, 10].map((i) => <text key={i} x={Math.cos(LOCKS[i].a + f / 200) * 300 + 30} y={Math.sin(LOCKS[i].a + f / 200) * 300 - 50} fontFamily="Alfa Slab One" fontSize={60} fill={GOLD} stroke="#111" strokeWidth={3}>?</text>)}
      </g></svg>}
      {f >= tInternet && f < tLocked2 && <div style={{ position: "absolute", left: 380, right: 30, top: 1010, textAlign: "center", fontFamily: FONT.grot, fontSize: 26, color: "#fff", opacity: 0.8 }}>math behind some internet encryption · ILLUSTRATION</div>}
      {f < tLocked2 && <Stamp at={tNobody} text="ALGORITHMS NAMED: 0" color={RED} x={600} y={250} rot={-5} size={46} />}
      {f >= tLocked2 && <><Burst at={tLocked2} x={540} y={640} colors={["#999", "#ccc", GOLD]} n={30} /><Tag f={f} at={tLocked2 + 6} text="FINDINGS LOCKED AWAY" color={RED} x={600} y={330} rot={-4} size={40} /></>}
      <Tag f={f} at={tThreat} text="“NO IMMEDIATE THREAT” – THE COMPANIES" color={PAPER} x={660} y={1000} rot={2} size={24} />
      {sheriff}
      <Source text="OpenAI + Anthropic joint statement · Dec 5, 2026 · algorithms not disclosed" /></>;
  } else if (act === 3) {
    const scan = interpolate(f, [tFour - 6, tFour + 50], [GY0 - 20, GY0 + PROWS * 10 + 20], cl);
    const ring = interpolate(f, [c3, c3 + 40], [0, 1], cl);
    const found = Math.floor(interpolate(f, [tAIfound, tAll + 30], [0, 13], cl));
    const zoomMiss = f >= tEven ? sp(f, tEven, 13, 180) : 0;
    scene = <AbsoluteFill style={{ background: "linear-gradient(#0d2a2a, #06100f)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={540} cy={700} r={500 + 120 * (1 - ring)} fill="none" stroke="#e8eef0" strokeWidth={70} opacity={0.12 + 0.1 * ring} />
        <circle cx={540} cy={700} r={460} fill="none" stroke={GREEN} strokeWidth={4} strokeDasharray="20 16" opacity={0.4} transform={`rotate(${f} 540 700)`} />
        {f >= tFour - 6 && <path d={PEOPLE_PATH} fill="#9db0a5" opacity={interpolate(f, [tFour - 6, tFour + 10], [0, 0.9], cl)} />}
        {f >= tFour - 6 && f < tFour + 60 && <rect x={GX0 - 10} y={scan} width={PCOLS * CELL + 20} height={6} fill={GREEN} style={{ filter: `drop-shadow(0 0 12px ${GREEN})` }} />}
        {f >= tThirteen && SICK.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r={7 * Math.min(1, sp(f, tThirteen + i * 2, 9, 300))} fill={RED} />
          {i < found && <circle cx={p.x} cy={p.y} r={16 + 6 * Math.sin(f / 8)} fill="none" stroke={GOLD} strokeWidth={4} />}</g>)}
      </svg>
      {zoomMiss > 0 && f < tMost + 10 && <div style={{ position: "absolute", left: SICK[MISSED].x - 170, top: SICK[MISSED].y - 170, width: 340, height: 340, borderRadius: 170, border: `8px solid ${GOLD}`, background: "radial-gradient(#1d3b34, #0b1715)", transform: `scale(${zoomMiss})`, overflow: "hidden", boxShadow: `0 0 40px ${GOLD}` }}>
        <svg width={340} height={340} viewBox="-170 -170 340 340"><circle r={110} fill="#2f5a50" /><ellipse cx={-40} cy={10} rx={36} ry={56} fill="#c47a6a" opacity={0.8} /><ellipse cx={40} cy={10} rx={36} ry={56} fill="#c47a6a" opacity={0.8} /><circle cx={50} cy={-8} r={9} fill={RED} /><circle cx={50} cy={-8} r={22} fill="none" stroke={GOLD} strokeWidth={4} /></svg></div>}
      <Tag f={f} at={tMissed} text="MISSED BY FIRST SCREENING" color={GOLD} x={Math.min(780, SICK[MISSED].x + 60)} y={SICK[MISSED].y + 210} rot={-4} size={30} until={tMost + 10} />
      {f >= tMost && <div style={{ position: "absolute", left: 560, top: 420, width: 420, textAlign: "center", transform: `scale(${sp(f, tMost, 11, 220)})` }}>
        <svg width={260} height={340} viewBox="-130 -170 260 340"><circle cy={-110} r={50} fill={PAPER} stroke="#111" strokeWidth={8} /><path d="M-20 -110 Q0 -90 20 -110" stroke="#111" strokeWidth={6} fill="none" /><circle cx={-18} cy={-124} r={6} /><circle cx={18} cy={-124} r={6} />
          <path d="M-70 -40 Q0 -70 70 -40 L60 150 L-60 150 Z" fill="#7fc8a9" stroke="#111" strokeWidth={8} /></svg>
        <div style={{ fontFamily: "Alfa Slab One", fontSize: 54, color: "#fff", WebkitTextStroke: "3px #111" }}>NO SYMPTOMS</div></div>}
      {sheriff}
      <Source text="Cambridge RADAR study · Nature Health · ~4,000 screened, 13/13 found" />
    </AbsoluteFill>;
  } else {
    const toLoop = f >= LOOP;
    scene = <><Starfield f={f} />
      {[0, 1, 2].map((i) => <CaseCard key={i} i={i} f={f} at={[tPlanetF, tPadlock, tPatients][i] - 4} x={CARD_X[i]} y={540} rot={[-6, 2, 7][i]} locked={i === 1 ? tPadlock : -1}
        stamp={["CANDIDATE", "LOCKED", "13/13 ✓"][i]} stampAt={[tPlanetF, tPadlock, tPatients][i] + 10} stampColor={[GOLD, RED, "#2a9d5c"][i]} />)}
      {f >= facts && !toLoop && <div style={{ position: "absolute", left: 330, right: 0, top: 900, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 76, color: GOLD, WebkitTextStroke: "5px #111", transform: `scale(${sp(f, facts, 10, 220)}) rotate(-3deg)` }}>FACTS FIRST.</div>}
      {sheriff}</>;
  }

  const capTop = 1330;
  return <AbsoluteFill style={{ background: "#05040c", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: cam, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{scene}</AbsoluteFill>
    {/* HUD */}
    {act === 1 && <Counter label="SEARCH TIME" value={`${Math.min(5, Math.floor(interpolate(f, [tFive - 20, tFive + 20], [0, 5], cl)))} h`} color={CYAN} o={interpolate(f, [tFive - 24, tFive - 12, tDwarf - 6, tDwarf], [0, 1, 1, 0], cl)} />}
    {act === 1 && <Counter label="DIAMETER · UP TO" value={`${Math.round(interpolate(f, [tNineH, tWide + 10], [0, 900], cl))} km`} color={GOLD} o={interpolate(f, [tNineH - 10, tNineH, tTwist - 8, tTwist], [0, 1, 1, 0], cl)} />}
    {act === 3 && <Counter label={f < tAIfound ? "PEOPLE SCANNED" : "AI FOUND"} value={f < tAIfound ? Math.round(interpolate(f, [tFour - 6, tFour + 50], [0, 4000], cl)).toLocaleString("en-US") : `${Math.floor(interpolate(f, [tAIfound, tAll + 30], [0, 13], cl))} / 13`} color={f < tAIfound ? GREEN : GOLD} o={interpolate(f, [c3 + 30, c3 + 40, tEven - 6, tEven], [0, 1, 1, 0], cl)} y={150} />}
    <div style={{ position: "absolute", left: 50, top: 60, fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, letterSpacing: 3, color: "#fff" }}>
      <span style={{ background: GOLD, color: "#111", padding: "6px 14px", borderRadius: 8 }}>SHERIFF BYTE · CASE FILES · WK 50</span></div>
    <CaseMeter act={act} />
    <Captions words={W} accent={accent} top={capTop} />
    <Flash at={tVault} color="#ffffff" /><Flash at={tDot} color={GOLD} /><Flash at={tLocked2} color="#ffffff" /><Flash at={tAll} color={GOLD} /><Flash at={tPatients} color="#ffffff" />
    <Vignette />

    {/* audio: voice, score (ducked under speech), foley */}
    <Audio src={staticFile("sheriff3/vo_ep3.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff3/score_ep3.mp3")} volume={(fr) => { const t = fr / FPS + OFF; const talking = W.some((w) => t >= w.start - 0.05 && t <= w.end + 0.15); return (talking ? 0.26 : 0.42) * interpolate(fr, [D - 20, D], [1, 0.7], cl); }} />
    {sfx(tVault - 2, "vault", 0.5)}{sfx(tThree, "swap", 0.3)}{[c1, c2, c3, facts - 6].map((k) => sfx(k - 9, "swap", 0.45))}
    {sfx(tStudent + 4, "typing", 0.5)}{sfx(tSearched - 10, "servo", 0.45)}{sfx(tDot, "blip", 0.55)}{sfx(tDwarf - 6, "sparkle", 0.4)}{sfx(tMIT + 4, "stamp", 0.55)}{sfx(tCo, "blip", 0.35)}
    {sfx(c2 - 22, "zoom", 0.45)}{sfx(c2 + 2, "vault", 0.35)}{sfx(tWeak, "lockclick", 0.5)}{sfx(tWeak + 9, "lockclick", 0.45)}{sfx(tWeak + 18, "lockclick", 0.45)}{sfx(tNobody, "stamp", 0.5)}{sfx(tLocked2 - 4, "vault", 0.7)}
    {sfx(c3 - 22, "zoom", 0.45)}{sfx(tFour - 6, "hum", 0.4)}{sfx(tAll, "sparkle", 0.45)}{sfx(tMissed, "blip", 0.5)}
    {sfx(fin - 22, "zoom", 0.4)}{sfx(tPlanetF + 6, "stamp", 0.45)}{sfx(tPadlock + 10, "stamp", 0.45)}{sfx(tPatients + 10, "stamp", 0.5)}{sfx(LOOP - 8, "zoom", 0.4)}
  </AbsoluteFill>;
};
