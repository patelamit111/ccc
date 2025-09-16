const { PrismaClient } = require('@prisma/client');
const cheerio = require('cheerio');

const prisma = new PrismaClient();

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const DDG = 'https://html.duckduckgo.com/html/';

const ISSUER_DOMAINS = {
  'Chase': ['creditcards.chase.com', 'www.chase.com'],
  'American Express': ['www.americanexpress.com', 'icm.aexp-static.com', 'global.americanexpress.com'],
  'Capital One': ['www.capitalone.com', 'ecm.capitalone.com'],
  'Citi': ['www.citi.com', 'citicards.com'],
  'Discover': ['www.discover.com'],
  'Wells Fargo': ['www.wellsfargo.com'],
  'Bank of America': ['www.bankofamerica.com', 'www.bankofamerica.com/credit-cards'],
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function normalize(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

async function fetchHead(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': UA } });
    return res;
  } catch (e) {
    return null;
  }
}

function absolutize(url, base) {
  try { return new URL(url, base).href; } catch { return null; }
}

async function extractOgImage(pageUrl) {
  try {
    const html = await fetchText(pageUrl);
    const $ = cheerio.load(html);
    const og = $('meta[property="og:image"]').attr('content') || $('meta[name="og:image"]').attr('content');
    if (og) return absolutize(og, pageUrl);
    // Fallback: find prominent img
    const imgs = Array.from($('img')).map(n => ({
      src: $(n).attr('src') || '',
      alt: $(n).attr('alt') || ''
    })).filter(i => i.src);
    if (imgs.length) return absolutize(imgs[0].src, pageUrl);
  } catch {}
  return null;
}

async function validateImage(url) {
  const res = await fetchHead(url);
  if (!res) return false;
  const ct = res.headers.get('content-type') || '';
  if (!ct.startsWith('image/')) return false;
  const len = parseInt(res.headers.get('content-length') || '0', 10);
  if (Number.isFinite(len) && len < 20000) return false; // likely tiny icon
  return true;
}

async function duckSearch(query, siteDomains = []) {
  const q = siteDomains.length ? `${query} site:${siteDomains.join(' OR site:')}` : query;
  const url = `${DDG}?q=${encodeURIComponent(q)}`;
  const html = await fetchText(url);
  const $ = cheerio.load(html);
  const links = [];
  $('a.result__a, .result__url, a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href) return;
    try {
      const u = new URL(href, DDG).href;
      if (u.startsWith('http')) links.push(u);
    } catch {}
  });
  // De-dupe and keep within allowed domains if specified
  const uniq = Array.from(new Set(links)).filter(l => {
    if (!siteDomains.length) return true;
    try {
      const h = new URL(l).hostname;
      return siteDomains.some(d => h.endsWith(d));
    } catch { return false; }
  });
  return uniq.slice(0, 10);
}

async function findImageForCard(card) {
  // 1) If cardImageUrl already good, keep it
  if (card.cardImageUrl) {
    if (await validateImage(card.cardImageUrl)) return card.cardImageUrl;
  }

  // 2) Try issuer domains search
  const domains = ISSUER_DOMAINS[card.issuer] || [];
  const query = `${card.issuer} ${card.name} credit card`;
  const pages = await duckSearch(query, domains);

  for (const page of pages) {
    const img = await extractOgImage(page);
    if (img && await validateImage(img)) return img;
    await sleep(500);
  }

  // 3) Fallback: broader search
  const broadPages = await duckSearch(`${card.name} credit card image`);
  for (const page of broadPages) {
    const img = await extractOgImage(page);
    if (!img) continue;
    const host = (() => { try { return new URL(img).hostname; } catch { return ''; } })();
    // Prefer issuer or reputable sources
    if (domains.some(d => host.endsWith(d)) || /aexp|americanexpress|chase|capitalone|citi|discover|wellsfargo|bankofamerica/.test(host)) {
      if (await validateImage(img)) return img;
    }
    await sleep(400);
  }

  return null;
}

async function run() {
  try {
    const cards = await prisma.creditCard.findMany({ orderBy: { name: 'asc' } });
    let updated = 0, skipped = 0;
    for (const card of cards) {
      console.log(`\n🔎 ${card.name} (${card.issuer})`);
      try {
        const img = await findImageForCard(card);
        if (img) {
          await prisma.creditCard.update({ where: { id: card.id }, data: { cardImageUrl: img } });
          console.log(`✅ Set image: ${img}`);
          updated++;
        } else {
          console.log(`⚠️  No image found`);
          skipped++;
        }
      } catch (e) {
        console.log(`❌ Error: ${e.message}`);
        skipped++;
      }
      await sleep(500);
    }
    console.log(`\nDone. Updated ${updated}, skipped ${skipped}.`);
  } finally {
    await prisma.$disconnect();
  }
}

run();

