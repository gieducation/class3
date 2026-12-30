import {hasBi, splitBi, bi} from './bilingual';

/**
 * Display-only helper that keeps raw textbook data in `src/data/**` 100% untouched
 * while stripping noisy print page references from kid-facing headings.
 */
function stripPrintRefs(raw: string): string {
  return raw
    .replace(/\(\s*(?:TB|WB|pp?\.?|pages?|పేజీలు|పేజీ|వర్క్‌బుక్\s*పేజీ|పాఠ్యపుస్తకం\s*పేజీలు)[^)]*\)/gi, '')
    .replace(/\b(?:TB|WB)\s*(?:pp?\.?|pages?)?\s*\d+(?:\s*[-–—]\s*\d+)?/gi, '')
    .replace(/^\s*\d+\.\d+\s+/, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[-–—·]\s*$/, '')
    .trim();
}

export function cleanKidTitle(text: string): string {
  if (!text) return text;
  if (hasBi(text)) {
    const parts = splitBi(text);
    const en = stripPrintRefs(parts.en);
    const te = stripPrintRefs(parts.te);
    return bi(en || parts.en, te || parts.te);
  }
  return stripPrintRefs(text) || text;
}

/**
 * Extracts short visual math equations (e.g. "18 ÷ 6 = 3", "8 × 4 = 32") so kids
 * can spot the key number fact immediately instead of hunting inside a paragraph.
 */
export function extractMathFacts(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/\b\d+\s*[+−×÷]\s*\d+\s*=\s*\d+\b/g) ?? [];
  const unique: string[] = [];
  for (const m of matches) {
    const clean = m.replace(/\s+/g, ' ').trim();
    if (!unique.includes(clean)) unique.push(clean);
    if (unique.length >= 4) break;
  }
  return unique;
}
