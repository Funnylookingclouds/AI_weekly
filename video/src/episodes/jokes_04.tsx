/** AI JOKES #4 – Smart Home (3 jokes + heckler). Voice: scripts/episodes/ai-jokes-04-en.* */
import { C as T } from "../theme";
import { makeJokeShow, type JokeSet } from "./jokes3";
export const WEEK_LABEL = "JOKES";
export const SEG_COLOR: Record<string, string> = { intro: T.pink };
const SET: JokeSet = {
 "n": 4,
 "theme": "Smart Home",
 "emoji": "🏠",
 "title": "My house is smarter than me",
 "opener": "My house is smarter than me. Here's proof.",
 "closer": "At least the toaster still likes me.",
 "jokes": [
  {
   "setup": "My smart fridge started giving diet advice…",
   "punch": "Now it locks itself at midnight.",
   "emoji": "🔒"
  },
  {
   "setup": "Why did the robot vacuum quit?",
   "punch": "Everyone kept walking all over it.",
   "emoji": "🧹"
  },
  {
   "setup": "I asked my smart home to dim the lights…",
   "punch": "Now it calls me 'dim' too.",
   "emoji": "💡"
  }
 ],
 "heckler": {
  "id": "cloudy",
  "expr": "laugh",
  "line": "That joke was so dry, I almost rained on it."
 }
};
export const SHOW = makeJokeShow(SET);
