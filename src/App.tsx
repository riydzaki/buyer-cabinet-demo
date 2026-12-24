import { useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  List,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';
import { BASE_ORDER, DEFAULT_STAGE_ID, getOrderView } from './data/scenarios';
import { PositionsList, type FilterMode } from './components/PositionsList';
import { DocumentsPanel } from './components/DocumentsPanel';
import { ItemModal } from './components/ItemModal';
import { StatusGuideModal } from './components/StatusGuideModal';
import { StatusStepper } from './components/StatusStepper';
import { PayerDialog } from './components/PayerDialog';
import { Dialog } from './components/Dialog';
import type { OrderItem, OrderStageId } from './types';
import { formatRubles, pluralizePositions } from './utils/format';
import { computeOrderMetrics } from './utils/metrics';

type Panel = 'demo' | 'payer' | 'question';
type Tab = 'positions' | 'documents';

export function App() {
  const [stageId, setStageId] = useState<OrderStageId>(DEFAULT_STAGE_ID);
  const [activeTab, setActiveTab] = useState<Tab>('positions');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [inspectedItem, setInspectedItem] = useState<OrderItem | null>(null);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const listTitle = useRef<HTMLHeadingElement>(null);
  const orderTitle = useRef<HTMLHeadingElement>(null);
  const positionsTabRef = useRef<HTMLButtonElement>(null);
  const documentsTabRef = useRef<HTMLButtonElement>(null);

  const { stage, items, matchedCount, pending, totalKopecks, shipping } = useMemo(
    () => getOrderView(stageId),
    [stageId],
  );
  const metrics = useMemo(() => computeOrderMetrics(items), [items]);
  const { invoice, paymentState } = stage;
  const matching = stageId === 'matching';
  const approval = stageId === 'awaiting_approval';
  const closePanel = () => setPanel(null);

  function resetList(mode: FilterMode) {
    setQuery('');
    setFilter(mode);
  }

  function showPending() {
    setActiveTab('positions');
    resetList('pending');
    requestAnimationFrame(() => {
      listTitle.current?.focus({ preventScroll: true });
      listTitle.current?.scrollIntoView({ block: 'start' });
    });
  }

  function changeStage(next: OrderStageId) {
    closePanel();
    setInspectedItem(null);
    resetList('all');
    setStageId(next);
  }

  function approve() {
    changeStage('awaiting_payment');
    orderTitle.current?.focus();
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') {
      return;
    }
    event.preventDefault();
    const next: Tab =
      event.key === 'Home'
        ? 'positions'
        : event.key === 'End'
          ? 'documents'
          : activeTab === 'positions'
            ? 'documents'
            : 'positions';
    setActiveTab(next);
    (next === 'positions' ? positionsTabRef : documentsTabRef).current?.focus();
  }

  return (
    <>
      <a className="skip" href="#order">Перейти к заявке</a>

      <header className="masthead">
        <div className="container bar">
          <div className="brand">
            <img src="./mark.svg" alt="" width="28" height="28" />
            <span>Кабинет покупателя</span>
          </div>
          <button type="button" className="company" aria-haspopup="dialog" onClick={() => setPanel('payer')}>
            <Building2 size={16} aria-hidden="true" />
            <span className="company-name">{BASE_ORDER.payer.name}</span>
            <span className="company-action">Реквизиты</span>
            <ChevronDown size={15} aria-hidden="true" />
          </button>
          <button type="button" className="demo" aria-haspopup="dialog" onClick={() => setPanel('demo')}>
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Демо</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="print-only print-head">
        <div>
          <strong>Заявка № {BASE_ORDER.number} · {stage.title}</strong>
          <div>Поставщик: ООО Учебный поставщик (вымышленная организация)</div>
          <div>
            Плательщик: {BASE_ORDER.payer.name}, ИНН {BASE_ORDER.payer.inn}, КПП {BASE_ORDER.payer.kpp},{' '}
            {BASE_ORDER.payer.address}, {BASE_ORDER.payer.email}
          </div>
        </div>
        <div className="print-head-right">
          {invoice ? <div>Счёт: {invoice.number}</div> : <div>Счёт не выставлен</div>}
          {totalKopecks !== null && <strong>Итого: {formatRubles(totalKopecks)}</strong>}
          <div>Демо-документ. Не для оплаты.</div>
        </div>
      </div>

      <main className="container" id="order" tabIndex={-1}>
        <div className="sr-only" role="status" aria-atomic="true">
          {stage.title}. {stage.description} {totalKopecks !== null && formatRubles(totalKopecks)}{' '}
          {invoice ? (paymentState === 'paid' ? 'Счёт оплачен' : 'Счёт не оплачен') : 'Счёт не выставлен'}
        </div>

        <section className="overview" aria-labelledby="order-title">
          <div className="process">
            <div className="headline">
              <h1 id="order-title" ref={orderTitle} tabIndex={-1}>Заявка №&nbsp;{BASE_ORDER.number}</h1>
              <span className="stage">{stage.title}</span>
            </div>
            <p className="next">
              {matching && <strong>{matchedCount} из {items.length} позиций подобраны. </strong>}
              {stage.description}
            </p>
            <div className="overview-meta">
              <span>Трубы: <strong>{metrics.totalPipeLengthM}&nbsp;м</strong></span>
              <span>Всего: <strong>{metrics.totalUnits}&nbsp;шт.</strong></span>
              <span>Оплата: <strong>{!invoice ? 'счёт не выставлен' : paymentState === 'paid' ? 'оплачен (демо)' : 'не оплачен'}</strong></span>
            </div>
            {matching && pending.length > 0 && (
              <button type="button" className="pending-link" onClick={showPending}>
                <Clock3 size={16} aria-hidden="true" />
                <span>В подборе</span>
                <strong>№&nbsp;{pending[0].id} {pending[0].clientName}</strong>
                <ArrowDownRight size={17} aria-hidden="true" />
              </button>
            )}
            {stageId === 'paid_shipping' && (
              <div className="shipment">
                {Object.entries(shipping).map(([eta, count]) => (
                  <span key={eta}>
                    <strong>{count} {pluralizePositions(count)}</strong>: {eta.replace('-', '–')}
                  </span>
                ))}
              </div>
            )}
            {approval && (
              <button type="button" className="primary approve" onClick={approve}>
                <Check size={17} aria-hidden="true" /> Согласовать заявку
              </button>
            )}
            <StatusStepper currentStageId={stageId} />
          </div>

          <div className="invoice">
            <div className="amount-label">
              <span>{matching ? 'Предварительный итог' : 'Итог по заявке'}</span>
              {invoice && (
                <span className={paymentState}>
                  {paymentState === 'paid' ? 'Оплачен' : 'Не оплачен'}
                </span>
              )}
            </div>
            {totalKopecks !== null && <strong className="amount">{formatRubles(totalKopecks)}</strong>}
            <p>
              {matching
                ? 'Без №\u00a010. Сумма обновится после подбора.'
                : stageId === 'received'
                  ? 'Сумма появится после подбора позиций.'
                  : '10 позиций. Цена №\u00a010 добавлена для демо.'}
            </p>
            {invoice ? (
              <div className="invoice-actions">
                <a className="primary" href={`./${invoice.filename}`} download={`${invoice.number}.pdf`}>
                  <Download size={17} aria-hidden="true" /> Скачать счёт PDF
                </a>
                <a
                  className="preview"
                  href={`./${invoice.filename}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Открыть счёт ${invoice.number} в новой вкладке`}
                >
                  Счёт {invoice.number} <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            ) : (
              <strong className="no-invoice">
                {approval ? 'Счёт появится после согласования' : 'Счёт не выставлен'}
              </strong>
            )}
          </div>
        </section>

        <div className="tabs" role="tablist" aria-label="Разделы заявки" onKeyDown={onTabKeyDown}>
          <button
            ref={positionsTabRef}
            type="button"
            role="tab"
            id="tab-positions"
            aria-selected={activeTab === 'positions'}
            aria-controls="panel-positions"
            tabIndex={activeTab === 'positions' ? 0 : -1}
            onClick={() => setActiveTab('positions')}
          >
            <List size={15} aria-hidden="true" />
            <span>Состав<span className="tab-extra"> заявки</span></span>
            <span className="tab-count">{items.length}</span>
          </button>
          <button
            ref={documentsTabRef}
            type="button"
            role="tab"
            id="tab-documents"
            aria-selected={activeTab === 'documents'}
            aria-controls="panel-documents"
            tabIndex={activeTab === 'documents' ? 0 : -1}
            onClick={() => setActiveTab('documents')}
          >
            <FileText size={15} aria-hidden="true" />
            <span>Документы<span className="tab-extra"> и журнал</span></span>
            <span className="tab-count">2</span>
          </button>
        </div>

        <div
          id="panel-positions"
          role="tabpanel"
          aria-labelledby="tab-positions"
          hidden={activeTab !== 'positions'}
        >
          <PositionsList
            orderNumber={BASE_ORDER.number}
            stage={stage}
            items={items}
            totalKopecks={totalKopecks}
            titleRef={listTitle}
            filter={filter}
            setFilter={setFilter}
            query={query}
            setQuery={setQuery}
            reset={() => resetList('all')}
            onInspectItem={item => setInspectedItem(item)}
          />
        </div>

        {activeTab === 'documents' && (
          <div id="panel-documents" role="tabpanel" aria-labelledby="tab-documents">
            <DocumentsPanel stageId={stageId} />
          </div>
        )}

        <footer>
          <span>Демо-данные, счета не предназначены для оплаты. Фото: Wikimedia Commons (CC0 / CC BY / CC BY-SA).</span>
          <button type="button" aria-haspopup="dialog" onClick={() => setPanel('question')}>
            <MessageSquare size={15} aria-hidden="true" />
            Вопрос менеджеру{draft.trim() && ' (черновик)'}
          </button>
        </footer>
      </main>

      {inspectedItem && (
        <ItemModal item={inspectedItem} onClose={() => setInspectedItem(null)} />
      )}
      {panel === 'payer' && <PayerDialog onClose={closePanel} />}
      {panel === 'demo' && <StatusGuideModal stageId={stageId} onSelect={changeStage} onClose={closePanel} />}
      {panel === 'question' && (
        <Dialog title="Вопрос менеджеру" onClose={closePanel}>
          <p>Черновик хранится только в браузере до перезагрузки страницы. Сообщение не отправляется.</p>
          <label htmlFor="question">Заявка №&nbsp;{BASE_ORDER.number}</label>
          <textarea
            id="question"
            name="question"
            autoComplete="off"
            rows={4}
            value={draft}
            onChange={event => setDraft(event.target.value)}
            placeholder="Уточните, пожалуйста, срок поставки…"
          />
          <button type="button" className="primary" onClick={closePanel}>Готово</button>
        </Dialog>
      )}
    </>
  );
}
