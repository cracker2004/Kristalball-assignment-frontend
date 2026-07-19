import { useEffect, useState } from 'react';
import type { Base, EquipmentType } from '../types';
import { fetchBases, fetchEquipmentTypes } from '../api/resources';

export function useRefData() {
  const [bases, setBases] = useState<Base[]>([]);
  const [equipmentTypes, setEquipmentTypes] = useState<EquipmentType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchBases(), fetchEquipmentTypes()])
      .then(([b, e]) => {
        setBases(b);
        setEquipmentTypes(e);
      })
      .finally(() => setLoading(false));
  }, []);

  return { bases, equipmentTypes, loading };
}
