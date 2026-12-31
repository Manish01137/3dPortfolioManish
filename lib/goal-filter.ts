/** Shared checks for 2027 goal-wall posts (client gives instant feedback, the API enforces). */
export const GOAL_MAX = 90;
export const NAME_MAX = 32;
// A short list of common English and Hindi/Hinglish slurs and swear words. Anything that slips past
// still never goes public: every post waits for Manish's approval (content/goals.ts).
const BAD = ["fuck", "shit", "bitch", "bastard", "asshole", "dick", "pussy", "cunt", "slut", "whore", "porn", "sex", "nude", "rape", "chutiya", "chutia", "madarchod", "behenchod", "bhenchod", "bc", "mc", "bsdk", "bhosdi", "gandu", "randi", "harami", "lund", "lauda", "lavda", "kutta", "kamina", "saala", "http", "www", ".com"];
const norm = (s: string) => s.toLowerCase().replace(/[@4]/g, "a").replace(/[3]/g, "e").replace(/[1!|]/g, "i").replace(/[0]/g, "o").replace(/[$5]/g, "s");

export function goalProblem(goal: string, name: string): string | null {
  const g = goal.trim(), n = name.trim();
  if (g.length < 6) return "Write a little more about your goal.";
  if (g.length > GOAL_MAX) return `Keep it under ${GOAL_MAX} characters.`;
  if (n.length > NAME_MAX) return `Keep the name under ${NAME_MAX} characters.`;
  const words = norm(`${g} ${n}`).split(/[^a-z.]+/);
  const joined = norm(`${g} ${n}`);
  if (BAD.some((b) => (b.length <= 3 && !b.includes(".") ? words.includes(b) : joined.includes(b)))) return "Please keep it friendly, with no links.";
  return null;
}
