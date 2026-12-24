import { useMemo, useRef, useState } from 'react';
import { ArrowDownRight, Building2, Check, ChevronDown, Clock3, Download, ExternalLink, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { BASE_ORDER, DEFAULT_STAGE_ID, getOrderView } from './data/scenarios';
import { PositionsList, type FilterMode } from './components/PositionsList';
import { StatusGuideModal } from './components/StatusGuideModal';
import { StatusStepper } from './components/StatusStepper';
import { PayerDialog } from './components/PayerDialog';
import { Dialog } from './components/Dialog';
import type { OrderStageId } from './types';
import { formatRubles, pluralizePositions } from './utils/format';

type Panel = 'demo' | 'payer' | 'question';

export function App() {
  const [stageId, setStageId] = useState<OrderStageId>(DEFAULT_STAGE_ID);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const listTitle = useRef<HTMLHeadingElement>(null);
  const orderTitle = useRef<HTMLHeadingElement>(null);
  const { stage, items, matchedCount, pending, totalKopecks, shipping } = useMemo(() => getOrderView(stageId), [stageId]);
  const { invoice, paymentState } = stage;
  const matching = stageId === 'matching';
  const approval = stageId === 'awaiting_approval';
  const closePanel = () => setPanel(null);

  function resetList(mode: FilterMode) {
    setQuery('');
    setFilter(mode);
  }

  function showPending() {
    resetList('pending');
    requestAnimationFrame(() => {
      listTitle.current?.focus({ preventScroll: true });
      listTitle.current?.scrollIntoView({ block: 'start' });
    });
  }

  function changeStage(next: OrderStageId) {
    closePanel();
    resetList('all');
    setStageId(next);
  }

  function approve() {
    changeStage('awaiting_payment');
    orderTitle.current?.focus();
  }

  return (
    <>
      <a className="skip" href="#order">Перейти к заявке</a>
      <header className="masthead">
        <div className="container bar">
          <div className="brand">
            <img src="./mark.svg" alt="" width="40" height="40" />
            Кабинет покупателя
          </div>
          <button className="company" aria-haspopup="dialog" onClick={() => setPanel('payer')}>
            <Building2 size={18} aria-hidden="true" />
            {BASE_ORDER.payer.name}
            <span>Реквизиты</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <button className="demo" aria-haspopup="dialog" onClick={() => setPanel('demo')}>
            <SlidersHorizontal size={17} aria-hidden="true" /> Демо
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="container" id="order" tabIndex={-1}>
        <div className="sr-only" role="status" aria-atomic="true">
          {stage.title}. {stage.description} {totalKopecks !== null && formatRubles(totalKopecks)}{' '}
          {invoice ? paymentState === 'paid' ? 'Счёт оплачен' : 'Счёт не оплачен' : 'Счёт не выставлен'}
        </div>
        <section className="overview" aria-labelledby="order-title">
          <div className="process">
            <div className="headline">
              <h1 id="order-title" ref={orderTitle} tabIndex={-1}>Заявка №&nbsp;{BASE_ORDER.number}</h1>
              <span className="stage">{stage.title}</span>
            </div>
            <p className="next">
              {matching && <strong>Подобрано {matchedCount} из {items.length} позиций. </strong>}
              {stage.description}
            </p>
            {matching && pending.length > 0 && (
              <button className="pending-link" onClick={showPending}>
                <Clock3 size={18} aria-hidden="true" />
                <span>Ожидает подбора</span>
                <strong>№&nbsp;{pending[0].id} {pending[0].clientName}</strong>
                <ArrowDownRight size={19} aria-hidden="true" />
              </button>
            )}
            {stageId === 'paid_shipping' && (
              <div className="shipment">
                {Object.entries(shipping).map(([eta, count]) => (
                  <span key={eta}><strong>{count} {pluralizePositions(count)}</strong> за {eta.replace('-', '–')}</span>
                ))}
              </div>
            )}
            {approval && (
              <button className="primary approve" onClick={approve}>
                <Check size={18} aria-hidden="true" /> Согласовать заявку
              </button>
            )}
            <StatusStepper currentStageId={stageId} />
          </div>
          <div className="invoice">
            <div className="amount-label">
              {matching ? 'Предварительный итог' : 'Итог по заявке'}
              {invoice && <span className={paymentState}>{paymentState === 'paid' ? 'Оплачен' : 'Не оплачен'}</span>}
            </div>
            {totalKopecks !== null && <strong className="amount">{formatRubles(totalKopecks)}</strong>}
            <p>{matching ? 'Без № 10. Сумма может измениться.'
              : stageId === 'received' ? 'Сумма появится после подбора товаров.'
              : '10 позиций. Цена для № 10 указана для примера.'}</p>
            {invoice ? (
              <>
                <a className="primary" href={`./${invoice.filename}`} download={`${invoice.number}.pdf`}>
                  <Download size={19} aria-hidden="true" /> Скачать счёт PDF
                </a>
                <a className="preview" href={`./${invoice.filename}`} target="_blank" rel="noreferrer"
                   aria-label={`Открыть учебный счёт ${invoice.number} в новой вкладке`}>
                  Учебный счёт {invoice.number} <ExternalLink size={15} aria-hidden="true" />
                </a>
              </>
            ) : (
              <strong className="no-invoice">{approval ? 'Итоговый счёт появится после согласования' : 'Счёт не выставлен'}</strong>
            )}
          </div>
        </section>

        <PositionsList
          items={items} titleRef={listTitle} filter={filter} setFilter={setFilter}
          query={query} setQuery={setQuery} reset={() => resetList('all')}
        />
        <footer>
          <span>Учебная заявка. Счета не предназначены для оплаты.</span>
          <button aria-haspopup="dialog" onClick={() => setPanel('question')}>
            <MessageSquare size={17} aria-hidden="true" /> Вопрос менеджеру{draft.trim() && ' (черновик)'}
          </button>
        </footer>
      </main>

      {panel === 'payer' && <PayerDialog onClose={closePanel} />}
      {panel === 'demo' && <StatusGuideModal stageId={stageId} onSelect={changeStage} onClose={closePanel} />}
      {panel === 'question' && (
        <Dialog title="Вопрос менеджеру" onClose={closePanel}>
          <p>В демо вопрос остаётся в этом окне до перезагрузки страницы. Менеджер его не получит.</p>
          <label htmlFor="question">Черновик по заявке №&nbsp;{BASE_ORDER.number}</label>
          <textarea id="question" name="question" autoComplete="off" rows={4} value={draft}
            onChange={event => setDraft(event.target.value)} placeholder="Уточните, пожалуйста, срок поставки…" />
          <button className="primary" onClick={closePanel}>Готово</button>
        </Dialog>
      )}
    </>
  );
}
