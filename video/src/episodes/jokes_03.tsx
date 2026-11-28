/** AI JOKES #3 – AI Dating (3 jokes + heckler). Voice: scripts/episodes/ai-jokes-03-en.* */
import { C as T } from "../theme";
import { makeJokeShow, type JokeSet } from "./jokes3";
export const WEEK_LABEL = "JOKES";
export const SEG_COLOR: Record<string, string> = { intro: T.pink };
const SET: JokeSet = {
 "n": 3,
 "theme": "AI Dating",
 "emoji": "💘",
 "title": "AI dating jokes",
 "opener": "Love is in the air… and in the algorithm!",
 "closer": "Swipe right for more jokes!",
 "jokes": [
  {
   "setup": "Why did the two AIs break up?",
   "punch": "No chemistry. Just statistics.",
   "emoji": "💔"
  },
  {
   "setup": "I asked AI for dating advice…",
   "punch": "It said: have you tried turning yourself off and on again?",
   "emoji": "🔌"
  },
  {
   "setup": "My AI wingman told me to just be myself…",
   "punch": "…then it suggested a few updates.",
   "emoji": "🔄"
  }
 ],
 "heckler": {
  "id": "lumi",
  "expr": "smug",
  "line": "Aww… that one dimmed my bulb."
 }
};
export const SHOW = makeJokeShow(SET);
