export type Role = 'admin' | 'base_commander' | 'logistics_officer';

export type EquipmentCategory = 'vehicle' | 'weapon' | 'ammunition';

export interface Base {
  _id: string;
  name: string;
  code: string;
  location: string;
}

export interface EquipmentType {
  _id: string;
  name: string;
  category: EquipmentCategory;
  unit: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  base: string | null;
}

export interface RefRef {
  _id: string;
  name: string;
  code?: string;
  category?: EquipmentCategory;
  unit?: string;
}

export interface Purchase {
  _id: string;
  base: RefRef;
  equipmentType: RefRef;
  quantity: number;
  date: string;
  purchaseOrderNumber: string;
  createdBy: { _id: string; name: string; email: string };
}

export interface Transfer {
  _id: string;
  fromBase: RefRef;
  toBase: RefRef;
  equipmentType: RefRef;
  quantity: number;
  date: string;
  createdBy: { _id: string; name: string; email: string };
}

export interface Assignment {
  _id: string;
  base: RefRef;
  equipmentType: RefRef;
  quantity: number;
  assignedTo: string;
  date: string;
  status: 'assigned' | 'returned';
  returnedDate: string | null;
  createdBy: { _id: string; name: string; email: string };
}

export interface Expenditure {
  _id: string;
  base: RefRef;
  equipmentType: RefRef;
  quantity: number;
  date: string;
  reason: string;
  createdBy: { _id: string; name: string; email: string };
}

export interface BalanceMetrics {
  openingBalance: number;
  closingBalance: number;
  netMovement: number;
  purchases: number;
  transferIn: number;
  transferOut: number;
  assigned: number;
  expended: number;
}

export interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  base: Base | null;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  user: string | null;
  userEmail: string | null;
  role: Role | null;
  method: string;
  path: string;
  payload: unknown;
  statusCode: number;
  ip: string;
  timestamp: string;
}
