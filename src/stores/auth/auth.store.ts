import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { CurrentUser } from '@/interfaces/profile.interface';
import type { LoginRequest } from '../../interfaces/auth.interface';
import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';

import {
  setLocalStorage,
  clearLocalStorage
} from '@/lib/auth';

interface LoginResponseData extends CurrentUser {
  token: string;
}

const baseAuthUrl = `${import.meta.env.VITE_API_URL}/auth`;

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as CurrentUser | null,
    token: null as string | null,
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async login(payload: LoginRequest) {
      this.loading = true;
      try {
        const response = await axios.post<
          CommonResponseInterface<LoginResponseData>
        >(`${baseAuthUrl}/login`, payload); 

        const respData = response.data.data;
        const { token, ...userFields } = respData;

        this.token = token;
        this.user = userFields as CurrentUser;
        this.error = null;


      setLocalStorage('token', this.token); 
      setLocalStorage('user', this.user);

        toast.success(response.data.message || 'Login successful');
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
        this.error = errorMessage;
        toast.error(`Error saat login: ${errorMessage}`);
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.loading = true;
      try {
        clearLocalStorage();
        this.user = null;
        this.token = null;
        this.error = null;
        toast.success('Logout successful');
      } catch (error: any) {
        this.error = error.message || 'Unknown error';
        toast.error(`Error saat logout: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },
  }
});