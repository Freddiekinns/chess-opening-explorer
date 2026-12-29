import { parsePlan, type ParsedPlan } from './planReferences';
import { whenIdle } from './staticData';

/** Checking one opening's plans against its position is 20–100 ms of work on a
 *  laptop and several times that on a phone, so it's kept, and can be done early. */
const read = new Map<string, ParsedPlan>();
export function readPlan(fen: string, raw: string): ParsedPlan {
  const key = `${fen}\n${raw}`;
  let plan = read.get(key);
  if (!plan) read.set(key, (plan = parsePlan(fen, raw)));
  return plan;
}

/** Reads plans while the browser is idle, one at a time so none of it is felt. */
export function readPlansAhead(fen: string, plans: string[], onDone?: () => void): void {
  if (plans.length === 0) return onDone?.();
  whenIdle(() => {
    readPlan(fen, plans[0]);
    readPlansAhead(fen, plans.slice(1), onDone);
  });
}
