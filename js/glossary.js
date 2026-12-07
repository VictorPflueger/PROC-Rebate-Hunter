// Every short form and unfamiliar name the screens show, with its long form and a source (Vici, Writing:
// short forms). writeOut() writes each one out where it first appears on a step, in reading order, so the room
// never meets a short form it cannot expand. What a source writes verbatim (the agent's words, quotations,
// drafts in <pre>) stays as it is, as Vici's check leaves it out too.

export const GLOSSARY = [
  { term: "EMEA", long: "Europe, the Middle East and Africa", source: "A company's name for its region, as in Splunk Software EMEA." },
  { term: "GLEIF", long: "Global Legal Entity Identifier Foundation", source: "gleif.org: the foundation that runs the register of legal entity identifiers." },
  { term: "ERP", long: "enterprise resource planning system", source: "The company's purchasing and accounting system." },
  { term: "ECB", long: "European Central Bank", source: "ecb.europa.eu: the euro foreign exchange reference rates." }
];

/**
 * Names that look like short forms to Vici's check (two capitals or more) but are company names, written as their
 * owners write them; the page says what each is where its case starts, so they are not written out.
 */
export const NAMES = [
  { term: "GlobalCorp", what: "the fictional company of this prototype", source: "This prototype's data (data/world.js): GlobalCorp SE is invented." },
  { term: "VMware", what: "virtualisation software, part of Broadcom since 22 November 2023", source: "Broadcom, 22 November 2023: Broadcom completes acquisition of VMware." },
  { term: "AVEVA", what: "industrial software, part of Schneider Electric since 18 January 2023", source: "Schneider Electric, 18 January 2023: completion of the AVEVA buy-out." }
];

// The case picker is the page's chrome, as the band is: its case names stand as the data names them.
const SKIP = "script, style, pre, code, svg, q, blockquote, cite, [data-vc-verbatim], [hidden], .vc-visually-hidden, [aria-hidden=\"true\"], .head-actions";
const word = (term) => new RegExp(`(?<![\\p{L}\\p{N}])${term}(?![\\p{L}\\p{N}])`, "u");

/**
 * Writes out each glossary term once, where it first appears in the given parts, read in order. A term that is
 * already written out there, "EMEA (Europe, …)", is left alone. Returns the terms written out.
 */
export function writeOut(parts) {
  const seen = new Set();
  const done = [];
  for (const root of parts.filter(Boolean)) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    for (const node of nodes) {
      for (const g of GLOSSARY) {
        if (seen.has(g.term)) continue;
        const m = word(g.term).exec(node.nodeValue);
        if (!m) continue;
        seen.add(g.term);
        const after = node.nodeValue.slice(m.index + g.term.length);
        if (/^[\p{L}\p{N}-]*\s?\(/u.test(after)) continue;
        // Right after the term, as Vici's check reads it.
        const at = m.index + g.term.length;
        node.nodeValue = `${node.nodeValue.slice(0, at)} (${g.long})${node.nodeValue.slice(at)}`;
        done.push(g.term);
      }
    }
  }
  return done;
}
