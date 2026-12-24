import { ArrowRight, X } from 'lucide-react';
import { STAGE_TRANSITIONS } from '../data/scenarios';

interface StatusGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function StatusGuideModal({ open, onClose }: StatusGuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-guide-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="status-guide-title">Как устроены статусы заявки</h3>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Закрыть окно"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-lead">
          Процесс обработки заявки и оплата разделены на два независимых статуса.
          Это помогает не перепутать, на каком этапе находится подбор товаров и
          нужно ли уже переводить деньги.
        </p>

        <div className="guide-split">
          <div className="guide-box">
            <h4>Статус заявки</h4>
            <p>
              Показывает, что делает команда и нужно ли действие покупателя:
              принятие, подбор, согласование, выставление счёта и отгрузка.
            </p>
          </div>
          <div className="guide-box">
            <h4>Статус оплаты</h4>
            <p>
              Принимает только понятные финансовые состояния: «Счёт не выставлен»,
              «Не оплачен» и «Оплачен».
            </p>
          </div>
        </div>

        <h4 className="modal-subheading">Переходы между этапами</h4>
        <ul className="transitions-list">
          {STAGE_TRANSITIONS.map((item, idx) => (
            <li key={idx} className="transitions-list__item">
              <div className="transitions-list__route">
                <span>{item.from}</span>
                <ArrowRight size={13} aria-hidden="true" />
                <strong>{item.to}</strong>
              </div>
              <p>{item.trigger}</p>
            </li>
          ))}
        </ul>

        <div className="modal-footer">
          <button type="button" className="btn btn--primary" onClick={onClose}>
            Понятно
          </button>
        </div>
      </div>
    </div>
  );
}
