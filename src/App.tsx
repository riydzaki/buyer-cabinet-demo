import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  HelpCircle,
  Info,
  Mail,
  MapPin,
  MessageSquare,
  Receipt,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  BASE_ORDER,
  DEFAULT_STAGE_ID,
  ORDER_STAGES,
  getItemsForStage,
  getStageById,
} from './data/scenarios';
import { PositionsList } from './components/PositionsList';
import { StatusGuideModal } from './components/StatusGuideModal';
import { StatusStepper } from './components/StatusStepper';
import type { OrderStageId } from './types';
import { formatRubles, pluralizePositions } from './utils/format';

const INVOICE_FILE_URL = './invoice-demo.pdf';

export function App() {
  const [stageId, setStageId] = useState<OrderStageId>(DEFAULT_STAGE_ID);
  const [copied, setCopied] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const stage = getStageById(stageId);
  const items = useMemo(() => getItemsForStage(stageId), [stageId]);

  const summary = useMemo(() => {
    const matched = items.filter((item) => item.status === 'matched');
    const pending = items.filter((item) => item.status === 'pending');
    const totalKopecks = matched.reduce(
      (sum, item) => sum + (item.lineTotalKopecks ?? 0),
      0,
    );
    const hasDemoEstimate = items.some((item) => item.isDemoEstimate);
    const etaGroups = matched.reduce<Record<string, number>>((acc, item) => {
      if (!item.shippingEta) return acc;
      acc[item.shippingEta] = (acc[item.shippingEta] ?? 0) + 1;
      return acc;
    }, {});

    return {
      matchedCount: matched.length,
      pendingCount: pending.length,
      totalCount: items.length,
      totalKopecks,
      pendingNames: pending.map((p) => `№ ${p.id} ${p.clientName}`),
      hasDemoEstimate,
      etaGroups,
    };
  }, [items]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3600);
  };

  const handleCopyRequisites = async () => {
    const p = BASE_ORDER.payer;
    const text = [
      p.name,
      `ИНН: ${p.inn}`,
      `КПП: ${p.kpp}`,
      `Адрес: ${p.address}`,
      `Email: ${p.email}`,
      `Заявка № ${BASE_ORDER.number} / Счёт № ${BASE_ORDER.invoice.number}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast('Учебные реквизиты скопированы');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Не удалось скопировать автоматически — выделите текст вручную');
    }
  };

  const handleApproveOrder = () => {
    setStageId('awaiting_payment');
    showToast('Заявка согласована. Статус переведён в «Счёт выставлен».');
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentText('');
    setCommentOpen(false);
    showToast('Комментарий сохранён в демо-режиме (без отправки на сервер)');
  };

  const paymentBadgeClass =
    stage.paymentState === 'paid'
      ? 'badge--green'
      : stage.paymentState === 'unpaid'
        ? 'badge--slate-strong'
        : 'badge--neutral';

  return (
    <div className="page">
      {/* Compact demo ribbon */}
      <div className="demo-banner">
        <div className="container demo-banner__inner">
          <div className="demo-banner__text">
            <Info size={14} aria-hidden="true" />
            <span>
              <strong>Учебный прототип.</strong> Реквизиты ООО «Учебный
              покупатель» и счёт № {BASE_ORDER.invoice.number} вымышленные и не
              предназначены для оплаты.
            </span>
          </div>
          <button
            type="button"
            className="demo-banner__link"
            onClick={() => setGuideOpen(true)}
          >
            <HelpCircle size={14} aria-hidden="true" />
            Как устроены статусы
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="container main">
        {/* Top scenario bar for reviewers */}
        <div className="scenario-bar" aria-label="Демонстрация состояний заявки">
          <span className="scenario-bar__label">Сценарий для проверки:</span>
          <div className="scenario-bar__pills">
            {ORDER_STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`scenario-pill ${stageId === s.id ? 'scenario-pill--active' : ''}`}
                onClick={() => setStageId(s.id)}
              >
                {s.shortLabel}
                {s.isOriginalData && (
                  <span className="scenario-pill__dot" title="Исходные данные order.json" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Order header */}
        <header className="order-header">
          <div className="order-header__left">
            <div className="order-eyebrow">
              <span>Кабинет покупателя</span>
              <span className="eyebrow-sep">·</span>
              <span>Счёт № {BASE_ORDER.invoice.number}</span>
            </div>
            <h1 className="order-title">Заявка № {BASE_ORDER.number}</h1>
            <div className="status-pair">
              <div className="status-chip">
                <span className="status-chip__label">Статус заявки</span>
                <span
                  className={`badge ${
                    stage.buyerActionRequired
                      ? 'badge--amber'
                      : stage.id === 'paid_shipping'
                        ? 'badge--green'
                        : 'badge--blue'
                  }`}
                >
                  {stage.title}
                </span>
              </div>
              <div className="status-chip">
                <span className="status-chip__label">Оплата</span>
                <span className={`badge ${paymentBadgeClass}`}>
                  {stage.paymentLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="order-header__actions">
            {stage.invoiceAvailable ? (
              <>
                <a
                  href={INVOICE_FILE_URL}
                  download={`${BASE_ORDER.invoice.number}.pdf`}
                  className="btn btn--primary"
                >
                  <Download size={16} aria-hidden="true" />
                  Скачать счёт PDF
                </a>
                <a
                  href={INVOICE_FILE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--secondary"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  Открыть
                </a>
              </>
            ) : (
              <button type="button" className="btn btn--secondary" disabled>
                <Receipt size={16} aria-hidden="true" />
                Счёт ещё формируется
              </button>
            )}
          </div>
        </header>

        {stage.scenarioNote && (
          <div className="scenario-notice">
            <Info size={15} aria-hidden="true" />
            <span>
              {stage.scenarioNote}{' '}
              <button
                type="button"
                className="link-inline"
                onClick={() => setStageId(DEFAULT_STAGE_ID)}
              >
                Вернуться к исходной заявке (9 из 10)
              </button>
            </span>
          </div>
        )}

        {/* Progress + Next action */}
        <section className="card progress-card" aria-label="Статус и следующие шаги">
          <StatusStepper currentStageId={stageId} onSelectStage={setStageId} />

          <div
            className={`next-action ${
              stage.buyerActionRequired
                ? 'next-action--required'
                : stage.id === 'paid_shipping'
                  ? 'next-action--done'
                  : ''
            }`}
          >
            <div className="next-action__body">
              <div className="next-action__title">
                {stage.buyerActionRequired ? (
                  <AlertTriangle size={17} aria-hidden="true" />
                ) : stage.id === 'paid_shipping' ? (
                  <CheckCircle2 size={17} aria-hidden="true" />
                ) : (
                  <ShieldCheck size={17} aria-hidden="true" />
                )}
                <span>{stage.buyerActionTitle}</span>
              </div>
              <p className="next-action__text">{stage.buyerActionText}</p>
            </div>

            <div className="next-action__cta">
              {stage.id === 'awaiting_approval' && (
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={handleApproveOrder}
                >
                  <Check size={15} aria-hidden="true" />
                  Согласовать заявку
                </button>
              )}
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setCommentOpen(true)}
              >
                <MessageSquare size={15} aria-hidden="true" />
                Вопрос менеджеру
              </button>
            </div>
          </div>
        </section>

        {/* Two-column layout: Summary + Payer */}
        <div className="top-grid">
          {/* Summary card */}
          <section className="card summary-card" aria-labelledby="summary-title">
            <div className="summary-card__head">
              <h2 id="summary-title" className="section-title">
                Итог по заявке
              </h2>
              {summary.pendingCount > 0 && summary.matchedCount > 0 && (
                <span className="badge badge--amber">Предварительно</span>
              )}
              {summary.matchedCount === summary.totalCount &&
                !summary.hasDemoEstimate && (
                  <span className="badge badge--green">Окончательно</span>
                )}
              {summary.hasDemoEstimate && (
                <span className="badge badge--blue">Демо-расчёт</span>
              )}
            </div>

            <div className="summary-total tabular">
              {summary.matchedCount === 0
                ? 'Сумма уточняется'
                : formatRubles(summary.totalKopecks)}
            </div>

            <p className="summary-caption">
              {summary.matchedCount === 0 && (
                <>
                  Менеджер ещё подбирает позиции из вашей заявки. Сумма появится,
                  как только поступят первые предложения поставщиков.
                </>
              )}
              {summary.matchedCount > 0 && summary.pendingCount > 0 && (
                <>
                  Рассчитано по{' '}
                  <strong>
                    {summary.matchedCount} из {summary.totalCount}{' '}
                    {pluralizePositions(summary.totalCount)}
                  </strong>
                  . Итоговая сумма изменится, когда подберём{' '}
                  <strong>{summary.pendingNames.join(', ')}</strong>.
                </>
              )}
              {summary.matchedCount === summary.totalCount && (
                <>
                  Все {summary.totalCount} {pluralizePositions(summary.totalCount)}{' '}
                  подобраны.{' '}
                  {summary.hasDemoEstimate
                    ? 'В учебном сценарии для позиции № 10 подставлена демо-цена 7 360 ₽.'
                    : 'Стоимость зафиксирована.'}
                </>
              )}
            </p>

            <div className="summary-divider" />

            <div className="summary-rows">
              <div className="summary-row">
                <span>Подобрано позиций</span>
                <strong className="tabular">
                  {summary.matchedCount} / {summary.totalCount}
                </strong>
              </div>
              <div className="summary-row">
                <span>Статус оплаты</span>
                <strong>{stage.paymentLabel}</strong>
              </div>
              <div className="summary-row">
                <span>Учебный счёт</span>
                <span className="tabular">{BASE_ORDER.invoice.number}</span>
              </div>
            </div>

            {Object.keys(summary.etaGroups).length > 0 && (
              <div className="eta-summary">
                <div className="eta-summary__title">
                  <Truck size={14} aria-hidden="true" />
                  <span>Ориентировочные сроки отгрузки</span>
                </div>
                <ul className="eta-summary__list">
                  {Object.entries(summary.etaGroups).map(([eta, count]) => (
                    <li key={eta}>
                      <span>{eta}</span>
                      <strong className="tabular">
                        {count} {pluralizePositions(count)}
                      </strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="summary-hint">{stage.invoiceHint}</p>
          </section>

          {/* Payer / Requisites card */}
          <section className="card payer-card" aria-labelledby="payer-title">
            <div className="payer-card__head">
              <h2 id="payer-title" className="section-title">
                Покупатель и реквизиты
              </h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleCopyRequisites}
              >
                {copied ? (
                  <>
                    <Check size={14} aria-hidden="true" />
                    Скопировано
                  </>
                ) : (
                  <>
                    <Copy size={14} aria-hidden="true" />
                    Копировать
                  </>
                )}
              </button>
            </div>

            <div className="payer-name">
              <Building2 size={16} aria-hidden="true" />
              <span>{BASE_ORDER.payer.name}</span>
            </div>

            <dl className="requisites-grid">
              <div>
                <dt>ИНН</dt>
                <dd className="tabular">{BASE_ORDER.payer.inn}</dd>
              </div>
              <div>
                <dt>КПП</dt>
                <dd className="tabular">{BASE_ORDER.payer.kpp}</dd>
              </div>
              <div className="req-full">
                <dt>
                  <MapPin size={12} aria-hidden="true" />
                  Юридический адрес
                </dt>
                <dd>{BASE_ORDER.payer.address}</dd>
              </div>
              <div className="req-full">
                <dt>
                  <Mail size={12} aria-hidden="true" />
                  Email для уведомлений
                </dt>
                <dd>{BASE_ORDER.payer.email}</dd>
              </div>
            </dl>

            <div className="payer-note">
              <span>{BASE_ORDER.payer.note}</span>
            </div>
          </section>
        </div>

        {/* Positions list */}
        <PositionsList items={items} />
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span>
            Кабинет покупателя · заявка № {BASE_ORDER.number} (статический
            фронтенд-прототип)
          </span>
          <button
            type="button"
            className="link-inline"
            onClick={() => setGuideOpen(true)}
          >
            Логика статусов и переходов
          </button>
        </div>
      </footer>

      <StatusGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Comment modal */}
      {commentOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="comment-title"
          onClick={() => setCommentOpen(false)}
        >
          <div className="modal-panel modal-panel--sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="comment-title">Вопрос менеджеру</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setCommentOpen(false)}
                aria-label="Закрыть окно"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSendComment}>
              <p className="modal-lead">
                Заявка № {BASE_ORDER.number}. Можно уточнить замену по позиции № 10
                или сроки отгрузки. В прототипе сообщение сохраняется локально.
              </p>
              <textarea
                className="textarea"
                rows={4}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Например: подскажите, когда будет цена по тройнику DN160/110 45°?"
                required
              />
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setCommentOpen(false)}
                >
                  Отмена
                </button>
                <button type="submit" className="btn btn--primary">
                  Отправить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
