import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSuperadmin } from "@/lib/auth";
import { getChain, getRun, listRuns } from "@/lib/chain-data";
import AppNav from "@/components/app-nav";
import ComparePicker from "@/components/compare-picker";
import RerunButton from "@/components/rerun-button";
import RunCompare, { type RunWithSteps } from "@/components/run-compare";
import { Card, EmptyState, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? null;

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { profile } = await requireSuperadmin();
  const { id } = await params;
  const query = await searchParams;

  const chain = await getChain(id);
  if (!chain) notFound();

  const runs = await listRuns(id, 60);

  const aId = first(query.a);
  const bId = first(query.b);
  const asked = Boolean(aId && bId);

  let earlier: RunWithSteps | null = null;
  let later: RunWithSteps | null = null;

  if (aId && bId && aId !== bId) {
    const found = await Promise.all([getRun(aId), getRun(bId)]);

    // Both runs have to belong to THIS chain. The ids come from the URL, so
    // "a run of another chain" is a request someone can type, and lining two
    // unrelated chains up step for step would be nonsense, not an error.
    const valid = found.filter(
      (one): one is RunWithSteps => one !== null && one.run.chain_id === id
    );

    if (valid.length === 2) {
      // Whichever way round they were asked for, the older one goes on the
      // left, so "Earlier run" is a fact about the run and not about the URL.
      valid.sort(
        (x, y) =>
          new Date(x.run.created_at).getTime() -
          new Date(y.run.created_at).getTime()
      );
      earlier = valid[0];
      later = valid[1];
    }
  }

  return (
    <>
      <AppNav profile={profile} />

      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <Link
          href={`/chains/${chain.id}`}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
        >
          ← {chain.name}
        </Link>

        <PageHeader
          eyebrow="Compare"
          title={`Two runs of ${chain.name}`}
          description="Step for step: what each run sent, what came back, and exactly which lines of the prompt moved in between. This is how an edit to a step gets judged on evidence instead of memory."
        />

        {runs.length < 2 ? (
          <EmptyState>
            This chain has {runs.length === 0 ? "no runs" : "only one run"} so
            far. Run it{" "}
            <Link
              href={`/chains/${chain.id}`}
              className="font-medium text-accent hover:underline"
            >
              once more
            </Link>{" "}
            and there will be something to compare.
          </EmptyState>
        ) : (
          <div className="flex flex-col gap-6">
            <Card
              title="Which two runs"
              hint="The link carries both run ids, so a comparison can be kept or sent on."
            >
              <ComparePicker
                chainId={chain.id}
                runs={runs}
                earlierId={earlier?.run.id}
                laterId={later?.run.id}
              />
            </Card>

            {earlier && later ? (
              <>
                <RunCompare earlier={earlier} later={later} />

                <Card
                  title="Keep going"
                  hint="Edit a step, then feed the same input through again — this page will be waiting with the next comparison."
                >
                  <RerunButton runId={later.run.id} prominent />
                </Card>
              </>
            ) : (
              <EmptyState>
                {asked
                  ? "Those two runs could not be compared — pick two different runs of this chain above."
                  : "Pick two runs above to compare them."}
              </EmptyState>
            )}
          </div>
        )}
      </main>
    </>
  );
}
