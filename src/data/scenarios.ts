import rawOrder from './order.json' with { type: 'json' };
import type { OrderData, OrderItem, OrderStageConfig, OrderStageId } from '../types';

export const BASE_ORDER = rawOrder as OrderData;

const FULL_INVOICE = { number: 'DEMO-853933-02', filename: 'invoice-demo-02.pdf' };

export const ORDER_STAGES: OrderStageConfig[] = [
  {
    id: 'received',
    shortLabel: 'Принята',
    title: 'Принята',
    description: 'Заявка поступила в работу. Цены и сроки появятся после подбора позиций.',
    transition: 'Список из 10 позиций получен менеджером.',
    paymentState: 'not_issued',
    invoice: null,
  },
  {
    id: 'matching',
    shortLabel: 'Подбор',
    title: 'Подбираем товары',
    description: '№ 10 в подборе у менеджера. Остальные позиции можно проверить ниже.',
    transition: 'Менеджер уточняет предложения и сроки. При замене позиции заявка возвращается на этот этап.',
    paymentState: BASE_ORDER.paymentStatus,
    invoice: BASE_ORDER.invoice,
  },
  {
    id: 'awaiting_approval',
    shortLabel: 'Согласование',
    title: 'На согласовании',
    description: 'Подобраны все 10 позиций. Сверьте номенклатуру, цены и сроки перед подтверждением.',
    transition: 'Все товары подобраны. Состав ожидает подтверждения покупателем.',
    paymentState: 'not_issued',
    invoice: null,
  },
  {
    id: 'awaiting_payment',
    shortLabel: 'Оплата',
    title: 'Ожидаем оплату',
    description: 'Состав согласован, счёт сформирован. Сборка начнётся после подтверждения оплаты.',
    transition: 'Состав согласован покупателем. Выставлен счёт DEMO-853933-02.',
    paymentState: 'unpaid',
    invoice: FULL_INVOICE,
  },
  {
    id: 'paid_shipping',
    shortLabel: 'Отгрузка',
    title: 'Готовим к отгрузке',
    description: 'Оплата подтверждена (демо-сценарий). Склад комплектует заказ по срокам позиций.',
    transition: 'Оплата подтверждена. Заказ передан на комплектацию.',
    paymentState: 'paid',
    invoice: FULL_INVOICE,
  },
];

export const DEFAULT_STAGE_ID: OrderStageId = 'matching';

const DEMO_ITEM_10 = {
  supplierName: 'Тройник ПВХ переходной DN160/110, 45°',
  supplierSku: 'DEMO-010',
  unitPriceKopecks: 184000,
  shippingEta: '5-7 рабочих дней после оплаты',
  status: 'matched',
  isDemoEstimate: true,
} satisfies Partial<OrderItem>;

export function getItemsForStage(stageId: OrderStageId): OrderItem[] {
  if (stageId === 'received') {
    return BASE_ORDER.items.map((item) => ({
      ...item,
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: 'pending',
    }));
  }

  if (stageId === 'matching') {
    return BASE_ORDER.items;
  }

  return BASE_ORDER.items.map((item) =>
    item.id === 10
      ? {
          ...item,
          ...DEMO_ITEM_10,
          lineTotalKopecks: DEMO_ITEM_10.unitPriceKopecks * item.quantity,
        }
      : item,
  );
}

export function getStageById(stageId: OrderStageId): OrderStageConfig {
  return ORDER_STAGES.find((s) => s.id === stageId) ?? ORDER_STAGES[1];
}

export function getOrderView(stageId: OrderStageId) {
  const stage = getStageById(stageId);
  const items = getItemsForStage(stage.id);
  const matched = items.filter(item => item.status === 'matched');
  const pending = items.filter(item => item.status === 'pending');
  const totalKopecks = matched.length
    ? matched.reduce((sum, item) => {
        if (item.unitPriceKopecks === null || item.unitPriceKopecks * item.quantity !== item.lineTotalKopecks) {
          throw new Error(`Проверьте цену и сумму позиции № ${item.id}`);
        }
        return sum + item.lineTotalKopecks;
      }, 0)
    : null;
  const shipping = matched.reduce<Record<string, number>>((groups, item) => {
    if (item.shippingEta) {
      groups[item.shippingEta] = (groups[item.shippingEta] ?? 0) + 1;
    }
    return groups;
  }, {});
  return { stage, items, matchedCount: matched.length, pending, totalKopecks, shipping };
}
