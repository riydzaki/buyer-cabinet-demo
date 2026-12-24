import type { OrderItem, OrderStageConfig } from '../types';
import { formatRubles } from './format.ts';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[;"\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

function formatKopecksCsv(kopecks: number | null): string {
  if (kopecks === null) return '';
  return (kopecks / 100).toFixed(2).replace('.', ',');
}

/**
 * Generates an Excel/1C-friendly CSV with UTF-8 BOM and semicolon delimiter.
 */
export function buildOrderCsv(
  orderNumber: string,
  stage: OrderStageConfig,
  items: OrderItem[],
  totalKopecks: number | null,
): string {
  const lines: string[] = [];
  lines.push(
    [
      '№',
      'Заявка покупателя',
      'Предложение поставщика',
      'Артикул',
      'Статус',
      'Кол-во',
      'Ед.',
      'Цена, руб.',
      'Сумма, руб.',
      'Срок отгрузки',
      'Примечание',
    ]
      .map(escapeCsvCell)
      .join(';'),
  );

  for (const item of items) {
    const statusLabel = item.status === 'matched' ? 'Подобрано' : 'В подборе';
    const note = item.isDemoEstimate
      ? 'Демо-подбор (условная цена)'
      : item.status === 'pending'
        ? 'Ожидает подбора, в итог не входит'
        : '';

    lines.push(
      [
        item.id,
        item.clientName,
        item.supplierName ?? '',
        item.supplierSku ?? '',
        statusLabel,
        item.quantity,
        item.unit,
        formatKopecksCsv(item.unitPriceKopecks),
        formatKopecksCsv(item.lineTotalKopecks),
        item.shippingEta ?? '',
        note,
      ]
        .map(escapeCsvCell)
        .join(';'),
    );
  }

  lines.push('');
  lines.push(
    [
      '',
      `Итого по заявке № ${orderNumber} (${stage.title})`,
      stage.invoice ? `Счёт ${stage.invoice.number}` : 'Счёт не выставлен',
      '',
      '',
      '',
      '',
      '',
      formatKopecksCsv(totalKopecks),
      '',
      'Учебные данные. Без отдельного начисления НДС.',
    ]
      .map(escapeCsvCell)
      .join(';'),
  );

  return '\uFEFF' + lines.join('\r\n');
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates clean plain text suitable for pasting into messenger/email for a foreman or accountant.
 */
export function buildOrderPlainText(
  orderNumber: string,
  stage: OrderStageConfig,
  items: OrderItem[],
  totalKopecks: number | null,
  totalPipeLengthM: number,
): string {
  const lines: string[] = [
    `Заявка № ${orderNumber} (${stage.title})`,
    stage.invoice
      ? `Счёт: ${stage.invoice.number} (${stage.paymentState === 'paid' ? 'оплачен по демо-сценарию' : 'не оплачен'})`
      : 'Счёт: не выставлен',
    '',
  ];

  for (const item of items) {
    if (item.status === 'matched' && item.unitPriceKopecks !== null && item.lineTotalKopecks !== null) {
      const price = formatRubles(item.unitPriceKopecks).replaceAll('\u00a0', ' ');
      const sum = formatRubles(item.lineTotalKopecks).replaceAll('\u00a0', ' ');
      const sku = item.supplierSku ? ` [${item.supplierSku}]` : '';
      const demo = item.isDemoEstimate ? ' (демо-подбор)' : '';
      lines.push(
        `${item.id}. ${item.clientName}${sku}: ${item.quantity} ${item.unit} × ${price} = ${sum}${demo}`,
      );
    } else {
      lines.push(`${item.id}. ${item.clientName}: ${item.quantity} ${item.unit} (в подборе, цены пока нет)`);
    }
  }

  lines.push('');
  if (totalKopecks !== null) {
    lines.push(`Итого по подобранным: ${formatRubles(totalKopecks).replaceAll('\u00a0', ' ')}`);
  }
  if (totalPipeLengthM > 0) {
    lines.push(`Общий погонаж труб: ${totalPipeLengthM} м`);
  }
  lines.push('Примечание: учебные данные, не для реальных платежей.');
  return lines.join('\n');
}
