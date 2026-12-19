/**
 * Shared UI types + adapters between the API and the screens.
 *
 * Screens and components import `Customer` / `Activity` / `CustomerDetail`
 * from here; `mapCustomer` / `mapActivity` turn the raw API rows
 * (see constants/api.ts) into those shapes so the views barely change.
 */

import type { ApiActivity, ApiCustomer, ApiCustomerDetail } from './api';

export type AssignmentStatus = 'Pending' | 'In Progress' | 'Completed';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  area: string;               // display address
  scope: string;              // work type ("Wardrobes"); "General" when unset
  status: AssignmentStatus;
  assignedTo?: string;        // employee name
  visited?: boolean;
  completedAt?: string;       // for the completed variant
}

export interface Activity {
  id: string;
  kind: 'assigned' | 'status' | 'requirement' | 'visit';
  text: string;
  time: string;
}

export interface Requirement {
  room: string;
  items: string;
  budget?: string;
}

export interface CustomerDetail extends Customer {
  address: string;
  note?: string;
  timeline: Activity[];
}

/** "19 Dec 2026, 11:00 AM" — short, human date for list/detail rows. */
export function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function mapCustomer(c: ApiCustomer): Customer {
  return {
    id: String(c.id),
    name: c.name,
    phone: c.phone || '',
    area: c.address || '',
    scope: c.scope || 'General',
    status: c.status,
    assignedTo: c.assignedTo || undefined,
    visited: c.visited === 1,
    completedAt: c.status === 'Completed' ? formatDate(c.updated_at) : undefined,
  };
}

export function mapActivity(a: ApiActivity): Activity {
  return { id: String(a.id), kind: a.kind, text: a.text, time: formatDate(a.created_at) };
}

export function mapCustomerDetail(c: ApiCustomerDetail): CustomerDetail {
  return {
    ...mapCustomer(c),
    address: c.address,
    note: c.note || undefined,
    timeline: (c.timeline || []).map(mapActivity),
  };
}
