import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { BASE_ORDER } from '../data/scenarios';
import { Dialog } from './Dialog';

export function PayerDialog({ onClose }: { onClose: () => void }) {
  const [result, setResult] = useState('');
  const payer = BASE_ORDER.payer;
  const details = [
    ['Поставщик', 'ООО Учебный поставщик (демо)'],
    ['Плательщик', payer.name],
    ['ИНН', payer.inn],
    ['КПП', payer.kpp],
    ['Адрес', payer.address],
    ['Эл. почта', payer.email],
  ];

  async function copyRequisites() {
    try {
      await navigator.clipboard.writeText(details.map(([key, value]) => `${key}: ${value}`).join('\n'));
      setResult('Скопировано');
    } catch {
      setResult('Выделите и скопируйте реквизиты вручную.');
    }
  }

  return (
    <Dialog title="Реквизиты сторон" onClose={onClose}>
      <dl>
        {details.map(([key, value]) => (
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <p>{payer.note} Банковские реквизиты и ставка НДС в исходном счёте не указаны.</p>
      <button type="button" className="primary" onClick={copyRequisites}>
        {result === 'Скопировано' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        Копировать реквизиты
      </button>
      <div role="status">{result}</div>
    </Dialog>
  );
}
