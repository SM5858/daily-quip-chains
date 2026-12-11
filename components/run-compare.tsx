import Link from "next/link";
import { mediaUrl } from "@/lib/chain-data";
import { changeCount, collapseUnchanged, diffLines, sameText } from "@/lib/diff";
import { formatDateTime } from "@/lib/date";
import { Badge, Card, Duration, StatTile } from "@/components/ui";
import type { ChainRun, ChainRunStep } from "@/lib/types";

export type RunWithSteps = { run: ChainRun; steps: ChainRunStep[] };

function StatusBadge({ status }: { status: ChainRun["status"] }) {
  if (status === "ok") return <Badge tone="ok">ok</Badge>;
  if (status === "error") return <Badge tone="danger">error</Badge>;
  return <Badge tone="warn">running</Badge>;
}

function ColumnHeader({
  side,
  run,
}: {
  side: "Earlier run" | "Later run";
  run: ChainRun;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          {side}
        </p>
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <Duration ms={run.latency_ms} />
          <StatusBadge status={run.status} />
        </div>
      </div>
      <p className="mt-2 text-sm font-medium">{formatDateTime(run.created_at)}</p>
      <Link
        href={`/runs/${run.id}`}
        className="mt-1 inline-block text-xs font-medium text-accent hover:underline"
      >
        Full receipt
      </Link>
    </div>
  );
}

/** One line of a prompt diff: a marker column, then the line itself. */
function DiffRow({ mark, text }: { mark: "same" | "added" | "removed"; text: string }) {
  const tone =
    mark === "added"
      ? "bg-ok-soft text-ok"
      : mark === "removed"
        ? "bg-danger-soft text-danger"
        : "text-muted";

  return (
    <div className={`flex gap-2 whitespace-pre-wrap break-words px-2 ${tone}`}>
      <span aria-hidden className="select-none font-bold">
        {mark === "added" ? "+" : mark === "removed" ? "−" : " "}
      </span>
      <span className="min-w-0 flex-1">{text || " "}</span>
    </div>
  );
}

function PlainLines({ text }: { text: string }) {
  return (
    <div className="overflow-x-auto rounded-lg bg-surface-2 py-2 font-mono text-xs leading-relaxed">
      {text.split("\n").map((line, index) => (
        <DiffRow key={index} mark="same" text={line} />
      ))}
    </div>
  );
}

/** The difference between two texts, or the text itself when there is none. */
function DiffBlock({ before, after }: { before: string; after: string }) {
  if (sameText(before, after)) return <PlainLines text={after} />;

  const lines = collapseUnchanged(diffLines(before, after));

  return (
    <div className="overflow-x-auto rounded-lg bg-surface-2 py-2 font-mono text-xs leading-relaxed">
      {lines.map((line, index) =>
        line === null ? (
          <div
            key={`gap-${index}`}
            aria-hidden
            className="select-none px-2 text-center text-muted"
          >
            ···
          </div>
        ) : (
          <DiffRow key={index} mark={line.mark} text={line.text} />
        )
      )}
    </div>
  );
}

/** What one run produced at one step, or why it did not. */
function StepOutput({ step }: { step: ChainRunStep | undefined }) {
  if (!step) {
    return (
      <p className="text-xs text-muted">
        This run had no step in this position — the chain had a different shape
        when it ran.
      </p>
    );
  }

  const image = mediaUrl(step.output_image_path);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        {step.model && <span className="font-mono">{step.model}</span>}
        <Duration ms={step.latency_ms} />
        {step.status === "ok" ? (
          <Badge tone="ok">ok</Badge>
        ) : (
          <Badge tone="danger">error</Badge>
        )}
      </div>

      {step.error_message && (
        <p className="mb-2 rounded-lg bg-danger-soft p-3 text-xs text-danger">
          {step.error_message}
        </p>
      )}

      {image && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={image}
          alt={`Image produced at step ${step.position}`}
          className="mb-2 max-h-64 w-auto rounded-lg border border-line"
        />
      )}

      {step.output_text ? (
        <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          {step.output_text}
        </div>
      ) : (
        !image && <p className="text-xs text-muted">No text came back.</p>
      )}
    </div>
  );
}

/**
 * Two runs of the same chain, step for step.
 *
 * The outputs sit side by side because that is the judgement being made — did
 * the edit help? The prompts do not: two long prompts side by side is a
 * spot-the-difference puzzle, so what goes between them is the diff, which
 * answers the only question asked of them.
 */
export default function RunCompare({
  earlier,
  later,
}: {
  earlier: RunWithSteps;
  later: RunWithSteps;
}) {
  const positions = [
    ...new Set([...earlier.steps, ...later.steps].map((step) => step.position)),
  ].sort((a, b) => a - b);

  const stepAt = (side: RunWithSteps, position: number) =>
    side.steps.find((step) => step.position === position);

  const sameInput = sameText(
    earlier.run.input_text ?? "",
    later.run.input_text ?? ""
  );

  // How many steps were actually edited between the two runs, which is a
  // different number from how many prompts came out different.
  let templatesKnown = 0;
  let stepsEdited = 0;
  let promptsChanged = 0;

  for (const position of positions) {
    const before = stepAt(earlier, position);
    const after = stepAt(later, position);

    if (!sameText(before?.prompt_sent ?? "", after?.prompt_sent ?? "")) {
      promptsChanged += 1;
    }

    if (
      typeof before?.template_used === "string" &&
      typeof after?.template_used === "string"
    ) {
      templatesKnown += 1;
      if (!sameText(before.template_used, after.template_used)) {
        stepsEdited += 1;
      }
    }
  }

  const earlierMs = earlier.run.latency_ms;
  const laterMs = later.run.latency_ms;
  const delta =
    earlierMs !== null && laterMs !== null ? laterMs - earlierMs : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <ColumnHeader side="Earlier run" run={earlier.run} />
        <ColumnHeader side="Later run" run={later.run} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile label="Steps compared" value={positions.length} />
        {templatesKnown > 0 ? (
          <StatTile
            label="Steps you edited"
            value={stepsEdited}
            hint={
              promptsChanged > stepsEdited
                ? `${promptsChanged} prompts came out different — earlier steps do not repeat themselves`
                : undefined
            }
          />
        ) : (
          <StatTile
            label="Prompts that changed"
            value={promptsChanged}
            hint="This run pair predates the template log"
          />
        )}
        <StatTile
          label="Time difference"
          value={
            delta === null
              ? "—"
              : `${delta > 0 ? "+" : ""}${(delta / 1000).toFixed(1)} s`
          }
          hint="Later run against earlier"
        />
      </div>

      <Card
        title="What both runs were given"
        hint="A comparison only means something if the input was held still."
        action={
          sameInput ? (
            <Badge tone="ok">identical input</Badge>
          ) : (
            <Badge tone="warn">different input</Badge>
          )
        }
      >
        {sameInput ? (
          <>
            {earlier.run.input_image_path && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={mediaUrl(earlier.run.input_image_path) ?? ""}
                alt="The image both runs were started with"
                className="mb-3 max-h-56 w-auto rounded-lg border border-line"
              />
            )}
            <p className="text-sm">
              {earlier.run.input_text || (
                <span className="text-muted">
                  Nothing — the first step is self-contained.
                </span>
              )}
            </p>
          </>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <p className="text-sm">
              {earlier.run.input_text || (
                <span className="text-muted">No text input.</span>
              )}
            </p>
            <p className="text-sm">
              {later.run.input_text || (
                <span className="text-muted">No text input.</span>
              )}
            </p>
          </div>
        )}
      </Card>

      {positions.map((position) => {
        const before = stepAt(earlier, position);
        const after = stepAt(later, position);

        const beforePrompt = before?.prompt_sent ?? "";
        const afterPrompt = after?.prompt_sent ?? "";
        const promptChanged = !sameText(beforePrompt, afterPrompt);

        // The template is what an admin edits; the sent prompt is that
        // template with earlier steps' answers poured into it. Only the first
        // of those is a decision, so when both runs recorded their templates
        // the badge speaks about the template and nothing else.
        const beforeTemplate = before?.template_used ?? null;
        const afterTemplate = after?.template_used ?? null;
        const canCompareTemplates =
          beforeTemplate !== null && afterTemplate !== null;
        const templateChanged =
          canCompareTemplates && !sameText(beforeTemplate, afterTemplate);

        const editedLines = templateChanged
          ? changeCount(diffLines(beforeTemplate ?? "", afterTemplate ?? ""))
          : 0;
        const promptLines = promptChanged
          ? changeCount(diffLines(beforePrompt, afterPrompt))
          : 0;

        return (
          <Card
            key={position}
            title={`Step ${position} · ${after?.label ?? before?.label ?? ""}`}
            hint={
              before && after && before.label !== after.label
                ? `Renamed from “${before.label}”`
                : undefined
            }
            action={
              canCompareTemplates ? (
                templateChanged ? (
                  <Badge tone="accent">
                    step edited · {editedLines} line
                    {editedLines === 1 ? "" : "s"}
                  </Badge>
                ) : (
                  <Badge tone="neutral">step not touched</Badge>
                )
              ) : promptChanged ? (
                <Badge tone="accent">
                  prompt changed · {promptLines} line
                  {promptLines === 1 ? "" : "s"}
                </Badge>
              ) : (
                <Badge tone="neutral">same prompt</Badge>
              )
            }
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:border-r md:border-line md:pr-5">
                <StepOutput step={before} />
              </div>
              <StepOutput step={after} />
            </div>

            {canCompareTemplates && (
              <details className="mt-4 border-t border-line pt-3" open={templateChanged}>
                <summary className="cursor-pointer text-xs font-medium text-muted transition-colors hover:text-foreground">
                  {templateChanged
                    ? "What you changed in this step"
                    : "This step's template — the same both times"}
                </summary>
                <div className="mt-2 max-h-80 overflow-auto">
                  <DiffBlock
                    before={beforeTemplate ?? ""}
                    after={afterTemplate ?? ""}
                  />
                </div>
              </details>
            )}

            <details className="mt-3 border-t border-line pt-3">
              <summary className="cursor-pointer text-xs font-medium text-muted transition-colors hover:text-foreground">
                {promptChanged
                  ? "What the model actually received, and how it differed"
                  : "What the model actually received"}
              </summary>
              {canCompareTemplates && promptChanged && !templateChanged && (
                <p className="mt-2 text-xs text-muted">
                  Nothing was edited here. This moved anyway, because the step
                  before it did not answer the same way twice and its answer is
                  part of this prompt.
                </p>
              )}
              <div className="mt-2 max-h-80 overflow-auto">
                <DiffBlock before={beforePrompt} after={afterPrompt} />
              </div>
            </details>
          </Card>
        );
      })}
    </div>
  );
}
