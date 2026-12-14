import { useState, useEffect } from 'react';
import { getTenantList } from '../../api';

export function useLoaderData() {
  const [tenants, setTenants] = useState([]);
  useEffect(() => {
    getTenantList().then((res) => {
      setTenants(res.data);
    });
  }, []);

  return { tenants };
}
