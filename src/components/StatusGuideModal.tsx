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
    <Dialog title="Демо-этапы заявки" onClose={onClose}>
      <p>Переключайте этап, чтобы проверить вид таблицы, документов и статуса оплаты. Все данные вымышленные.</p>
      <ol className="scenarios">
        {ORDER_STAGES.map(stage => (
          <li key={stage.id}>
            <button type="button" aria-pressed={stage.id === stageId} onClick={() => onSelect(stage.id)}>
              <strong>{stage.title}{stage.id === DEFAULT_STAGE_ID && ' (исходная заявка)'}</strong>
              <span>{stage.transition}</span>
              {stage.id === stageId && <Check size={17} aria-hidden="true" />}
            </button>
          </li>
        ))}
      </ol>
    </Dialog>
  );
}
