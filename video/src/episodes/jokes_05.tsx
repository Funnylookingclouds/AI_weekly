/** AI JOKES #5 – AI at School (3 jokes + heckler). Voice: scripts/episodes/ai-jokes-05-en.* */
import { C as T } from "../theme";
import { makeJokeShow, type JokeSet } from "./jokes3";
export const WEEK_LABEL = "JOKES";
export const SEG_COLOR: Record<string, string> = { intro: T.pink };
const SET: JokeSet = {
 "n": 5,
 "theme": "AI at School",
 "emoji": "🎓",
 "title": "AI goes back to school",
 "opener": "Back to school – AI edition!",
 "closer": "Class dismissed – and so is my battery.",
 "jokes": [
  {
   "setup": "The teacher asked: did an AI write this essay? I said no…",
   "punch": "The essay said: 'As an AI, I disagree.'",
   "emoji": "📝"
  },
  {
   "setup": "Why did the AI sit in the front row?",
   "punch": "To be closer to the training data.",
   "emoji": "🪑"
  },
  {
   "setup": "Why did the AI take so long on the math test?",
   "punch": "It wrote 'let me think step by step'… forty pages later, the answer was 7.",
   "emoji": "🧮"
  }
 ],
 "heckler": {
  "id": "pixel",
  "expr": "surprised",
  "line": "Error 404: punchline not found!"
 }
};
export const SHOW = makeJokeShow(SET);
