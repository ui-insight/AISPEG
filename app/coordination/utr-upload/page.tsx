import Link from "next/link";
import { allUtrPreviews } from "@/lib/utr-preview";
import { UTR_EXCLUDED_STATUSES } from "@/lib/utr-export";

export const metadata = {
  title: "UTR Upload — Coordination",
  description:
    "Every project prepared for bulk upload into the Unified Technology Request form in TeamDynamix, laid out as the form asks for it.",
};

export default function UtrUploadPage() {
  const previews = allUtrPreviews();
  const ready = previews.filter((p) => p.ready);
  const blocked = previews.filter((p) => !p.ready);

  return (
    <div className="space-y-10">
      <section className="max-w-3xl">
        <h1 className="text-3xl font-black tracking-tight text-ui-charcoal">
          UTR upload preview
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          The project inventory, prepared for bulk upload into OIT&apos;s Unified
          Technology Request form in TeamDynamix. Each request opens in the
          order and wording of the form, so an owner can check exactly what
          will be submitted under their name.
        </p>
        <p className="mt-3 text-sm text-ink-subtle">
          {previews.length} projects ({UTR_EXCLUDED_STATUSES.join(", ")} projects
          are left out). User stories, intended use, and justifications are
          drafts awaiting owner review.
        </p>
      </section>

      <dl className="grid max-w-xl grid-cols-2 gap-4">
        <div className="rounded-lg border border-gray-200 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Ready to upload
          </dt>
          <dd className="mt-1 text-3xl font-black text-ui-charcoal">{ready.length}</dd>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Blocked
          </dt>
          <dd className="mt-1 text-3xl font-black text-ui-charcoal">{blocked.length}</dd>
        </div>
      </dl>

      <RequestTable title="Blocked" previews={blocked} showReason />
      <RequestTable title="Ready to upload" previews={ready} />
    </div>
  );
}

function RequestTable({
  title,
  previews,
  showReason = false,
}: {
  title: string;
  previews: ReturnType<typeof allUtrPreviews>;
  showReason?: boolean;
}) {
  if (previews.length === 0) return null;
  return (
    <section>
      <h2 className="text-lg font-black text-ui-charcoal">
        {title} <span className="font-normal text-ink-subtle">({previews.length})</span>
      </h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-gray-300 text-xs uppercase tracking-wider text-ink-subtle">
            <tr>
              <th scope="col" className="py-2 pr-4 font-semibold">Request Name</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Requestor</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Acct/Dept</th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                {showReason ? "What blocks it" : "What do you need?"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {previews.map((p) => (
              <tr key={p.slug} className="align-top">
                <td className="py-2.5 pr-4">
                  <Link
                    href={`/coordination/utr-upload/${p.slug}`}
                    className="font-semibold text-ui-charcoal underline decoration-brand-clearwater decoration-[1.5px] underline-offset-4"
                  >
                    {p.requestName.value}
                  </Link>
                </td>
                <td className="py-2.5 pr-4">{p.requestor.value?.name ?? "—"}</td>
                <td className="py-2.5 pr-4 text-ink-muted">{p.acctDept.value ?? "—"}</td>
                <td className="py-2.5 pr-4 text-ink-muted">
                  {showReason ? p.blocking.join("; ") : p.requestType.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
