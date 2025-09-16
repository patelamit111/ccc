const { PrismaClient } = require('@prisma/client');
const cheerio = require('cheerio');

const prisma = new PrismaClient();

async function isValidImage(url) {
  try {
    const head = await fetch(url, { method: 'HEAD' });
    if (!head.ok) return false;
    const ct = head.headers.get('content-type') || '';
    if (!ct.startsWith('image/')) return false;
    const len = parseInt(head.headers.get('content-length') || '0', 10);
    if (Number.isFinite(len) && len < 15000) return false;
    return true;
  } catch { return false; }
}

async function prefill() {
  try {
    const cards = await prisma.creditCard.findMany({ orderBy: { name: 'asc' } });
    let updated = 0, checked = 0;
    for (const card of cards) {
      checked++;
      if (card.cardImageUrl && await isValidImage(card.cardImageUrl)) continue;
      if (!card.applicationUrl) continue;
      try {
        const resp = await fetch(card.applicationUrl, { headers: { 'User-Agent': 'Mozilla/5.0 CCC' } });
        if (!resp.ok) continue;
        const html = await resp.text();
        const $ = cheerio.load(html);
        const og = $('meta[property="og:image"]').attr('content') || $('meta[name="og:image"]').attr('content');
        if (!og) continue;
        const ogAbs = new URL(og, card.applicationUrl).href;
        if (await isValidImage(ogAbs)) {
          await prisma.creditCard.update({ where: { id: card.id }, data: { cardImageUrl: ogAbs } });
          console.log(`✅ ${card.name} -> ${ogAbs}`);
          updated++;
        }
      } catch (e) {
        // ignore
      }
    }
    console.log(`Done. Checked ${checked}, updated ${updated}`);
  } finally {
    await prisma.$disconnect();
  }
}

prefill();

