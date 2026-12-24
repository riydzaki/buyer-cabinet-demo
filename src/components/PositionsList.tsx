import { useMemo, useRef, type RefObject } from 'react';
import { Clock3, Search, X } from 'lucide-react';
import type { OrderItem } from '../types';
import { formatRubles } from '../utils/format';
import { Fitting } from './Fitting';

export type FilterMode = 'all' | 'matched' | 'pending';

interface PositionsListProps {
  items: OrderItem[];
  titleRef: RefObject<HTMLHeadingElement>;
  filter: FilterMode;
  setFilter: (filter: FilterMode) => void;
  query: string;
  setQuery: (query: string) => void;
  reset: () => void;
}

const filters = [
  ['all', 'Все'],
  ['matched', 'Подобрано'],
  ['pending', 'В подборе'],
] as const;

function productName(name: string) {
  return name.replace(/(\d) (мм|м)$/u, '$1\u00a0$2');
}

function Position({ item, received }: { item: OrderItem; received: boolean }) {
  const pending = item.status === 'pending';
  const eta = item.shippingEta?.replace('-', '–').split(' после ');
  return (
    <tr className={received ? 'received' : pending ? 'pending' : undefined}>
      <th scope="row" className="number"><span className="mobile">№ </span>{item.id}</th>
      <td className="requested">
        <div className="product">
          <Fitting id={item.id} />
          <div><span className="mobile">В заявке</span>{productName(item.clientName)}</div>
        </div>
      </td>
      <td className="offer">
        <span className="mobile">Предложение</span>
        {pending ? (
          <>
            <strong><Clock3 size={16} aria-hidden="true" /> Ожидает подбора</strong>
            <small>Цена и срок пока неизвестны</small>
          </>
        ) : (
          <>
            {item.supplierName && productName(item.supplierName)}
            <small translate="no">{item.supplierSku}{item.isDemoEstimate && <b>Демо-подбор</b>}</small>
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
  items, titleRef, filter, setFilter, query, setQuery, reset,
}: PositionsListProps) {
  const search = useRef<HTMLInputElement>(null);
  const matched = items.filter(item => item.status === 'matched').length;
  const received = matched === 0;
  const counts = { all: items.length, matched, pending: items.length - matched };
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(item => {
      if (filter !== 'all' && item.status !== filter) return false;
      return !q || [item.clientName, item.supplierName, item.supplierSku]
        .some(value => value?.toLowerCase().includes(q));
    });
  }, [items, filter, query]);

  function showAll() {
    reset();
    titleRef.current?.focus();
  }

  return (
    <section className="positions" aria-labelledby="positions-title">
      <div className="tools">
        <h2 id="positions-title" ref={titleRef} tabIndex={-1}>Состав заявки</h2>
        <div className="search">
          <Search size={18} aria-hidden="true" />
          <input ref={search} name="search" type="search" value={query} autoComplete="off"
            spellCheck={false} onChange={event => setQuery(event.target.value)}
            placeholder="Название или артикул…" aria-label="Поиск по названию или артикулу" />
          {query && (
            <button className="icon" aria-label="Очистить поиск" onClick={() => {
              setQuery('');
              search.current?.focus();
            }}>
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        {counts.matched > 0 && counts.pending > 0 && (
          <div className="filters" role="group" aria-label="Фильтр позиций">
            {filters.map(([id, label]) => (
              <button key={id} aria-pressed={filter === id}
                onClick={() => id === 'all' ? reset() : setFilter(id)}>
                {label} <span>{counts[id]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <span className="sr-only" role="status">Найдено позиций: {filteredItems.length}</span>
      {filteredItems.length === 0 ? (
        <div className="empty">
          <h3>Ничего не найдено</h3>
          <p>Проверьте название, артикул или выбранный фильтр.</p>
          <button onClick={showAll}>Сбросить поиск и фильтры</button>
        </div>
      ) : (
        <>
          <table className={received ? 'initial' : undefined} aria-labelledby="positions-title">
            <thead>
              <tr>
                <th scope="col" className="number">№</th>
                <th scope="col" className="requested">В заявке</th>
                <th scope="col" className="offer">Предложение поставщика</th>
                <th scope="col" className="qty">Кол-во</th>
                {!received && (
                  <>
                    <th scope="col" className="price">Цена за ед.</th>
                    <th scope="col" className="sum">Сумма</th>
                    <th scope="col" className="eta">Отгрузка</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>{filteredItems.map(item => <Position key={item.id} item={item} received={received} />)}</tbody>
          </table>
          {(filter !== 'all' || query) && (
            <button className="reset" onClick={showAll}>Показать все {items.length} позиций</button>
          )}
        </>
      )}
    </section>
  );
}
