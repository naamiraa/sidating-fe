import { handleAuthError, getAuthToken } from '@/lib/auth';
import type { UserProfile, UserProfileRequest } from '@/interfaces/profile.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import router from '@/router'

const baseUserProfileUrl = import.meta.env.VITE_API_URL + '/profile';

export const useUserProfileStore = defineStore('userProfile', {
    state: () => ({
        profiles: [] as UserProfile[],
        loading: false,
        error: null as null | string,
    }),
    actions: {

        // async fetchProfiles() {
        //     const token = getAuthToken();
        //     this.loading = true;
        //     this.error = null;

        //     try {
        //         const response = await axios.get<CommonResponseInterface<UserProfile[]>>(baseUserProfileUrl, {
        //         headers: { Authorization: `Bearer ${token}` },
        //         });

        //         this.profiles = response.data.data;
        //         this.profiles.length
        //         ? toast.success('Profiles berhasil dimuat')
        //         : toast.warning('Data profil kosong');

        //         return this.profiles;
        //     } catch (error: any) {
        //         if (axios.isAxiosError(error) && error.response) {
        //         await handleAuthError(error.response.status, router);
        //         }
        //         const errMsg = error.response?.data?.message || error.message || 'Unknown error';
        //         this.error = errMsg;
        //         toast.error(`Gagal memuat profiles: ${errMsg}`);
        //         return [];
        //     } finally {
        //         this.loading = false;
        //     }
        // },
        async fetchProfiles() {
        // 1. TAMBAHKAN GUARD INI
        // Jika data profile SUDAH ADA, jangan panggil API lagi.
        // Langsung kembalikan data yang ada. Ini menghentikan LAG.
        if (this.profiles.length > 0) {
            return this.profiles;
        }

        // 2. TAMBAHKAN GUARD KEDUA (OPSIONAL TAPI BAGUS)
        // Jika sedang loading (karena komponen lain sudah manggil),
        // jangan panggil lagi.
        if (this.loading) {
            return;
        }

        const token = getAuthToken();
        this.loading = true; // <-- Baru set loading SETELAH guard
        this.error = null;

        try {
            const response = await axios.get<CommonResponseInterface<UserProfile[]>>(baseUserProfileUrl, {
            headers: { Authorization: `Bearer ${token}` },
            });

            this.profiles = response.data.data;

            // 3. HAPUS TOAST SUKSES YANG BERISIK
            // Kita komentari/hapus baris ini:
            // this.profiles.length
            // ? toast.success('Profiles berhasil dimuat')
            // : toast.warning('Data profil kosong');

            // GANTI DENGAN INI (Kita tetap ingin tahu kalau datanya kosong)
            if (this.profiles.length === 0) {
                toast.warning('Data profil kosong');
            }

            return this.profiles;
        } catch (error: any) {
            if (axios.isAxiosError(error) && error.response) {
            await handleAuthError(error.response.status, router);
            }
            const errMsg = error.response?.data?.message || error.message || 'Unknown error';
            this.error = errMsg;
            // Biarkan toast error, ini penting
            toast.error(`Gagal memuat profiles: ${errMsg}`); 
            return [];
        } finally {
            this.loading = false;
        }
    },

        async getProfileById(profileId: string) {
            this.loading = true;
            this.error = null;
            const token = getAuthToken();
            try {
                const response = await axios.get<CommonResponseInterface<UserProfile>>(
                `${baseUserProfileUrl}/${profileId}`,
                {
                    headers: {
                    Authorization: `Bearer ${token}`,
                    },
                }
                );
                return response.data.data;
            } 
    
            catch (error: any) { 
                    if (axios.isAxiosError(error) && error.response){
                        await handleAuthError(error.response.status, router);
                    }
                    const errMsg = error.response?.data?.message || error.message || 'Unknown error';
                    this.error = errMsg;
                    toast.error(`Error saat memuat profil: ${errMsg}`);
                    return null;
                } finally {
                    this.loading = false;
            }
        },

        async createProfile(profileData: UserProfileRequest) {
            this.loading = true;
            this.error = null;

            try {
                const response = await axios.post<CommonResponseInterface<UserProfile>>(`${baseUserProfileUrl}/create`, profileData);
                
                this.profiles.push(response.data.data);
                toast.success('Profil berhasil dibuat');
                return response.data.data;

            } catch (error: any) {
                const backendMessage = error.response?.data?.message;
                const errMsg = backendMessage ? backendMessage : (error.message || 'Unknown error');
                this.error = errMsg;
                toast.error(`Error saat membuat profil: ${errMsg}`);
                return null; 
            } finally {
                this.loading = false;
            }
        },


        async updateUserProfile(profileId: string, data: any) {
            const token = getAuthToken();
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            try {
                const response = await axios.put(
                `${baseUserProfileUrl}/update`,
                { id: profileId, ...data },
                { headers: { Authorization: `Bearer ${token}` } }
                );

                toast.success('Profil berhasil diperbarui');

                if (user.roleName === 'Admin') {
                    await this.fetchProfiles();
                } else {
                    await this.getProfileById(profileId);
                }

                return response.data.data;
            } catch (error: any) {
                console.error('Forbidden source:', error.response?.config?.url)
                const errMsg = error.response?.data?.message || error.message;
                this.error = errMsg;
                toast.error(`Error saat memperbarui profil: ${errMsg}`);
                console.error('Update error detail:', error.response?.data);
                return null;
            }
        },


        async deleteProfile(profileId: string) {
            this.loading = true;
            this.error = null;
            const token = getAuthToken();
            try {
                await axios.delete<CommonResponseInterface<void>>(
                    `${baseUserProfileUrl}/delete/${profileId}`,
                    {
                        headers: { 
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                
                this.profiles = this.profiles.filter(p => p.id !== profileId);
                toast.success('Profil berhasil dihapus.');

            } catch (error: any) { 
                if (axios.isAxiosError(error) && error.response){
                    await handleAuthError(error.response.status, router);
                }
                const errMsg = error.response?.data?.message || error.message || 'Unknown error';
                this.error = errMsg;
                toast.error(`Error saat menghapus profil: ${errMsg}`);
            } finally {
                this.loading = false;
            }
        }

    }
})