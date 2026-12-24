import { Clock3, ExternalLink } from 'lucide-react';
import { getProductPhoto } from '../data/photos';
import type { OrderItem } from '../types';
import { formatRubles } from '../utils/format';
import { computeOrderMetrics } from '../utils/metrics';
import { Dialog } from './Dialog';

interface ItemModalProps {
  item: OrderItem;
  onClose: () => void;
}

export function ItemModal({ item, onClose }: ItemModalProps) {
  const photo = getProductPhoto(item.id);
  const pending = item.status === 'pending';
  const metrics = computeOrderMetrics([item]);
  const pipe = metrics.pipeLengths[0];

  return (
    <Dialog
      title={`Позиция № ${item.id}`}
      className="item-dialog"
      onClose={onClose}
    >
      <div className="item-modal-grid">
        <figure className="item-figure">
          <img
            src={photo.src}
            alt={photo.alt}
            width="640"
            height="480"
          />
          <figcaption>
            <span>{photo.caption}</span>
            <small>
              Источник:{' '}
              <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
                Wikimedia Commons <ExternalLink size={12} aria-hidden="true" />
              </a>
              {' · '}
              {photo.author}
              {' · '}
              <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
                {photo.license}
              </a>
            </small>
          </figcaption>
        </figure>

        <div className="item-details">
          <div className="item-badges">
            <span className={pending ? 'badge badge-wait' : 'badge badge-done'}>
              {pending ? (
                <>
                  <Clock3 size={14} aria-hidden="true" /> В подборе
                </>
              ) : (
                'Подобрано'
              )}
            </span>
            {item.isDemoEstimate && (
              <span className="badge badge-demo">Демо-подбор</span>
            )}
            {item.supplierSku && (
              <span className="sku-chip" translate="no">
                Арт. {item.supplierSku}
              </span>
            )}
          </div>

          <h3 className="item-title">{item.clientName}</h3>

          <dl className="item-compare">
            <div>
              <dt>В вашей заявке</dt>
              <dd>{item.clientName}</dd>
            </div>
            <div>
              <dt>Предложение поставщика</dt>
              <dd>
                {pending
                  ? 'Ожидает подбора менеджером'
                  : item.supplierName ?? 'Не указано'}
              </dd>
            </div>
            <div>
              <dt>Количество</dt>
              <dd>
                {item.quantity}&nbsp;{item.unit}
                {pipe && (
                  <span className="muted-inline">
                    {' '}({pipe.quantity} × {pipe.unitLengthM} м = {pipe.totalLengthM} м)
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt>Цена за ед.</dt>
              <dd>
                {item.unitPriceKopecks !== null
                  ? formatRubles(item.unitPriceKopecks)
                  : 'Не определена'}
              </dd>
            </div>
            <div>
              <dt>Сумма</dt>
              <dd className={pending ? 'text-wait' : 'text-strong'}>
                {item.lineTotalKopecks !== null
                  ? formatRubles(item.lineTotalKopecks)
                  : 'В итог не входит'}
              </dd>
            </div>
            <div>
              <dt>Срок отгрузки</dt>
              <dd>
                {item.shippingEta
                  ? item.shippingEta.replace('-', '–')
                  : 'Уточняется менеджером'}
              </dd>
            </div>
          </dl>

          {item.isDemoEstimate && (
            <p className="item-note">
              Цена и артикул добавлены для демонстрации сценариев согласования, оплаты и отгрузки. В исходном файле order.json позиция № 10 ожидает подбора.
            </p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
