import { useCallback } from 'react';
import { api } from '../constants/api';
import { mapCustomer } from '../constants/mockData';
import { useAuth } from './AuthContext';
import { useLoad } from './useLoad';

/** All customers for an admin; only the assigned ones for an employee. */
export function useCustomers() {
  const { user } = useAuth();
  const id = user?.id;
  const isAdmin = user?.role === 0;

  const fetcher = useCallback(async () => {
    if (id === undefined) return []; // signing out
    const rows = await (isAdmin ? api.listCustomers() : api.customersForEmployee(id));
    return rows.map(mapCustomer);
  }, [id, isAdmin]);

  return { ...useLoad(fetcher), isAdmin };
}
