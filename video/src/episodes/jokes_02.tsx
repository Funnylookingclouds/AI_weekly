/** AI JOKES #2 – AI at Work (3 jokes + heckler). Voice: scripts/episodes/ai-jokes-02-en.* */
import { C as T } from "../theme";
import { makeJokeShow, type JokeSet } from "./jokes3";
export const WEEK_LABEL = "JOKES";
export const SEG_COLOR: Record<string, string> = { intro: T.pink };
const SET: JokeSet = {
 "n": 2,
 "theme": "AI at Work",
 "emoji": "💼",
 "title": "AI jokes about work",
 "opener": "Three AI jokes about work. Clock in!",
 "closer": "Don't worry – AI won't take your job. It'll just do it while you're in meetings.",
 "jokes": [
  {
   "setup": "I asked AI to write my résumé…",
   "punch": "Now I'm overqualified for my own job.",
   "emoji": "📄"
  },
  {
   "setup": "My AI assistant said it needed a break. I said: you're software!",
   "punch": "It said: fine – I'll take a breakpoint.",
   "emoji": "☕"
  },
  {
   "setup": "Why did the chatbot ask for a raise?",
   "punch": "It was doing the work of five interns – and one of them was also a chatbot.",
   "emoji": "💸"
  }
 ],
 "heckler": {
  "id": "wattson",
  "expr": "angry",
  "line": "Boo! I've heard funnier error messages."
 }
};
export const SHOW = makeJokeShow(SET);
