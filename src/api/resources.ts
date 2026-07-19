import { api } from './client';
import type {
  Assignment,
  AuditLog,
  AuthUser,
  Base,
  BalanceMetrics,
  EquipmentType,
  Expenditure,
  ManagedUser,
  Purchase,
  Role,
  Transfer,
} from '../types';

export interface Filters {
  base?: string;
  equipmentType?: string;
  startDate?: string;
  endDate?: string;
}

function toParams(filters: Filters) {
  const params: Record<string, string> = {};
  if (filters.base) params.base = filters.base;
  if (filters.equipmentType) params.equipmentType = filters.equipmentType;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  return params;
}

export async function login(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function fetchBases(): Promise<Base[]> {
  const { data } = await api.get('/bases');
  return data;
}

export async function fetchEquipmentTypes(): Promise<EquipmentType[]> {
  const { data } = await api.get('/equipment-types');
  return data;
}

export async function fetchDashboardMetrics(filters: Filters): Promise<BalanceMetrics> {
  const { data } = await api.get('/dashboard/metrics', { params: toParams(filters) });
  return data;
}

export async function fetchPurchases(filters: Filters): Promise<Purchase[]> {
  const { data } = await api.get('/purchases', { params: toParams(filters) });
  return data;
}

export async function createPurchase(payload: {
  base: string;
  equipmentType: string;
  quantity: number;
  date: string;
  purchaseOrderNumber: string;
}): Promise<Purchase> {
  const { data } = await api.post('/purchases', payload);
  return data;
}

export async function fetchTransfers(filters: Filters): Promise<Transfer[]> {
  const { data } = await api.get('/transfers', { params: toParams(filters) });
  return data;
}

export async function createTransfer(payload: {
  fromBase: string;
  toBase: string;
  equipmentType: string;
  quantity: number;
  date: string;
}): Promise<Transfer> {
  const { data } = await api.post('/transfers', payload);
  return data;
}

export async function fetchAssignments(filters: Filters): Promise<Assignment[]> {
  const { data } = await api.get('/assignments', { params: toParams(filters) });
  return data;
}

export async function createAssignment(payload: {
  base: string;
  equipmentType: string;
  quantity: number;
  assignedTo: string;
  date: string;
}): Promise<Assignment> {
  const { data } = await api.post('/assignments', payload);
  return data;
}

export async function returnAssignment(id: string): Promise<Assignment> {
  const { data } = await api.patch(`/assignments/${id}/return`);
  return data;
}

export async function fetchExpenditures(filters: Filters): Promise<Expenditure[]> {
  const { data } = await api.get('/expenditures', { params: toParams(filters) });
  return data;
}

export async function createExpenditure(payload: {
  base: string;
  equipmentType: string;
  quantity: number;
  date: string;
  reason: string;
}): Promise<Expenditure> {
  const { data } = await api.post('/expenditures', payload);
  return data;
}

export async function fetchUsers(): Promise<ManagedUser[]> {
  const { data } = await api.get('/users');
  return data;
}

export async function createUser(payload: {
  name: string;
  email: string;
  password: string;
  role: Role;
  base?: string;
}): Promise<ManagedUser> {
  const { data } = await api.post('/users', payload);
  return data;
}

export interface AuditLogFilters {
  method?: string;
  role?: string;
  startDate?: string;
  endDate?: string;
}

export async function fetchAuditLogs(filters: AuditLogFilters): Promise<AuditLog[]> {
  const params: Record<string, string> = {};
  if (filters.method) params.method = filters.method;
  if (filters.role) params.role = filters.role;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  const { data } = await api.get('/audit-logs', { params });
  return data;
}
