import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { BASE_ORDER, DEFAULT_STAGE_ID, ORDER_STAGES, getOrderView } from '../src/data/scenarios.ts';
import { PRODUCT_PHOTOS } from '../src/data/photos.ts';
import { formatRubles } from '../src/utils/format.ts';
import { computeOrderMetrics } from '../src/utils/metrics.ts';
import { buildOrderCsv, buildOrderPlainText } from '../src/utils/export.ts';

test('Исходные данные и исключённая из счёта позиция', () => {
  const view = getOrderView(DEFAULT_STAGE_ID);
  assert.equal(view.stage.id, 'matching');
  assert.equal(BASE_ORDER.number, '853933');
  assert.equal(view.totalKopecks, BASE_ORDER.totalKopecks);
  assert.equal(view.matchedCount, BASE_ORDER.processedCount);
  assert.equal(view.items.length, BASE_ORDER.totalCount);
  assert.deepEqual(view.items, BASE_ORDER.items);
  assert.deepEqual(view.pending, [{
    id: 10, clientName: 'Тройник DN160/110 45°', quantity: 4, unit: 'шт.',
    supplierName: null, supplierSku: null, unitPriceKopecks: null,
    lineTotalKopecks: null, shippingEta: null, status: 'pending',
  }]);
  assert.equal(formatRubles(view.totalKopecks).replaceAll('\u00a0', ' '), '131 786 ₽');
});

const stages = [
  ['received', 0, null, 'not_issued', null],
  ['matching', 9, 13178600, 'unpaid', 'DEMO-853933'],
  ['awaiting_approval', 10, 13914600, 'not_issued', null],
  ['awaiting_payment', 10, 13914600, 'unpaid', 'DEMO-853933-02'],
  ['paid_shipping', 10, 13914600, 'paid', 'DEMO-853933-02'],
];

test('Порядок этапов и документы', () => {
  assert.deepEqual(ORDER_STAGES.map(s => s.id), stages.map(([id]) => id));
  const hashes = {
    'DEMO-853933': '2ef1a0789df8505bd1e3615409a79b0af3f1978f07ba7931021730a383d8c7fd',
    'DEMO-853933-02': '7ff0295d999e297d66b030f82977cacd13af32c3d4877abe5198cee106a6b1d0',
  };
  for (const { invoice } of ORDER_STAGES) {
    if (!invoice) continue;
    const data = readFileSync(new URL('../public/' + invoice.filename, import.meta.url));
    assert.equal(createHash('sha256').update(data).digest('hex'), hashes[invoice.number]);
  }
});

for (const [id, count, total, payment, document] of stages) {
  test(id, () => {
    const { items, stage, matchedCount, totalKopecks } = getOrderView(id);
    if (id === 'paid_shipping') {
      assert.deepEqual(getOrderView(id).shipping, {
        '2-3 рабочих дня после оплаты': 7, '5-7 рабочих дней после оплаты': 3,
      });
    }
    assert.equal(items.length, 10);
    assert.equal(matchedCount, count);
    assert.equal(totalKopecks, total);
    assert.equal(stage.paymentState, payment);
    assert.equal(stage.invoice?.number ?? null, document);
    for (const item of items) {
      if (item.status === 'pending') {
        for (const key of ['supplierName', 'supplierSku', 'unitPriceKopecks', 'lineTotalKopecks', 'shippingEta']) {
          assert.equal(item[key], null);
        }
        continue;
      }
      assert.ok(item.supplierName && item.supplierSku);
      assert.ok(Number.isSafeInteger(item.unitPriceKopecks) && item.unitPriceKopecks > 0);
      assert.equal(item.lineTotalKopecks, item.unitPriceKopecks * item.quantity);
      assert.equal(item.shippingEta, item.id < 8 ? '2-3 рабочих дня после оплаты' : '5-7 рабочих дней после оплаты');
      if (item.id === 10) {
        assert.equal(item.isDemoEstimate, true);
        assert.equal(item.unitPriceKopecks, 184000);
      }
    }
    assert.equal(BASE_ORDER.items[9].status, 'pending');
  });
}

test('Реальные фото всех 10 позиций присутствуют и имеют атрибуцию', () => {
  for (const item of BASE_ORDER.items) {
    const photo = PRODUCT_PHOTOS[item.id];
    assert.ok(photo, `Нет метаданных фото для позиции № ${item.id}`);
    assert.ok(photo.src.startsWith('./photos/'), `Неверный путь фото: ${photo.src}`);
    assert.ok(photo.license && photo.licenseUrl.startsWith('https://'));
    assert.ok(photo.sourceUrl.startsWith('https://commons.wikimedia.org/'));
    assert.ok(photo.author.length > 0);
    const fileUrl = new URL('../public/' + photo.src.slice(2), import.meta.url);
    assert.ok(existsSync(fileUrl), `Отсутствует файл фото: ${photo.src}`);
    const size = statSync(fileUrl).size;
    assert.ok(size > 5000 && size < 250000, `Неожиданный размер ${photo.src}: ${size}`);
  }
});

test('Технические расчёты погонажа труб и количества единиц', () => {
  const view = getOrderView('matching');
  const m = computeOrderMetrics(view.items);
  assert.equal(m.totalPositions, 10);
  assert.equal(m.matchedPositions, 9);
  assert.equal(m.pendingPositions, 1);
  assert.equal(m.totalPipeLengthM, 118);
  assert.equal(m.dn110LengthM, 88);
  assert.equal(m.dn160LengthM, 30);
  assert.equal(m.pipeUnits, 50);
  assert.equal(m.fittingUnits, 56);
  assert.equal(m.totalUnits, 106);
  assert.equal(m.pipeLengths.length, 3);
});

test('Экспорт CSV (UTF-8 BOM, разделитель ;) и текстовая копия заявки', () => {
  const matching = getOrderView('matching');
  const csv = buildOrderCsv(BASE_ORDER.number, matching.stage, matching.items, matching.totalKopecks);
  assert.ok(csv.startsWith('\uFEFF'), 'CSV должен начинаться с UTF-8 BOM');
  const rows = csv.slice(1).split('\r\n');
  assert.equal(rows[0].split(';').length, 11);
  assert.ok(rows.some(r => r.includes('131786,00')));
  assert.ok(rows.some(r => r.includes('DEMO-853933')));
  assert.ok(rows.some(r => r.includes('Ожидает подбора, в итог не входит')));

  const payment = getOrderView('awaiting_payment');
  const csvFull = buildOrderCsv(BASE_ORDER.number, payment.stage, payment.items, payment.totalKopecks);
  assert.ok(csvFull.includes('139146,00'));
  assert.ok(csvFull.includes('Демо-подбор (условная цена)'));

  const text = buildOrderPlainText(BASE_ORDER.number, matching.stage, matching.items, matching.totalKopecks, 118);
  assert.ok(text.includes('Заявка № 853933'));
  assert.ok(text.includes('DEMO-853933'));
  assert.ok(text.includes('131 786 ₽'));
  assert.ok(text.includes('Общий погонаж труб: 118 м'));
  assert.ok(text.includes('10. Тройник DN160/110 45°: 4 шт. (в подборе, цены пока нет)'));
});
