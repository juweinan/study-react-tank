import { useState, useEffect } from 'react';
import { getTenantList } from '../../api';
import type { TenantDto } from '../../api/types';

export function useLoaderData() {
  const [tenants, setTenants] = useState<TenantDto[]>([]);
  useEffect(() => {
    getTenantList().then((res) => {
      setTenants(res.data);
    });
  }, []);

  return { tenants };
}
