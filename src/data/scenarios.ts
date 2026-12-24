import rawOrder from './order.json' with { type: 'json' };
import type { OrderData, OrderItem, OrderStageConfig, OrderStageId } from '../types';

export const BASE_ORDER = rawOrder as OrderData;

const FULL_INVOICE = { number: 'DEMO-853933-02', filename: 'invoice-demo-02.pdf' };

export const ORDER_STAGES: OrderStageConfig[] = [
  {
    id: 'received',
    shortLabel: 'Принята',
    title: 'Принята',
    description: 'Менеджер получил список и скоро начнёт подбор. Пока ничего делать не нужно.',
    transition: 'Менеджер получил список товаров.',
    paymentState: 'not_issued',
    invoice: null,
  },
  {
    id: 'matching',
    shortLabel: 'Подбор',
    title: 'Подбираем товары',
    description: 'Пока ничего делать не нужно.',
    transition: 'Менеджер запросил цены и сроки. При замене товара заявка вернётся сюда.',
    paymentState: BASE_ORDER.paymentStatus,
    invoice: BASE_ORDER.invoice,
  },
  {
    id: 'awaiting_approval',
    shortLabel: 'Согласование',
    title: 'На согласовании',
    description: 'Сверьте товары, цены и сроки. Если всё подходит, согласуйте заявку.',
    transition: 'Все товары подобраны. Покупатель проверяет предложение.',
    paymentState: 'not_issued',
    invoice: null,
  },
  {
    id: 'awaiting_payment',
    shortLabel: 'Оплата',
    title: 'Ожидаем оплату',
    description: 'Вы согласовали состав. После подтверждения оплаты склад начнёт сборку. В демо платить не нужно.',
    transition: 'Покупатель согласовал состав. Выставлен итоговый счёт.',
    paymentState: 'unpaid',
    invoice: FULL_INVOICE,
  },
  {
    id: 'paid_shipping',
    shortLabel: 'Отгрузка',
    title: 'Готовим к отгрузке',
    description: 'Склад комплектует заказ. Дождитесь сообщения о готовности.',
    transition: 'Оплата подтверждена. Склад готовит товары к отгрузке.',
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
