import { useMemo, useState } from 'react';
import { transport } from '@/lib/transport';

interface FieldConfig {
  id: string;
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
}

function NumberField({ id, label, description, value, onChange }: FieldConfig) {
  return (
    <div className="field">
      <label htmlFor={id}>
        <span className="field-label">{label}</span>
        <span className="field-desc">{description}</span>
      </label>
      <input
        id={id}
        type="number"
        min="0"
        step="any"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Calculator() {
  const [dist, setDist] = useState(1000);
  const [pile, setPile] = useState(3000);
  const [burn, setBurn] = useState(1);
  const [cap, setCap] = useState(1000);

  const delivered = useMemo(
    () => transport(dist, pile, burn, cap),
    [dist, pile, burn, cap],
  );

  const fields: FieldConfig[] = [
    { id: 'dist', label: 'D', description: 'Distance to town (km)', value: dist, onChange: setDist },
    { id: 'pile', label: 'N', description: 'Nuts at origin (kg)', value: pile, onChange: setPile },
    { id: 'burn', label: 'F', description: 'Fuel burn rate (kg/km)', value: burn, onChange: setBurn },
    { id: 'cap',  label: 'C', description: 'Cart capacity (kg)', value: cap,  onChange: setCap  },
  ];

  return (
    <div className="calculator">
      <div className="field-grid">
        {fields.map(f => (
          <NumberField key={f.id} {...f} />
        ))}
      </div>

      <div className="result-row">
        <span className="result-label">Delivered to town</span>
        <span className="result-value">
          {Number.isFinite(delivered) && delivered > 0
            ? `${delivered.toFixed(4)} kg`
            : '0 kg'}
        </span>
      </div>
    </div>
  );
}
