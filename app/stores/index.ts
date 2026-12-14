import { create } from 'zustand'
import type { TenantDto } from '../api/types'

interface AuthState {
  token: string;
  tenantId?: number;
  tenantCode?: string;
  configToken: (token: string) => void;
  configTenant: (tenant: TenantDto) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: "",
  tenantId: undefined,
  tenantCode: undefined,
  configToken: (token) => set(() => ({ token })),
  configTenant: (tenant) => set(() => tenant)
}))

