// scripts/convert-idea-export.ts
//
// Turns an OIT IDEA spreadsheet export (.xlsx from TeamDynamix) into
// the cut JSON that scripts/import-idea-requests.ts reads
// (data/oit-idea/idea-requests-<cut>.json).
//
// Columns are matched by header name, so column order may change between
// exports. Required: Title, Requestor, Acct/Dept, Created, Modified,
// Status, Description. Optional: Due, Resp Group, Responsibility. Other
// columns (the 2026-11-16 export repeats Title as "Title1") are ignored.
//
// Timestamps stay as naive wall-clock strings in the timezone the
// export was pulled in, which you declare with --timezone. The importer
// interprets them in that zone, and its keys don't depend on it. Check
// the zone against a row whose time you know: the 2026-08-02 cut was
// Pacific and the 2026-11-16 cut came out an hour later on every shared
// row (Mountain).
//
// No spreadsheet dependency: an .xlsx is a zip of XML, and this reads
// the one worksheet plus shared strings with node:zlib.
//
// Usage:
//   npx tsx scripts/convert-idea-export.ts <export.xlsx> \
//     --timezone America/Denver [--cut 2026-11-16] [--out <path.json>]

import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { inflateRawSync } from "node:zlib";

// ── Minimal zip reader ───────────────────────────────────────────────

function readZip(buf: Buffer): Map<string, Buffer> {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Not a zip file (no end-of-central-directory record).");
  const entries = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = new Map<string, Buffer>();
  for (let n = 0; n < entries; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Corrupt zip central directory.");
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOffset = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    const dataStart =
      localOffset + 30 + buf.readUInt16LE(localOffset + 26) + buf.readUInt16LE(localOffset + 28);
    const raw = buf.subarray(dataStart, dataStart + compSize);
    if (method === 0) files.set(name, raw);
    else if (method === 8) files.set(name, inflateRawSync(raw));
    else throw new Error(`Unsupported zip compression method ${method} for ${name}.`);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

// ── Minimal SpreadsheetML reader ─────────────────────────────────────

function decodeXml(s: string): string {
  return s
    .replace(/_x([0-9A-Fa-f]{4})_/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, "&");
}

/** Text of an <si> or <is> element, skipping phonetic runs. */
function richText(xml: string): string {
  const body = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "");
  return [...body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((m) => decodeXml(m[1]!)).join("");
}

function readSheet(files: Map<string, Buffer>): string[][] {
  const shared = files.get("xl/sharedStrings.xml");
  const strings = shared
    ? [...shared.toString("utf8").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => richText(m[1]!))
    : [];
  const sheetName = [...files.keys()].filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
  if (!sheetName) throw new Error("No worksheet in the workbook.");
  const xml = files.get(sheetName)!.toString("utf8");

  const colIndex = (ref: string) =>
    [...ref.replace(/\d+/g, "")].reduce((acc, ch) => acc * 26 + ch.charCodeAt(0) - 64, 0) - 1;

  const rows: string[][] = [];
  for (const rowMatch of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row: string[] = [];
    for (const c of rowMatch[1]!.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1]!;
      const inner = c[2] ?? "";
      const ref = /\br="([A-Z]+\d+)"/.exec(attrs)?.[1];
      const type = /\bt="(\w+)"/.exec(attrs)?.[1];
      const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1];
      let value = "";
      if (type === "s" && v !== undefined) value = strings[Number(v)] ?? "";
      else if (type === "inlineStr") value = richText(inner);
      else if (v !== undefined) value = decodeXml(v);
      row[ref ? colIndex(ref) : row.length] = value;
    }
    rows.push(Array.from(row, (x) => x ?? ""));
  }
  return rows;
}

// ── Excel serial dates ───────────────────────────────────────────────

const EXCEL_EPOCH_MS = Date.UTC(1899, 11, 30);

/** Serial → "YYYY-MM-DD HH:MM:SS.ffffff" (wall clock, ms precision), the 2026-08-02 cut's format. */
function serialToNaive(serial: string): string {
  const ms = Math.round(Number(serial) * 86_400_000);
  if (!Number.isFinite(ms)) throw new Error(`Not an Excel date serial: ${serial}`);
  const iso = new Date(EXCEL_EPOCH_MS + ms).toISOString(); // YYYY-MM-DDTHH:MM:SS.mmmZ
  return `${iso.slice(0, 10)} ${iso.slice(11, 23)}000`;
}

function serialToDate(serial: string): string {
  return serialToNaive(serial).slice(0, 10);
}

// ── Main ─────────────────────────────────────────────────────────────

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function main(): void {
  const input = process.argv.slice(2).find((a, i, all) => !a.startsWith("--") && !all[i - 1]?.startsWith("--"));
  const timezone = arg("timezone");
  if (!input || !timezone) {
    console.error("Usage: npx tsx scripts/convert-idea-export.ts <export.xlsx> --timezone <IANA zone> [--cut YYYY-MM-DD] [--out path]");
    process.exit(1);
  }
  new Intl.DateTimeFormat("en-US", { timeZone: timezone }); // throws on a bad zone

  const fromName = /(\d{2})-(\d{2})-(\d{4})/.exec(basename(input));
  const cut = arg("cut") ?? (fromName ? `${fromName[3]}-${fromName[1]}-${fromName[2]}` : undefined);
  if (!cut || !/^\d{4}-\d{2}-\d{2}$/.test(cut)) {
    console.error("Couldn't read the cut date from the file name; pass --cut YYYY-MM-DD.");
    process.exit(1);
  }
  const out = arg("out") ?? `data/oit-idea/idea-requests-${cut}.json`;

  const [header, ...body] = readSheet(readZip(readFileSync(input)));
  if (!header) throw new Error("Empty worksheet.");
  const col = (name: string, required: boolean): number => {
    const i = header.findIndex((h) => h.trim() === name);
    if (i < 0 && required) throw new Error(`Export is missing the "${name}" column. Headers: ${header.join(", ")}`);
    return i;
  };
  const c = {
    title: col("Title", true),
    requestor: col("Requestor", true),
    dept: col("Acct/Dept", true),
    created: col("Created", true),
    modified: col("Modified", true),
    status: col("Status", true),
    description: col("Description", true),
    due: col("Due", false),
    respGroup: col("Resp Group", false),
    responsibility: col("Responsibility", false),
  };
  const cell = (row: string[], i: number) => (i >= 0 ? (row[i] ?? "").trim() : "");

  const rows = body
    .filter((r) => cell(r, c.title))
    .map((r) => {
      const row: Record<string, string> = {
        title: cell(r, c.title),
        description: (r[c.description] ?? "").replace(/\r\n?/g, "\n").trim(),
        requestor: cell(r, c.requestor),
        dept: cell(r, c.dept),
        oitStatus: cell(r, c.status),
        createdRaw: serialToNaive(cell(r, c.created)),
        modifiedRaw: serialToNaive(cell(r, c.modified)),
      };
      if (cell(r, c.due)) row.due = serialToDate(cell(r, c.due));
      if (cell(r, c.respGroup)) row.respGroup = cell(r, c.respGroup);
      if (cell(r, c.responsibility)) row.responsibility = cell(r, c.responsibility);
      return row;
    });

  const cutJson = {
    source: basename(input),
    sourceCut: cut,
    timezone,
    note: `Raw export of the OIT IDEA form backlog, converted by scripts/convert-idea-export.ts. Timestamps are naive local time as exported (${timezone}). No ticket ids in this cut; the importer keys rows on title + created time.`,
    rows,
  };
  writeFileSync(out, JSON.stringify(cutJson, null, 2) + "\n");
  console.log(`${rows.length} rows → ${out}`);
}

main();
