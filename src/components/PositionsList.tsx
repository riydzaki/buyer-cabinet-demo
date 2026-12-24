import { useMemo, useRef, useState, type RefObject } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Clock3,
  Copy,
  FileSpreadsheet,
  Printer,
  Search,
  X,
} from 'lucide-react';
import type { OrderItem, OrderStageConfig } from '../types';
import { formatRubles } from '../utils/format';
import { buildOrderCsv, buildOrderPlainText, downloadCsv } from '../utils/export';
import { computeOrderMetrics } from '../utils/metrics';
import { ProductPhoto } from './ProductPhoto';

export type FilterMode = 'all' | 'matched' | 'pending';
export type SortKey = 'id' | 'name' | 'sum' | 'status';
export type SortDir = 'asc' | 'desc';

interface PositionsListProps {
  orderNumber: string;
  stage: OrderStageConfig;
  items: OrderItem[];
  totalKopecks: number | null;
  titleRef: RefObject<HTMLHeadingElement>;
  filter: FilterMode;
  setFilter: (filter: FilterMode) => void;
  query: string;
  setQuery: (query: string) => void;
  reset: () => void;
  onInspectItem: (item: OrderItem) => void;
}

const filters = [
  ['all', 'Все'],
  ['matched', 'Подобрано'],
  ['pending', 'В подборе'],
] as const;

function productName(name: string) {
  return name.replace(/(\d) (мм|м)$/u, '$1\u00a0$2');
}

export function sortOrderItems(items: OrderItem[], sortKey: SortKey, sortDir: SortDir): OrderItem[] {
  const factor = sortDir === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    let cmp = 0;
    switch (sortKey) {
      case 'id':
        cmp = a.id - b.id;
        break;
      case 'name':
        cmp = a.clientName.localeCompare(b.clientName, 'ru');
        break;
      case 'sum': {
        const av = a.lineTotalKopecks ?? -1;
        const bv = b.lineTotalKopecks ?? -1;
        cmp = av - bv;
        break;
      }
      case 'status': {
        const av = a.status === 'pending' ? 0 : 1;
        const bv = b.status === 'pending' ? 0 : 1;
        cmp = av - bv;
        break;
      }
    }
    return cmp !== 0 ? cmp * factor : a.id - b.id;
  });
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown size={13} className="sort-icon muted" aria-hidden="true" />;
  return dir === 'asc'
    ? <ArrowUp size={13} className="sort-icon" aria-hidden="true" />
    : <ArrowDown size={13} className="sort-icon" aria-hidden="true" />;
}

function Position({
  item,
  received,
  onInspect,
}: {
  item: OrderItem;
  received: boolean;
  onInspect: () => void;
}) {
  const pending = item.status === 'pending';
  const eta = item.shippingEta?.replace('-', '–').split(' после ');
  return (
    <tr className={received ? 'received' : pending ? 'pending' : undefined}>
      <th scope="row" className="number"><span className="mobile">№ </span>{item.id}</th>
      <td className="requested">
        <div className="product">
          <ProductPhoto id={item.id} label={item.clientName} onOpen={onInspect} />
          <div className="product-text">
            <span className="mobile">В заявке</span>
            <button type="button" className="item-link" onClick={onInspect}>
              {productName(item.clientName)}
            </button>
          </div>
        </div>
      </td>
      <td className="offer">
        <span className="mobile">Предложение</span>
        {pending ? (
          <>
            <strong><Clock3 size={15} aria-hidden="true" /> Ожидает подбора</strong>
            <small>Цена и срок уточняются</small>
          </>
        ) : (
          <>
            <span className="offer-name">{item.supplierName && productName(item.supplierName)}</span>
            <small translate="no">
              {item.supplierSku}
              {item.isDemoEstimate && <b>Демо-подбор</b>}
            </small>
          </>
        )}
      </td>
      <td className="qty"><span className="mobile">Кол-во</span>{item.quantity}&nbsp;{item.unit}</td>
      {received ? null : pending ? (
        <td colSpan={3} className="excluded">В итог не входит</td>
      ) : (
        <>
          <td className="price">
            <span className="mobile">Цена за ед.</span>
            {item.unitPriceKopecks !== null && formatRubles(item.unitPriceKopecks)}
          </td>
          <td className="sum">
            <span className="mobile">Сумма</span>
            {item.lineTotalKopecks !== null && formatRubles(item.lineTotalKopecks)}
          </td>
          <td className="eta">
            <span className="mobile">Отгрузка</span>
            <span>{eta?.[0] ?? 'Уточняется'}</span>
            {eta?.[1] && <small>после {eta[1]}</small>}
          </td>
        </>
      )}
    </tr>
  );
}

export function PositionsList({
  orderNumber,
  stage,
  items,
  totalKopecks,
  titleRef,
  filter,
  setFilter,
  query,
  setQuery,
  reset,
  onInspectItem,
}: PositionsListProps) {
  const search = useRef<HTMLInputElement>(null);
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'ok' | 'err'>('idle');

  const metrics = useMemo(() => computeOrderMetrics(items), [items]);
  const received = metrics.matchedPositions === 0;
  const counts = {
    all: metrics.totalPositions,
    matched: metrics.matchedPositions,
    pending: metrics.pendingPositions,
  };

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = items.filter(item => {
      if (filter !== 'all' && item.status !== filter) return false;
      return !q || [item.clientName, item.supplierName, item.supplierSku]
        .some(value => value?.toLowerCase().includes(q));
    });
    return sortOrderItems(filtered, sortKey, sortDir);
  }, [items, filter, query, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'sum' ? 'desc' : 'asc');
    }
  }

  function ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
    if (sortKey !== key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  }

  function showAll() {
    reset();
    setSortKey('id');
    setSortDir('asc');
    titleRef.current?.focus();
  }

  function handleExportCsv() {
    const csv = buildOrderCsv(orderNumber, stage, items, totalKopecks);
    downloadCsv(`zayavka-${orderNumber}.csv`, csv);
  }

  async function handleCopyText() {
    const text = buildOrderPlainText(orderNumber, stage, items, totalKopecks, metrics.totalPipeLengthM);
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        copied = document.execCommand('copy');
        helper.remove();
      } catch {
        copied = false;
      }
    }
    setCopyStatus(copied ? 'ok' : 'err');
    window.setTimeout(() => setCopyStatus('idle'), 2600);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <section className="positions" aria-labelledby="positions-title">
      <div className="tools">
        <div className="tools-left">
          <h2 id="positions-title" ref={titleRef} tabIndex={-1} className="sr-only">
            Состав заявки
          </h2>
          <div className="search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={search}
              name="search"
              type="search"
              value={query}
              autoComplete="off"
              spellCheck={false}
              onChange={event => setQuery(event.target.value)}
              placeholder="Название или артикул…"
              aria-label="Поиск по названию или артикулу"
            />
            {query && (
              <button
                type="button"
                className="icon"
                aria-label="Очистить поиск"
                onClick={() => {
                  setQuery('');
                  search.current?.focus();
                }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          {counts.matched > 0 && counts.pending > 0 && (
            <div className="filters" role="group" aria-label="Фильтр позиций">
              {filters.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => (id === 'all' ? reset() : setFilter(id))}
                >
                  {label} <span>{counts[id]}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="tools-right">
          <label className="mobile-sort">
            <span className="sr-only">Сортировка</span>
            <select
              value={`${sortKey}:${sortDir}`}
              aria-label="Сортировка позиций"
              onChange={event => {
                const [k, d] = event.target.value.split(':') as [SortKey, SortDir];
                setSortKey(k);
                setSortDir(d);
              }}
            >
              <option value="id:asc">По № (1–10)</option>
              <option value="id:desc">По № (10–1)</option>
              <option value="name:asc">По названию (А–Я)</option>
              <option value="name:desc">По названию (Я–А)</option>
              {!received && <option value="sum:desc">По сумме (сначала дороже)</option>}
              {!received && <option value="sum:asc">По сумме (сначала дешевле)</option>}
              <option value="status:asc">Сначала в подборе</option>
              <option value="status:desc">Сначала подобранные</option>
            </select>
          </label>
          <div className="util-actions">
            <button type="button" className="btn-util" onClick={handleExportCsv} title="Скачать CSV для Excel и 1С">
              <FileSpreadsheet size={15} aria-hidden="true" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              className="btn-util"
              onClick={handleCopyText}
              title="Скопировать текст заявки для мессенджера или почты"
            >
              {copyStatus === 'ok' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>{copyStatus === 'ok' ? 'Скопировано' : copyStatus === 'err' ? 'Не удалось' : 'Копировать'}</span>
            </button>
            <button type="button" className="btn-util" onClick={handlePrint} title="Распечатать спецификацию на А4">
              <Printer size={15} aria-hidden="true" />
              <span>Печать</span>
            </button>
          </div>
        </div>
      </div>

      <span className="sr-only" role="status">
        Найдено позиций: {visibleItems.length}.{' '}
        {copyStatus === 'ok' ? 'Заявка скопирована в буфер обмена.' : ''}
      </span>

      {visibleItems.length === 0 ? (
        <div className="empty">
          <h3>Ничего не найдено</h3>
          <p>Проверьте название, артикул или выбранный фильтр.</p>
          <button type="button" className="btn-outline" onClick={showAll}>Сбросить поиск и фильтры</button>
        </div>
      ) : (
        <>
          <table className={received ? 'initial' : undefined} aria-labelledby="positions-title">
            <thead>
              <tr>
                <th scope="col" className="number" aria-sort={ariaSort('id')}>
                  <button type="button" className="sort-btn right" onClick={() => toggleSort('id')}>
                    № <SortIcon active={sortKey === 'id'} dir={sortDir} />
                  </button>
                </th>
                <th scope="col" className="requested" aria-sort={ariaSort('name')}>
                  <button type="button" className="sort-btn" onClick={() => toggleSort('name')}>
                    В заявке <SortIcon active={sortKey === 'name'} dir={sortDir} />
                  </button>
                </th>
                <th scope="col" className="offer" aria-sort={ariaSort('status')}>
                  <button type="button" className="sort-btn" onClick={() => toggleSort('status')}>
                    Предложение поставщика <SortIcon active={sortKey === 'status'} dir={sortDir} />
                  </button>
                </th>
                <th scope="col" className="qty">Кол-во</th>
                {!received && (
                  <>
                    <th scope="col" className="price">Цена за ед.</th>
                    <th scope="col" className="sum" aria-sort={ariaSort('sum')}>
                      <button type="button" className="sort-btn right" onClick={() => toggleSort('sum')}>
                        Сумма <SortIcon active={sortKey === 'sum'} dir={sortDir} />
                      </button>
                    </th>
                    <th scope="col" className="eta">Отгрузка</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {visibleItems.map(item => (
                <Position
                  key={item.id}
                  item={item}
                  received={received}
                  onInspect={() => onInspectItem(item)}
                />
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="tfoot-summary">
                  <strong>Итого по заявке:</strong>{' '}
                  {received
                    ? `${metrics.totalPositions} поз. в обработке`
                    : metrics.pendingPositions > 0
                      ? `${metrics.matchedPositions} подобрано, ${metrics.pendingPositions} в подборе`
                      : `${metrics.matchedPositions} из ${metrics.totalPositions} подобрано`}
                  {visibleItems.length !== items.length && (
                    <span className="tfoot-filtered"> (в таблице показано {visibleItems.length} из {items.length})</span>
                  )}
                  <span className="tfoot-pipe">
                    {' · '}Трубы: {metrics.totalPipeLengthM}&nbsp;м
                    {' '}(DN110: {metrics.dn110LengthM}&nbsp;м, DN160: {metrics.dn160LengthM}&nbsp;м)
                  </span>
                </td>
                <td className="qty tfoot-num">{metrics.totalUnits}&nbsp;шт.</td>
                {!received && (
                  <>
                    <td className="price tfoot-muted" aria-hidden="true"></td>
                    <td className="sum tfoot-num">
                      {totalKopecks !== null ? formatRubles(totalKopecks) : 'Нет'}
                    </td>
                    <td className="eta tfoot-note">
                      {metrics.pendingPositions > 0
                        ? `Без №\u00a0${items.find(i => i.status === 'pending')?.id}`
                        : 'Полный состав'}
                    </td>
                  </>
                )}
              </tr>
            </tfoot>
          </table>

          <div className="calc-strip" aria-label="Расчёт по спецификации">
            <span>
              <strong>Трубы (погонаж):</strong>{' '}
              {metrics.pipeLengths
                .map(p => `${p.quantity} × ${p.unitLengthM}\u00a0м = ${p.totalLengthM}\u00a0м`)
                .join(' + ')}
              {' = '}
              <b>{metrics.totalPipeLengthM}&nbsp;м</b>
            </span>
            <span>
              <strong>Фасонные части и арматура:</strong> {metrics.fittingUnits}&nbsp;шт.
              {' · '}
              <strong>Всего единиц:</strong> {metrics.totalUnits}&nbsp;шт.
            </span>
          </div>

          {(filter !== 'all' || query) && (
            <button type="button" className="reset" onClick={showAll}>
              Показать все {items.length} позиций
            </button>
          )}
        </>
      )}
    </section>
  );
}
