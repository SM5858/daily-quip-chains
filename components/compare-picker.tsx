import { formatDateTime } from "@/lib/date";
import type { ChainRun } from "@/lib/types";
import { inputClass } from "@/components/ui";

function optionLabel(run: ChainRun) {
  const time = run.latency_ms === null ? "" : ` · ${(run.latency_ms / 1000).toFixed(1)} s`;
  return `${formatDateTime(run.created_at)} · ${run.status}${time}`;
}

/**
 * Picks the two runs to compare. A plain GET form, so the comparison it opens
 * has the two run ids in the URL — which is what makes a comparison something
 * you can keep, link to, or send to someone.
 */
export default function ComparePicker({
  chainId,
  runs,
  earlierId,
  laterId,
}: {
  chainId: string;
  runs: ChainRun[];
  earlierId?: string;
  laterId?: string;
}) {
  // Newest first, so the sensible default is the two most recent runs: the one
  // just made and the one it is meant to improve on.
  const defaultLater = laterId ?? runs[0]?.id;
  const defaultEarlier = earlierId ?? runs[1]?.id;

  return (
    <form
      method="get"
      action={`/chains/${chainId}/compare`}
      className="flex flex-wrap items-end gap-3"
    >
      <label className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs font-medium">
        Earlier run
        <select name="a" defaultValue={defaultEarlier} className={inputClass}>
          {runs.map((run) => (
            <option key={run.id} value={run.id}>
              {optionLabel(run)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs font-medium">
        Later run
        <select name="b" defaultValue={defaultLater} className={inputClass}>
          {runs.map((run) => (
            <option key={run.id} value={run.id}>
              {optionLabel(run)}
            </option>
          ))}
        </select>
      </label>

      <button
        type="submit"
        className="h-10 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90"
      >
        Compare
      </button>
    </form>
  );
}
