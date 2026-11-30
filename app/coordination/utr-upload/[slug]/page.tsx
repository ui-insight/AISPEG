import Link from "next/link";
import { notFound } from "next/navigation";
import {
  allUtrPreviews,
  utrPreview,
  type UtrPreview,
  type UtrPreviewField,
  type UtrPreviewPerson,
} from "@/lib/utr-preview";
import {
  UTR_FORM_FIELDS,
  UTR_INTENDED_USES,
  UTR_PILLAR_CHOICES,
  UTR_REQUEST_TYPES,
  type UtrFieldKey,
} from "@/lib/utr-export";

export function generateStaticParams() {
  return allUtrPreviews().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = utrPreview(slug);
  return {
    title: p ? `${p.requestName.value} — UTR Upload` : "UTR Upload",
    description: "One project as it will be submitted on the Unified Technology Request form.",
  };
}

// Hand-written values are drafts until the owner signs off.
const DRAFT_FIELDS: ReadonlySet<UtrFieldKey> = new Set([
  "shortDescription",
  "justification",
  "intendedUse",
]);

export default async function UtrUploadRequestPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const all = allUtrPreviews();
  const index = all.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const p = all[index];
  const prev = all[index - 1];
  const next = all[index + 1];

  return (
    <div className="max-w-3xl">
      <nav className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          href="/coordination/utr-upload"
          className="text-ink-muted underline decoration-brand-clearwater decoration-[1.5px] underline-offset-4"
        >
          All requests
        </Link>
        <span className="flex gap-4">
          {prev && (
            <Link
              href={`/coordination/utr-upload/${prev.slug}`}
              className="text-ink-muted underline decoration-brand-clearwater decoration-[1.5px] underline-offset-4"
            >
              ← {prev.requestName.value}
            </Link>
          )}
          {next && (
            <Link
              href={`/coordination/utr-upload/${next.slug}`}
              className="text-ink-muted underline decoration-brand-clearwater decoration-[1.5px] underline-offset-4"
            >
              {next.requestName.value} →
            </Link>
          )}
        </span>
      </nav>

      <h1 className="mt-6 text-3xl font-black tracking-tight text-ui-charcoal">
        {p.requestName.value}
      </h1>
      <p className="mt-2 text-sm text-ink-subtle">
        Unified Technology Request, as it will be uploaded · request {index + 1} of{" "}
        {all.length} ·{" "}
        <Link
          href={`/portfolio/${p.slug}`}
          className="underline decoration-brand-clearwater decoration-[1.5px] underline-offset-4"
        >
          project page
        </Link>
      </p>

      <Readiness p={p} />

      <form
        aria-label={`Unified Technology Request preview for ${p.requestName.value}`}
        className="mt-8 space-y-7 rounded-lg border border-gray-200 bg-white p-5 sm:p-8"
      >
        {UTR_FORM_FIELDS.map(({ key, label, required }) => (
          <FormField key={key} id={`field-${key}`} label={label} required={required} draft={DRAFT_FIELDS.has(key)} field={p[key]}>
            <FieldValue fieldKey={key} p={p} />
          </FormField>
        ))}
      </form>
    </div>
  );
}

function Readiness({ p }: { p: UtrPreview }) {
  if (p.ready && p.recommended.length === 0) {
    return (
      <p className="mt-5 text-sm font-semibold text-ui-charcoal">
        Ready to upload. Every field has a value.
      </p>
    );
  }
  return (
    <div className="mt-5 space-y-2 rounded-lg bg-surface-alt p-4 text-sm">
      <p className="font-semibold text-ui-charcoal">
        {p.ready ? "Ready to upload." : "Blocked: TDX won't accept this request yet."}
      </p>
      {p.blocking.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-ui-charcoal">
          {p.blocking.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
      {p.recommended.length > 0 && (
        <>
          <p className="text-ink-muted">Worth filling before upload:</p>
          <ul className="list-disc space-y-1 pl-5 text-ink-muted">
            {p.recommended.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function FormField({
  id,
  label,
  required,
  draft,
  field,
  children,
}: {
  id: string;
  label: string;
  required: boolean;
  draft: boolean;
  field: UtrPreviewField<unknown>;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="min-w-0">
      <legend id={id} className="text-sm font-bold text-ui-charcoal">
        {label}
        {required && (
          <span className="ml-0.5 text-red-700" aria-label="required">
            *
          </span>
        )}
      </legend>
      <div className="mt-2">{children}</div>
      <p className="mt-1.5 text-xs text-ink-subtle">
        {field.source === "missing"
          ? `Missing${field.note ? `: ${field.note}` : ""}`
          : field.source === "override"
            ? draft
              ? "Drafted, awaiting owner review"
              : "Set by hand"
            : `From the portfolio${field.note ? `: ${field.note}` : ""}`}
      </p>
    </fieldset>
  );
}

const boxClass =
  "rounded border border-gray-300 bg-surface-alt px-3 py-2 text-sm text-ui-charcoal";

function Empty() {
  return <div className={`${boxClass} italic text-ink-subtle`}>No value</div>;
}

function Person({ person }: { person: UtrPreviewPerson }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className="font-semibold">{person.name}</span>
      <span className={person.hasEmail ? "text-xs text-ink-subtle" : "text-xs font-semibold text-red-700"}>
        {person.hasEmail ? "email on file" : "no email on file"}
      </span>
    </span>
  );
}

function Choices({
  labelledBy,
  options,
  selected,
  multiple,
}: {
  labelledBy: string;
  options: readonly string[];
  selected: readonly string[];
  multiple: boolean;
}) {
  return (
    <div role={multiple ? "group" : "radiogroup"} aria-labelledby={labelledBy} className="space-y-1.5">
      {options.map((option) => {
        const checked = selected.includes(option);
        return (
          <div
            key={option}
            className={`flex items-start gap-2.5 text-sm ${checked ? "font-semibold text-ui-charcoal" : "text-ink-subtle"}`}
          >
            <span
              role={multiple ? "checkbox" : "radio"}
              aria-checked={checked}
              aria-disabled="true"
              aria-label={option}
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border-2 ${
                multiple ? "rounded-sm" : "rounded-full"
              } ${checked ? "border-ui-charcoal bg-ui-charcoal" : "border-gray-300 bg-white"}`}
            >
              {checked && (
                <span
                  aria-hidden="true"
                  className={multiple ? "h-2 w-1 -translate-y-px rotate-45 border-b-2 border-r-2 border-white" : "h-1.5 w-1.5 rounded-full bg-white"}
                />
              )}
            </span>
            <span aria-hidden="true">{option}</span>
          </div>
        );
      })}
    </div>
  );
}

function FieldValue({ fieldKey, p }: { fieldKey: UtrFieldKey; p: UtrPreview }) {
  switch (fieldKey) {
    case "contacts": {
      const people = p.contacts.value ?? [];
      if (people.length === 0) return <Empty />;
      return (
        <div className={`${boxClass} space-y-1`}>
          {people.map((person) => (
            <div key={person.name}>
              <Person person={person} />
            </div>
          ))}
        </div>
      );
    }
    case "requestor":
      return p.requestor.value ? (
        <div className={boxClass}>
          <Person person={p.requestor.value} />
        </div>
      ) : (
        <Empty />
      );
    case "requestType":
      return (
        <Choices
          labelledBy={`field-${fieldKey}`}
          options={UTR_REQUEST_TYPES}
          selected={p.requestType.value ? [p.requestType.value] : []}
          multiple={false}
        />
      );
    case "strategicPillars":
      return (
        <Choices
          labelledBy={`field-${fieldKey}`}
          options={Object.values(UTR_PILLAR_CHOICES)}
          selected={p.strategicPillars.value ?? []}
          multiple
        />
      );
    case "intendedUse":
      return (
        <Choices
          labelledBy={`field-${fieldKey}`}
          options={UTR_INTENDED_USES}
          selected={p.intendedUse.value ?? []}
          multiple
        />
      );
    case "justification":
    case "shortDescription": {
      const text = p[fieldKey].value;
      if (!text) return <Empty />;
      return (
        <div className={`${boxClass} space-y-3 leading-relaxed`}>
          {text.split("\n\n").map((para, i) => {
            const m = para.match(/^([A-Z][A-Za-z ]+):\s([\s\S]*)$/);
            return m ? (
              <p key={i}>
                <span className="font-semibold">{m[1]}:</span> {m[2]}
              </p>
            ) : (
              <p key={i}>{para}</p>
            );
          })}
        </div>
      );
    }
    case "acctDept":
    case "requestName": {
      const value = p[fieldKey].value;
      return value ? <div className={boxClass}>{value}</div> : <Empty />;
    }
  }
}
