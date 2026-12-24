import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { BASE_ORDER, DEFAULT_STAGE_ID, ORDER_STAGES, getOrderView } from '../src/data/scenarios.ts';
import { formatRubles } from '../src/utils/format.ts';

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
