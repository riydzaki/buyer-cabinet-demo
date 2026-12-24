import { Check } from 'lucide-react';
import { DEFAULT_STAGE_ID, ORDER_STAGES } from '../data/scenarios';
import type { OrderStageId } from '../types';
import { Dialog } from './Dialog';

interface StatusGuideModalProps {
  stageId: OrderStageId;
  onSelect: (id: OrderStageId) => void;
  onClose: () => void;
}

export function StatusGuideModal({ stageId, onSelect, onClose }: StatusGuideModalProps) {
  return (
    <Dialog title="Демо-сценарии" onClose={onClose}>
      <p>Выберите этап заявки. Статус оплаты показан отдельно. Все данные учебные.</p>
      <ol className="scenarios">
        {ORDER_STAGES.map(stage => (
          <li key={stage.id}>
            <button aria-pressed={stage.id === stageId} onClick={() => onSelect(stage.id)}>
              <strong>{stage.title}{stage.id === DEFAULT_STAGE_ID && ' (исходная заявка)'}</strong>
              <span>{stage.transition}</span>
              {stage.id === stageId && <Check size={18} aria-hidden="true" />}
            </button>
          </li>
        ))}
      </ol>
    </Dialog>
  );
}
