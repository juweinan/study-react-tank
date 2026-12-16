import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TenantDto, UserInfoDto } from '@/api/types';

interface AuthState {
  token: string;
  tenantId?: number;
  tenantCode?: string;
  userInfo?: UserInfoDto;
  logout: () => void;
  configToken: (token: string) => void;
  configTenant: (tenant: TenantDto) => void;
  configUserInfo: (userInfo: UserInfoDto) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: '',
      tenantId: undefined,
      tenantCode: undefined,
      userInfo: undefined,
      logout: () => set({ token: '', tenantId: undefined, tenantCode: undefined }),
      configToken: (token) => set(() => ({ token })),
      configTenant: (tenant) => set(() => tenant),
      configUserInfo: (userInfo) => set(() => ({ userInfo })),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        tenantId: state.tenantId,
        tenantCode: state.tenantCode,
        userInfo: state.userInfo,
      }),
    },
  ),
);
