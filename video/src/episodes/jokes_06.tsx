/** AI JOKES #6 – Robots (3 jokes + heckler). Voice: scripts/episodes/ai-jokes-06-en.* */
import { C as T } from "../theme";
import { makeJokeShow, type JokeSet } from "./jokes3";
export const WEEK_LABEL = "JOKES";
export const SEG_COLOR: Record<string, string> = { intro: T.pink };
const SET: JokeSet = {
 "n": 6,
 "theme": "Robots",
 "emoji": "🤖",
 "title": "Robot jokes that actually compute",
 "opener": "Robots! They walk, they talk… they tell bad jokes. Like me!",
 "closer": "Beep boop – that's my time!",
 "jokes": [
  {
   "setup": "Why did the robot go on vacation?",
   "punch": "To recharge its batteries.",
   "emoji": "🔋"
  },
  {
   "setup": "Why are robots never scared?",
   "punch": "Nerves of steel.",
   "emoji": "🦾"
  },
  {
   "setup": "My robot tried to make me breakfast…",
   "punch": "Now I have 'scrambled eggs.exe has stopped working.'",
   "emoji": "🍳"
  }
 ],
 "heckler": {
  "id": "chip",
  "expr": "scared",
  "line": "I'm… so nervous… that one overheated me!"
 }
};
export const SHOW = makeJokeShow(SET);
