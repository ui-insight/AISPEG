// ============================================================
// UTR upload preview — what the site may show of the TDX export
// ============================================================
// /coordination/utr-upload renders each export record the way the
// Unified Technology Request form lays it out. The records carry owner
// emails (lib/utr-owner-emails.ts), which the site never renders, so
// pages read this view model instead: each person keeps a name and a
// `hasEmail` flag, never the address.
//
// `server-only` keeps the export module, and the emails inside it, out
// of any client bundle.
// ============================================================

import "server-only";
import { projects, type ProjectStatus } from "./portfolio";
import {
  buildUtrRecords,
  utrGaps,
  type UtrFieldSource,
  type UtrIntendedUse,
  type UtrPerson,
  type UtrRecord,
  type UtrRequestType,
} from "./utr-export";

export interface UtrPreviewPerson {
  name: string;
  hasEmail: boolean;
}

export interface UtrPreviewField<T> {
  value: T | null;
  source: UtrFieldSource;
  note?: string;
}

export interface UtrPreview {
  slug: string;
  status: ProjectStatus;
  ready: boolean;
  blocking: string[];
  recommended: string[];
  contacts: UtrPreviewField<UtrPreviewPerson[]>;
  requestType: UtrPreviewField<UtrRequestType>;
  requestor: UtrPreviewField<UtrPreviewPerson>;
  acctDept: UtrPreviewField<string>;
  requestName: UtrPreviewField<string>;
  shortDescription: UtrPreviewField<string>;
  justification: UtrPreviewField<string>;
  strategicPillars: UtrPreviewField<string[]>;
  intendedUse: UtrPreviewField<UtrIntendedUse[]>;
}

function person(p: UtrPerson): UtrPreviewPerson {
  return { name: p.name, hasEmail: p.email !== null };
}

function toPreview(record: UtrRecord): UtrPreview {
  const gaps = utrGaps(record);
  const blocking = gaps.filter((g) => g.severity === "blocking").map((g) => g.message);
  const status = projects.find((p) => p.slug === record.slug)!.status;
  return {
    slug: record.slug,
    status,
    ready: blocking.length === 0,
    blocking,
    recommended: gaps.filter((g) => g.severity === "recommended").map((g) => g.message),
    contacts: { ...record.contacts, value: record.contacts.value?.map(person) ?? null },
    requestType: record.requestType,
    requestor: {
      ...record.requestor,
      value: record.requestor.value ? person(record.requestor.value) : null,
    },
    acctDept: record.acctDept,
    requestName: record.requestName,
    shortDescription: record.shortDescription,
    justification: record.justification,
    strategicPillars: record.strategicPillars,
    intendedUse: record.intendedUse,
  };
}

export function allUtrPreviews(): UtrPreview[] {
  return buildUtrRecords().map(toPreview);
}

export function utrPreview(slug: string): UtrPreview | null {
  return allUtrPreviews().find((p) => p.slug === slug) ?? null;
}
