import type { Base, EquipmentType } from '../types';

export interface FilterValues {
  base: string;
  equipmentType: string;
  startDate: string;
  endDate: string;
}

interface FilterBarProps {
  values: FilterValues;
  onChange: (values: FilterValues) => void;
  bases: Base[];
  equipmentTypes: EquipmentType[];
  showBaseFilter: boolean;
}

export function FilterBar({ values, onChange, bases, equipmentTypes, showBaseFilter }: FilterBarProps) {
  function set<K extends keyof FilterValues>(key: K, value: FilterValues[K]) {
    onChange({ ...values, [key]: value });
  }

  return (
    <div className="filter-bar">
      {showBaseFilter && (
        <label className="filter-field">
          Base
          <select value={values.base} onChange={(e) => set('base', e.target.value)}>
            <option value="">All bases</option>
            {bases.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="filter-field">
        Equipment type
        <select value={values.equipmentType} onChange={(e) => set('equipmentType', e.target.value)}>
          <option value="">All types</option>
          {equipmentTypes.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        From
        <input type="date" value={values.startDate} onChange={(e) => set('startDate', e.target.value)} />
      </label>
      <label className="filter-field">
        To
        <input type="date" value={values.endDate} onChange={(e) => set('endDate', e.target.value)} />
      </label>
    </div>
  );
}
