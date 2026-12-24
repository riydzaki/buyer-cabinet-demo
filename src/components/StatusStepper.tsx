import { Check } from 'lucide-react';
import { ORDER_STAGES } from '../data/scenarios';
import type { OrderStageId } from '../types';

export function StatusStepper({ currentStageId }: { currentStageId: OrderStageId }) {
  const currentIndex = ORDER_STAGES.findIndex(stage => stage.id === currentStageId);

  const following = ORDER_STAGES[currentIndex + 1];

  return (
    <div className="progress">
      <ol className="stepper" aria-label="Этапы обработки заявки">
        {ORDER_STAGES.map((stage, index) => {
          const done = index < currentIndex;
          const current = index === currentIndex;
          return (
            <li key={stage.id} className={done ? 'done' : undefined} aria-current={current ? 'step' : undefined}>
              <span className="node" aria-hidden="true">
                {done ? <Check size={15} strokeWidth={3} /> : index + 1}
              </span>
              <span className="sr-only">{done ? 'Пройден' : current ? 'Сейчас' : 'Впереди'} </span>
              <span className="step-label">{stage.shortLabel}</span>
            </li>
          );
        })}
      </ol>
      <div className="compact-status" aria-hidden="true">
        <span>Этап {currentIndex + 1} из {ORDER_STAGES.length}</span>
        {following && <span>Далее · {following.shortLabel}</span>}
      </div>
    </div>
  );
}
