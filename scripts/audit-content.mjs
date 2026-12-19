import fs from 'node:fs';
import path from 'node:path';

const ARTICLES_DIR = path.resolve('src/content/articles');
const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md')).sort();

function stripFrontmatter(md) {
  return md.replace(/^---[\s\S]*?---\s*/, '');
}

function extractEffectiveBody(md, includeTables = false) {
  let text = stripFrontmatter(md);
  text = text.replace(/```[\s\S]*?```/g, ' ');
  text = text.replace(/`[^`]+`/g, ' ');
  text = text.replace(/https?:\/\/\S+/g, ' ');
  if (!includeTables) {
    text = text
      .split('\n')
      .filter((line) => !line.trim().startsWith('|'))
      .join('\n');
  }
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  text = text.replace(/[#>*_\-|]/g, ' ');
  return text;
}

function countChineseChars(text) {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

function build10Grams(text) {
  const clean = (text.match(/[\u4e00-\u9fff]/g) || []).join('');
  const set = new Set();
  for (let i = 0; i <= clean.length - 10; i++) {
    set.add(clean.slice(i, i + 10));
  }
  return set;
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

const stats = files.map((file) => {
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8');
  const noTable = extractEffectiveBody(raw, false);
  const withTable = extractEffectiveBody(raw, true);
  const charsNoTable = countChineseChars(noTable);
  const charsWithTable = countChineseChars(withTable);
  const grams = build10Grams(noTable);
  const paragraphs = noTable
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => countChineseChars(p) >= 40);
  return { file, charsNoTable, charsWithTable, grams, paragraphs };
});

let maxSim = 0;
let maxPair = null;
const highSimPairs = [];
let totalPairs = 0;

for (let i = 0; i < stats.length; i++) {
  for (let j = i + 1; j < stats.length; j++) {
    totalPairs++;
    const sim = jaccard(stats[i].grams, stats[j].grams);
    if (sim > maxSim) {
      maxSim = sim;
      maxPair = [stats[i].file, stats[j].file];
    }
    if (sim > 0.08) {
      highSimPairs.push({ a: stats[i].file, b: stats[j].file, similarity: Number((sim * 100).toFixed(2)) });
    }
  }
}

const paraSeen = new Map();
let dupParagraphs = 0;
for (const s of stats) {
  for (const p of s.paragraphs) {
    if (paraSeen.has(p) && paraSeen.get(p) !== s.file) dupParagraphs++;
    else paraSeen.set(p, s.file);
  }
}

const counts = stats.map((s) => s.charsNoTable).sort((a, b) => a - b);
const totalNoTable = counts.reduce((a, b) => a + b, 0);
const totalWithTable = stats.reduce((a, b) => a + b.charsWithTable, 0);
const below1200 = stats.filter((s) => s.charsNoTable < 1200).map((s) => ({ file: s.file, charsNoTable: s.charsNoTable }));

const report = {
  articleCount: stats.length,
  totalChineseCharsNoTable: totalNoTable,
  totalChineseCharsWithTable: totalWithTable,
  minCharsNoTable: counts[0] || 0,
  maxCharsNoTable: counts[counts.length - 1] || 0,
  avgCharsNoTable: Math.round(totalNoTable / (counts.length || 1)),
  medianCharsNoTable: counts[Math.floor(counts.length / 2)] || 0,
  below1200,
  totalComparisonPairs: totalPairs,
  maxJaccardPercent: Number((maxSim * 100).toFixed(2)),
  maxPair,
  pairsOver8Percent: highSimPairs,
  duplicateParagraphCount: dupParagraphs,
  perArticle: stats.map((s) => ({
    file: s.file,
    charsNoTable: s.charsNoTable,
    charsWithTable: s.charsWithTable,
  })),
  passed: stats.length >= 15 && below1200.length === 0 && maxSim < 0.15 && dupParagraphs === 0,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-content.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  articleCount: report.articleCount,
  totalChineseCharsNoTable: report.totalChineseCharsNoTable,
  totalChineseCharsWithTable: report.totalChineseCharsWithTable,
  minCharsNoTable: report.minCharsNoTable,
  maxCharsNoTable: report.maxCharsNoTable,
  avgCharsNoTable: report.avgCharsNoTable,
  below1200Count: report.below1200.length,
  totalComparisonPairs: report.totalComparisonPairs,
  maxJaccardPercent: report.maxJaccardPercent,
  duplicateParagraphCount: report.duplicateParagraphCount,
  passed: report.passed,
}, null, 2));

if (!report.passed) process.exit(1);
