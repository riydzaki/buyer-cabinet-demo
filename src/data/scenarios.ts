import rawOrder from './order.json';
import type { OrderData, OrderItem, OrderStageConfig, OrderStageId } from '../types';

export const BASE_ORDER = rawOrder as OrderData;

export const ORDER_STAGES: OrderStageConfig[] = [
  {
    id: 'received',
    shortLabel: 'Принята',
    title: 'Заявка принята',
    description:
      'Список из 10 позиций получен и передан менеджеру. Подбор аналогов и уточнение наличия ещё не начались.',
    buyerActionRequired: false,
    buyerActionTitle: 'Ничего делать не нужно',
    buyerActionText:
      'Менеджер проверит номенклатуру и начнёт подбирать позиции у поставщиков. Здесь появятся цены и сроки отгрузки.',
    paymentState: 'not_issued',
    paymentLabel: 'Счёт не выставлен',
    paymentHint: 'Оплата потребуется только после подбора и согласования всех позиций.',
    invoiceAvailable: false,
    invoiceHint: 'Счёт сформируется после подбора и согласования состава заявки.',
    isOriginalData: false,
    scenarioNote:
      'Демонстрация начального состояния: все 10 позиций ещё ждут обработки.',
  },
  {
    id: 'matching',
    shortLabel: 'Подбор товаров',
    title: 'Подбираем товары',
    description:
      'Подобрано 9 из 10 позиций с ценами и сроками отгрузки. По одной позиции ещё ждём ответ поставщика.',
    buyerActionRequired: false,
    buyerActionTitle: 'Ждём подбор позиции № 10',
    buyerActionText:
      'Вы уже можете проверить 9 подобранных товаров и скачать учебный счёт. Как только подберём «Тройник DN160/110 45°», мы обновим итог и переведём заявку на согласование.',
    paymentState: 'unpaid',
    paymentLabel: 'Не оплачен',
    paymentHint: 'Оплачивать лучше после согласования финальной суммы по всем 10 позициям.',
    invoiceAvailable: true,
    invoiceHint: 'Учебный PDF-счёт DEMO-853933 (не для реальных платежей).',
    isOriginalData: true,
  },
  {
    id: 'awaiting_approval',
    shortLabel: 'Согласование',
    title: 'Ждёт вашего согласования',
    description:
      'Все 10 позиций подобраны. Проверьте соответствие товаров поставщика вашему списку, цены и сроки отгрузки.',
    buyerActionRequired: true,
    buyerActionTitle: 'Проверьте и подтвердите состав',
    buyerActionText:
      'Нажмите «Согласовать заявку», если всё подходит, или напишите менеджеру, если нужна замена по конкретной позиции.',
    paymentState: 'not_issued',
    paymentLabel: 'Счёт не выставлен',
    paymentHint: 'После вашего подтверждения мы зафиксируем цену и передадим заявку на оплату.',
    invoiceAvailable: true,
    invoiceHint: 'Предварительный учебный PDF-счёт DEMO-853933.',
    isOriginalData: false,
    scenarioNote:
      'Демо-сценарий: для позиции № 10 добавлен пример подбора, чтобы показать состояние согласования.',
  },
  {
    id: 'awaiting_payment',
    shortLabel: 'Ожидает оплаты',
    title: 'Счёт выставлен',
    description:
      'Состав заявки согласован и зафиксирован. Скачайте счёт и оплатите его по безналичному расчёту.',
    buyerActionRequired: true,
    buyerActionTitle: 'Оплатите счёт DEMO-853933',
    buyerActionText:
      'После поступления оплаты мы сразу передадим заказ на склад и начнём комплектацию по указанным срокам.',
    paymentState: 'unpaid',
    paymentLabel: 'Не оплачен',
    paymentHint: 'Ожидаем поступление оплаты по выставленному счёту.',
    invoiceAvailable: true,
    invoiceHint: 'Учебный PDF-счёт DEMO-853933 (не для реальных платежей).',
    isOriginalData: false,
    scenarioNote:
      'Демо-сценарий: заявка согласована, но статус оплаты отделён от обработки и остаётся «Не оплачен».',
  },
  {
    id: 'paid_shipping',
    shortLabel: 'Отгрузка',
    title: 'Оплачен · готовим отгрузку',
    description:
      'Оплата получена, заказ в комплектации на складе. Отгрузим позиции двумя партиями по срокам готовности.',
    buyerActionRequired: false,
    buyerActionTitle: 'Ожидайте подтверждение отгрузки',
    buyerActionText:
      'Часть позиций готова к отгрузке через 2–3 рабочих дня, крупный диаметр и обратный клапан — через 5–7 рабочих дней. Уведомление придёт на buyer@example.com.',
    paymentState: 'paid',
    paymentLabel: 'Оплачен',
    paymentHint: 'Оплата по счёту DEMO-853933 зафиксирована (учебный сценарий).',
    invoiceAvailable: true,
    invoiceHint: 'Архивная копия учебного счёта DEMO-853933.',
    isOriginalData: false,
    scenarioNote:
      'Демо-сценарий: показан завершённый платёж и подготовка заказа к отгрузке.',
  },
];

export const DEFAULT_STAGE_ID: OrderStageId = 'matching';

const DEMO_ITEM_10: Partial<OrderItem> = {
  supplierName: 'Тройник ПВХ переходной DN160/110, 45° (демо-пример)',
  supplierSku: 'DEMO-010*',
  unitPriceKopecks: 184000,
  lineTotalKopecks: 736000,
  shippingEta: '5-7 рабочих дней после оплаты',
  status: 'matched',
  isDemoEstimate: true,
};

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
        }
      : item,
  );
}

export function getStageById(stageId: OrderStageId): OrderStageConfig {
  return ORDER_STAGES.find((s) => s.id === stageId) ?? ORDER_STAGES[1];
}

export const STAGE_TRANSITIONS = [
  {
    from: 'Заявка принята',
    to: 'Подбираем товары',
    trigger: 'Менеджер начал подбор аналогов и запрос цен у поставщиков.',
  },
  {
    from: 'Подбираем товары',
    to: 'Ждёт вашего согласования',
    trigger: 'Подобраны все 10 позиций, проставлены цены и сроки отгрузки.',
  },
  {
    from: 'Ждёт вашего согласования',
    to: 'Подбираем товары',
    trigger: 'Покупатель попросил замену или уточнил позицию через комментарий.',
  },
  {
    from: 'Ждёт вашего согласования',
    to: 'Счёт выставлен',
    trigger: 'Покупатель подтвердил состав; сформирован итоговый счёт.',
  },
  {
    from: 'Счёт выставлен',
    to: 'Оплачен · готовим отгрузку',
    trigger: 'Статус оплаты сменился на «Оплачен» (пришло подтверждение банка).',
  },
];
