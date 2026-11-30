// ============================================================
// UTR export — institutional emails, keyed by person name
// ============================================================
// TDX resolves Requestor and Contact people by email. Emails live here,
// not on `OperationalOwner` in lib/portfolio.ts, because lib/portfolio.ts
// reaches the browser: components/ProjectMap.tsx (a client component)
// imports the project list through lib/project-map-graph.ts, so any
// field on a portfolio entry ships in the client bundle.
//
// Import this module ONLY from lib/utr-export.ts. Never from app/,
// components/, lib/agent/, or anything those import. Site pages read the
// export through lib/utr-preview.ts (server-only), which drops addresses.
//
// The repository is public, so every address here is public on GitHub.
// Add only institutional addresses already listed in the UI directory.
// Keys must match the person's name exactly as written in
// lib/portfolio.ts (operationalOwners, supportContact, iidsSponsor).
// ============================================================

// Still missing (2026-11-30), not found in any verified source; add
// once confirmed: Cretia Bunney, Lisa Davis, Melissa Hartley, Dean Kahler,
// Leigh Cooper, Jake Milleson, Matthew Rueger, Seth Vieux, Sukha Worob.

export const utrPersonEmails: Record<string, string> = {
  "Colin Addington": "caddington@uidaho.edu",
  "Michele Bartlett": "bartlett@uidaho.edu",
  "Joy Bauer": "jbauer@uidaho.edu",
  "Devin Becker": "dbecker@uidaho.edu",
  "John Brunsfeld": "jbrunsfeld@uidaho.edu",
  "Carly Cummings": "ccummings@uidaho.edu",
  "Brooke Dahmen": "brookedahmen@uidaho.edu",
  "Greg Fizzell": "gfizzell@uidaho.edu",
  "Gwen Gorzelsky": "gwen@uidaho.edu",
  "Ben Hunter": "bhunter@uidaho.edu",
  "Erin James": "ejames@uidaho.edu",
  "Nathan Layman": "nlayman@uidaho.edu",
  "Sarah Martonick": "smartonick@uidaho.edu",
  "Jerry McMurtry": "mcmurtry@uidaho.edu",
  "Arpan Pal": "apal@uidaho.edu",
  "Justin Riggs": "jriggs@uidaho.edu",
  "Barrie Robison": "brobison@uidaho.edu",
  "Kim Salisbury": "kims@uidaho.edu",
  "Molly Sheffler": "msheffler@uidaho.edu",
  "Luke Sheneman": "sheneman@uidaho.edu",
  "Amy Thompson": "amyjo@uidaho.edu",
  "Jodi Walker": "jwalker@uidaho.edu",
};
