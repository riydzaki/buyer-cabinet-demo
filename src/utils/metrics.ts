import type { OrderItem } from '../types';

export interface PipeLengthRow {
  diameter: string;
  unitLengthM: number;
  quantity: number;
  totalLengthM: number;
  itemId: number;
}

export interface OrderMetrics {
  totalPositions: number;
  matchedPositions: number;
  pendingPositions: number;
  totalUnits: number;
  matchedUnits: number;
  pendingUnits: number;
  pipeUnits: number;
  fittingUnits: number;
  pipeLengths: PipeLengthRow[];
  totalPipeLengthM: number;
  dn110LengthM: number;
  dn160LengthM: number;
}

/**
 * Extracts nominal diameter (DN110 / DN160) and single-pipe length in meters
 * strictly from the text already present in order.json. Returns null if the row
 * is not a straight length pipe.
 */
function parsePipeLength(item: OrderItem): PipeLengthRow | null {
  const name = item.clientName;
  if (!/^Труба(?=\s|$)/i.test(name)) return null;

  const lengthMatch = name.match(/(\d+(?:[.,]\d+)?)\s*м(?=$|[\s,;)])/i);
  if (!lengthMatch) return null;

  const unitLengthM = Number(lengthMatch[1].replace(',', '.'));
  if (!Number.isFinite(unitLengthM) || unitLengthM <= 0) return null;

  const dnMatch = name.match(/(?:Ду|DN)\s*(\d+)/i);
  const diameter = dnMatch ? `DN${dnMatch[1]}` : 'н/д';

  return {
    diameter,
    unitLengthM,
    quantity: item.quantity,
    totalLengthM: Number((unitLengthM * item.quantity).toFixed(2)),
    itemId: item.id,
  };
}

export function computeOrderMetrics(items: OrderItem[]): OrderMetrics {
  let matchedPositions = 0;
  let pendingPositions = 0;
  let totalUnits = 0;
  let matchedUnits = 0;
  let pendingUnits = 0;
  let pipeUnits = 0;
  let fittingUnits = 0;
  let totalPipeLengthM = 0;
  let dn110LengthM = 0;
  let dn160LengthM = 0;
  const pipeLengths: PipeLengthRow[] = [];

  for (const item of items) {
    totalUnits += item.quantity;
    if (item.status === 'matched') {
      matchedPositions += 1;
      matchedUnits += item.quantity;
    } else {
      pendingPositions += 1;
      pendingUnits += item.quantity;
    }

    const pipe = parsePipeLength(item);
    if (pipe) {
      pipeUnits += item.quantity;
      pipeLengths.push(pipe);
      totalPipeLengthM += pipe.totalLengthM;
      if (pipe.diameter === 'DN110') dn110LengthM += pipe.totalLengthM;
      if (pipe.diameter === 'DN160') dn160LengthM += pipe.totalLengthM;
    } else {
      fittingUnits += item.quantity;
    }
  }

  return {
    totalPositions: items.length,
    matchedPositions,
    pendingPositions,
    totalUnits,
    matchedUnits,
    pendingUnits,
    pipeUnits,
    fittingUnits,
    pipeLengths,
    totalPipeLengthM: Number(totalPipeLengthM.toFixed(2)),
    dn110LengthM: Number(dn110LengthM.toFixed(2)),
    dn160LengthM: Number(dn160LengthM.toFixed(2)),
  };
}
