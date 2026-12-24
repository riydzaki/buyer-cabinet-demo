import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Search,
  Truck,
  X,
} from 'lucide-react';
import type { OrderItem } from '../types';
import { formatRubles, pluralizePositions } from '../utils/format';

interface PositionsListProps {
  items: OrderItem[];
}

type FilterMode = 'all' | 'matched' | 'pending';

export function PositionsList({ items }: PositionsListProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const matched = items.filter((i) => i.status === 'matched').length;
    return {
      all: items.length,
      matched,
      pending: items.length - matched,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.clientName.toLowerCase().includes(q) ||
        (item.supplierName?.toLowerCase().includes(q) ?? false) ||
        (item.supplierSku?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, filter, query]);

  return (
    <section className="card positions-card" aria-labelledby="positions-title">
      <div className="positions-header">
        <div>
          <h2 id="positions-title" className="section-title">
            Состав заявки
          </h2>
          <p className="section-subtitle">
            Подобрано <strong>{counts.matched}</strong> из{' '}
            <strong>{counts.all}</strong> {pluralizePositions(counts.all)}
            {counts.pending > 0 ? (
              <>
                {' · '}
                <span className="text-amber">
                  {counts.pending}{' '}
                  {counts.pending === 1
                    ? 'ожидает подбора'
                    : 'ожидают подбора'}
                </span>
              </>
            ) : (
              ' · все позиции готовы'
            )}
          </p>
        </div>

        <div className="positions-controls">
          <div className="filter-tabs" role="tablist" aria-label="Фильтр позиций">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`filter-tab ${filter === 'all' ? 'filter-tab--active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Все <span className="filter-count">{counts.all}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'matched'}
              className={`filter-tab ${filter === 'matched' ? 'filter-tab--active' : ''}`}
              onClick={() => setFilter('matched')}
            >
              Подобрано <span className="filter-count">{counts.matched}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'pending'}
              className={`filter-tab ${filter === 'pending' ? 'filter-tab--active' : ''} ${
                counts.pending > 0 ? 'filter-tab--has-pending' : ''
              }`}
              onClick={() => setFilter('pending')}
            >
              Ожидает <span className="filter-count">{counts.pending}</span>
            </button>
          </div>

          <label className="search-box">
            <Search size={15} className="search-box__icon" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию или артикулу"
              aria-label="Поиск по позициям"
            />
            {query && (
              <button
                type="button"
                className="search-box__clear"
                onClick={() => setQuery('')}
                aria-label="Очистить поиск"
              >
                <X size={14} />
              </button>
            )}
          </label>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty-state">
          <p>По вашему запросу ничего не найдено.</p>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="table-wrap">
            <table className="positions-table">
              <thead>
                <tr>
                  <th className="col-num">#</th>
                  <th className="col-names">Ваша позиция → предложение поставщика</th>
                  <th className="col-qty">Кол-во</th>
                  <th className="col-price">Цена за ед.</th>
                  <th className="col-total">Сумма</th>
                  <th className="col-eta">Статус и срок отгрузки</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isPending = item.status === 'pending';
                  return (
                    <tr
                      key={item.id}
                      className={isPending ? 'row-pending' : undefined}
                    >
                      <td className="col-num tabular">{item.id}</td>
                      <td className="col-names">
                        <div className="name-stack">
                          <div className="name-client">
                            <span className="name-tag">Запрос</span>
                            <span className="name-client__text">{item.clientName}</span>
                          </div>
                          {isPending ? (
                            <div className="name-supplier name-supplier--pending">
                              <Clock3 size={14} aria-hidden="true" />
                              <span>
                                Подбираем аналог у поставщиков. Позиция не
                                бесплатная и не исключена из заявки.
                              </span>
                            </div>
                          ) : (
                            <div className="name-supplier">
                              <ArrowRight
                                size={13}
                                className="name-arrow"
                                aria-hidden="true"
                              />
                              <span className="name-supplier__text">
                                {item.supplierName}
                              </span>
                              {item.supplierSku && (
                                <span className="sku-pill">{item.supplierSku}</span>
                              )}
                              {item.isDemoEstimate && (
                                <span className="demo-estimate-pill">
                                  демо-подбор
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="col-qty tabular">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="col-price tabular">
                        {item.unitPriceKopecks !== null ? (
                          formatRubles(item.unitPriceKopecks)
                        ) : (
                          <span className="pending-value">Уточняется</span>
                        )}
                      </td>
                      <td className="col-total tabular">
                        {item.lineTotalKopecks !== null ? (
                          <strong>{formatRubles(item.lineTotalKopecks)}</strong>
                        ) : (
                          <span className="pending-value">Цена уточняется</span>
                        )}
                      </td>
                      <td className="col-eta">
                        {isPending ? (
                          <span className="badge badge--amber">
                            <Clock3 size={12} />
                            Ожидает подбора
                          </span>
                        ) : (
                          <div className="eta-stack">
                            <span className="badge badge--green">
                              <CheckCircle2 size={12} />
                              Подобрано
                            </span>
                            {item.shippingEta && (
                              <span className="eta-text">
                                <Truck size={12} aria-hidden="true" />
                                {item.shippingEta}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="positions-mobile">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <article
                  key={item.id}
                  className={`pos-card ${isPending ? 'pos-card--pending' : ''}`}
                >
                  <div className="pos-card__top">
                    <span className="pos-card__num tabular">№ {item.id}</span>
                    {isPending ? (
                      <span className="badge badge--amber">
                        <Clock3 size={12} />
                        Ожидает подбора
                      </span>
                    ) : (
                      <span className="badge badge--green">
                        <CheckCircle2 size={12} />
                        Подобрано
                      </span>
                    )}
                  </div>

                  <div className="pos-card__names">
                    <div className="pos-card__client-label">Ваша позиция</div>
                    <div className="pos-card__client">{item.clientName}</div>

                    <div className="pos-card__supplier-block">
                      <div className="pos-card__client-label">
                        {isPending ? 'Подбор поставщика' : 'Предложено поставщиком'}
                      </div>
                      {isPending ? (
                        <p className="pos-card__pending-copy">
                          Менеджер запрашивает наличие и цену. Позиция остаётся в
                          заявке, стоимость уточняется.
                        </p>
                      ) : (
                        <div className="pos-card__supplier-row">
                          <span>{item.supplierName}</span>
                          <div className="pos-card__tags">
                            {item.supplierSku && (
                              <span className="sku-pill">{item.supplierSku}</span>
                            )}
                            {item.isDemoEstimate && (
                              <span className="demo-estimate-pill">
                                демо-подбор
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pos-card__metrics">
                    <div>
                      <span className="metric-label">Количество</span>
                      <span className="metric-value tabular">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div>
                      <span className="metric-label">Цена</span>
                      <span className="metric-value tabular">
                        {item.unitPriceKopecks !== null ? (
                          formatRubles(item.unitPriceKopecks)
                        ) : (
                          <span className="pending-value">Уточняется</span>
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="metric-label">Сумма</span>
                      <span className="metric-value tabular">
                        {item.lineTotalKopecks !== null ? (
                          <strong>{formatRubles(item.lineTotalKopecks)}</strong>
                        ) : (
                          <span className="pending-value">Уточняется</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {!isPending && item.shippingEta && (
                    <div className="pos-card__eta">
                      <Truck size={13} aria-hidden="true" />
                      <span>Отгрузка: {item.shippingEta}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
