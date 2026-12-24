import { Check, Clock, AlertCircle, Package, FileText } from 'lucide-react';
import { ORDER_STAGES } from '../data/scenarios';
import type { OrderStageId } from '../types';

interface StatusStepperProps {
  currentStageId: OrderStageId;
  onSelectStage: (stageId: OrderStageId) => void;
}

const STAGE_ICONS: Record<OrderStageId, typeof Check> = {
  received: FileText,
  matching: Clock,
  awaiting_approval: AlertCircle,
  awaiting_payment: FileText,
  paid_shipping: Package,
};

export function StatusStepper({ currentStageId, onSelectStage }: StatusStepperProps) {
  const currentIndex = ORDER_STAGES.findIndex((s) => s.id === currentStageId);

  return (
    <div className="stepper" role="list" aria-label="Этапы обработки заявки">
      {ORDER_STAGES.map((stage, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const isUpcoming = index > currentIndex;
        const Icon = isCompleted ? Check : STAGE_ICONS[stage.id];

        return (
          <button
            key={stage.id}
            type="button"
            className={`stepper__item ${
              isCompleted
                ? 'stepper__item--done'
                : isActive
                  ? stage.buyerActionRequired
                    ? 'stepper__item--action'
                    : 'stepper__item--active'
                  : 'stepper__item--upcoming'
            }`}
            onClick={() => onSelectStage(stage.id)}
            aria-current={isActive ? 'step' : undefined}
            title={`Посмотреть состояние: ${stage.title}`}
          >
            <span className="stepper__node">
              <Icon size={14} strokeWidth={isCompleted ? 2.6 : 2} />
            </span>
            <span className="stepper__text">
              <span className="stepper__label">{stage.shortLabel}</span>
              <span className="stepper__meta">
                {isCompleted && 'Пройден'}
                {isActive && (stage.buyerActionRequired ? 'Нужно действие' : 'Сейчас')}
                {isUpcoming && 'Далее'}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
