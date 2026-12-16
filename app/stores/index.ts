import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TenantDto } from '@/api/types';

interface AuthState {
  token: string;
  tenantId?: number;
  tenantCode?: string;
  configToken: (token: string) => void;
  configTenant: (tenant: TenantDto) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: '',
      tenantId: undefined,
      tenantCode: undefined,
      configToken: (token) => set(() => ({ token })),
      configTenant: (tenant) => set(() => tenant),
      logout: () => set({ token: '', tenantId: undefined, tenantCode: undefined }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        tenantId: state.tenantId,
        tenantCode: state.tenantCode,
      }),
    },
  ),
);
