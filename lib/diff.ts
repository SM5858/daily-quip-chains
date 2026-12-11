/**
 * A line diff, used to show what actually changed between the prompt one run
 * sent and the prompt a later run sent for the same step.
 *
 * This is the whole point of comparing two runs: a prompt template gets edited
 * a word at a time, and "the output got better" is only a finding if you can
 * see which word did it. Showing both prompts in full leaves the reader to
 * spot the difference; showing the difference does not.
 */

export type DiffMark = "same" | "added" | "removed";

/** CRLF folded to LF — see the note in the chain actions on where CRLF enters. */
export const normalizeNewlines = (text: string) => text.replace(/\r\n?/g, "\n");

/**
 * Whether two texts say the same thing. Never compare stored prompt or
 * template text with `===`: two copies that disagree only about line endings
 * are not a change, and reporting them as one is how a one-line edit comes out
 * looking like a rewrite.
 */
export const sameText = (a: string, b: string) =>
  normalizeNewlines(a) === normalizeNewlines(b);

export type DiffLine = { text: string; mark: DiffMark };

/**
 * Prompts are short — a few hundred characters of template plus whatever the
 * previous step produced. The cap is there so that a step which pasted a very
 * long model output into the next prompt cannot turn an O(n·m) table into a
 * page that takes a second to render.
 */
const MAX_LINES = 400;

/**
 * A longest-common-subsequence diff, the same shape `diff` and `git` produce:
 * lines both sides share are `same`, lines only in `before` are `removed`, and
 * lines only in `after` are `added`.
 */
export function diffLines(before: string, after: string): DiffLine[] {
  // Independently of what is stored, a diff is about content: two copies of
  // the same text that disagree only about CRLF are not a change.
  const a = normalizeNewlines(before).split("\n").slice(0, MAX_LINES);
  const b = normalizeNewlines(after).split("\n").slice(0, MAX_LINES);

  // lengths[i][j] is the length of the longest common subsequence of a[i..]
  // and b[j..]. Filled from the end so the walk forward below can decide, at
  // every step, which side to drop by comparing the two futures.
  const lengths: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0)
  );

  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      lengths[i][j] =
        a[i] === b[j]
          ? lengths[i + 1][j + 1] + 1
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }

  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ text: a[i], mark: "same" });
      i += 1;
      j += 1;
    } else if (lengths[i + 1][j] >= lengths[i][j + 1]) {
      out.push({ text: a[i], mark: "removed" });
      i += 1;
    } else {
      out.push({ text: b[j], mark: "added" });
      j += 1;
    }
  }

  while (i < a.length) {
    out.push({ text: a[i], mark: "removed" });
    i += 1;
  }
  while (j < b.length) {
    out.push({ text: b[j], mark: "added" });
    j += 1;
  }

  return out;
}

/**
 * Drops long stretches of unchanged lines, keeping `context` of them on each
 * side of every change. A `null` entry is a gap — render it as the "unchanged
 * lines hidden" rule.
 */
export function collapseUnchanged(
  lines: DiffLine[],
  context = 2
): (DiffLine | null)[] {
  const keep = new Array<boolean>(lines.length).fill(false);

  lines.forEach((line, index) => {
    if (line.mark === "same") return;
    const from = Math.max(0, index - context);
    const to = Math.min(lines.length - 1, index + context);
    for (let at = from; at <= to; at += 1) keep[at] = true;
  });

  const out: (DiffLine | null)[] = [];
  let skipping = false;

  lines.forEach((line, index) => {
    if (keep[index]) {
      out.push(line);
      skipping = false;
      return;
    }
    // One gap marker per run of hidden lines, not one per line.
    if (!skipping) out.push(null);
    skipping = true;
  });

  return out;
}

export function changeCount(lines: DiffLine[]) {
  return lines.filter((line) => line.mark !== "same").length;
}
