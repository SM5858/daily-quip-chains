"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { rerunChainAction } from "@/app/chains/actions";
import { idleState } from "@/lib/action-state";

function Submit({ prominent }: { prominent: boolean }) {
  const { pending } = useFormStatus();

  const className = prominent
    ? "h-10 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90 disabled:opacity-50"
    : "text-xs font-medium text-accent transition-opacity hover:underline disabled:opacity-50";

  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Running it again…" : "Re-run this same input"}
    </button>
  );
}

/**
 * Feeds an earlier run's input back through the chain as it stands now, and
 * lands on the two runs side by side. The action redirects on success, so the
 * only message this ever shows is a failure.
 */
export default function RerunButton({
  runId,
  prominent = false,
}: {
  runId: string;
  prominent?: boolean;
}) {
  const [state, action] = useActionState(rerunChainAction, idleState);

  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="run_id" value={runId} />
      <Submit prominent={prominent} />
      {state.status === "error" && (
        <span className="text-xs text-danger">{state.message}</span>
      )}
    </form>
  );
}
