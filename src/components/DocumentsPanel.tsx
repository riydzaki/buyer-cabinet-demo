import { Download, ExternalLink } from 'lucide-react';
import { BASE_ORDER, ORDER_STAGES } from '../data/scenarios';
import type { OrderStageId } from '../types';
import { formatRubles } from '../utils/format';

interface DocumentsPanelProps {
  stageId: OrderStageId;
}

const INVOICE_DOCS = [
  {
    number: 'DEMO-853933',
    filename: 'invoice-demo.pdf',
    positionsCount: 9,
    totalKopecks: 13178600,
    scope: '9 подобранных позиций. Позиция № 10 в счёт не включена.',
    note: 'Исходный документ заявки.',
  },
  {
    number: 'DEMO-853933-02',
    filename: 'invoice-demo-02.pdf',
    positionsCount: 10,
    totalKopecks: 13914600,
    scope: '10 позиций. Для № 10 применена условная цена 1 840 ₽/шт.',
    note: 'Все 10 позиций после согласования.',
  },
] as const;

export function DocumentsPanel({ stageId }: DocumentsPanelProps) {
  const currentIndex = ORDER_STAGES.findIndex(s => s.id === stageId);
  const currentStage = ORDER_STAGES[currentIndex];
  const activeInvoiceNumber = currentStage.invoice?.number ?? null;

  return (
    <section className="documents" aria-labelledby="documents-title">
      <div className="docs-block">
        <div className="block-head">
          <h2 id="documents-title">Версии счёта PDF</h2>
          <span className="block-meta">Учебные документы, без банковских реквизитов и отдельного НДС</span>
        </div>
        <div className="docs-list">
          {INVOICE_DOCS.map(doc => {
            const isActive = activeInvoiceNumber === doc.number;
            const isFuture =
              (stageId === 'received') ||
              (doc.number === 'DEMO-853933-02' && stageId === 'matching') ||
              (doc.number === 'DEMO-853933-02' && stageId === 'awaiting_approval');
            const statusText = isActive
              ? currentStage.paymentState === 'paid'
                ? 'Актуален · оплачен (демо)'
                : 'Актуален · не оплачен'
              : doc.number === 'DEMO-853933' && currentIndex > 1
                ? 'Предварительная версия'
                : isFuture
                  ? 'Для следующих этапов'
                  : 'Не выставлен';

            return (
              <article
                key={doc.number}
                className={`doc-row${isActive ? ' doc-active' : ''}`}
              >
                <div className="doc-main">
                  <div className="doc-title-line">
                    <strong translate="no">{doc.number}</strong>
                    <span className={isActive ? (currentStage.paymentState === 'paid' ? 'doc-pill done-pill' : 'doc-pill active-pill') : 'doc-pill'}>
                      {statusText}
                    </span>
                  </div>
                  <p>{doc.scope}</p>
                  <small>{doc.note}</small>
                </div>
                <div className="doc-sum">
                  <strong>{formatRubles(doc.totalKopecks)}</strong>
                </div>
                <div className="doc-actions">
                  <a
                    className={isActive ? 'primary btn-sm' : 'btn-outline btn-sm'}
                    href={`./${doc.filename}`}
                    download={`${doc.number}.pdf`}
                  >
                    <Download size={16} aria-hidden="true" /> PDF
                  </a>
                  <a
                    className="btn-ghost btn-sm"
                    href={`./${doc.filename}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Открыть ${doc.number} в новой вкладке`}
                  >
                    Открыть <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="docs-columns">
        <div className="docs-block">
          <div className="block-head">
            <h3>Реквизиты сторон</h3>
            <span className="block-meta">Учебные реквизиты</span>
          </div>
          <dl className="req-grid">
            <div>
              <dt>Поставщик</dt>
              <dd>ООО Учебный поставщик (вымышленная организация)</dd>
            </div>
            <div>
              <dt>Плательщик</dt>
              <dd>{BASE_ORDER.payer.name}</dd>
            </div>
            <div>
              <dt>ИНН / КПП плательщика</dt>
              <dd translate="no">{BASE_ORDER.payer.inn} / {BASE_ORDER.payer.kpp}</dd>
            </div>
            <div>
              <dt>Адрес</dt>
              <dd>{BASE_ORDER.payer.address}</dd>
            </div>
            <div>
              <dt>Эл. почта</dt>
              <dd translate="no">{BASE_ORDER.payer.email}</dd>
            </div>
            <div>
              <dt>Банковские реквизиты и НДС</dt>
              <dd>Не указаны. Отдельное начисление НДС в учебном счёте не предусмотрено.</dd>
            </div>
          </dl>
        </div>

        <div className="docs-block">
          <div className="block-head">
            <h3>Этапы заявки</h3>
            <span className="block-meta">Этапы обработки</span>
          </div>
          <ol className="journal">
            {ORDER_STAGES.map((stage, index) => {
              const done = index < currentIndex;
              const current = index === currentIndex;
              return (
                <li
                  key={stage.id}
                  className={done ? 'j-done' : current ? 'j-current' : 'j-upcoming'}
                >
                  <div className="j-head">
                    <strong>{stage.title}</strong>
                    <span>
                      {done ? 'Пройден' : current ? 'Текущий' : 'Ожидается'}
                    </span>
                  </div>
                  <p>{stage.transition}</p>
                  <small>
                    {stage.invoice
                      ? `Счёт ${stage.invoice.number} · ${stage.paymentState === 'paid' ? 'оплачен (демо)' : 'не оплачен'}`
                      : 'Счёт на этом этапе не выставляется'}
                  </small>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
