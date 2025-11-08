import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { Post, PostRequest } from '@/interfaces/post.interface';
import { useUserProfileStore } from '@/stores/profile/profile.store';
import { useAuthStore } from '@/stores/auth/auth.store';

import { getAuthToken, handleAuthError } from '@/lib/auth';
import router from '@/router'; 

const basePostUrl = import.meta.env.VITE_API_URL + '/posts';

export const usePostStore = defineStore('post', {
  state: () => ({
    posts: [] as Post[],
    loading: false,
    error: null as string | null,
  }),

  actions: {

      async fetchPosts() {
        this.loading = true;
        this.error = null;

        const token = getAuthToken();
        const authStore = useAuthStore();

        // Pastikan user sudah ada
        if (!authStore.user) {
          console.warn('User belum ter-load, fetchPosts dibatalkan.');
          this.loading = false;
          return;
        }

        const role = authStore.user.roleName?.toLowerCase() || '';
        const isAdmin = role === 'admin';
        const currentUserId = authStore.user.id;
        const currentUserName = authStore.user.name;

        try {
          // --- Ambil semua posts ---
          const response = await axios.get<CommonResponseInterface<Post[]>>(basePostUrl, {
            headers: { Authorization: `Bearer ${token}` },
          });

          const posts = response.data.data || [];
          let filteredPosts: Post[] = [];

          // --- ADMIN ---
          if (isAdmin) {
            const profileStore = useUserProfileStore();
            try {
              await profileStore.fetchProfiles(); // cmn admin yg boleh
              const userProfiles = profileStore.profiles;

              filteredPosts = posts
                .filter(p => !p.deletedAt)
                .map(post => {
                  const userProfile = userProfiles.find(pf => pf.id === post.userProfileId);
                  return {
                    ...post,
                    userName: userProfile ? userProfile.name : 'Unknown User',
                  };
                });
            } catch (err) {
              console.warn('Gagal memuat profiles (diabaikan):', err);
              filteredPosts = posts.map(p => ({
                ...p,
                userName: 'Unknown User',
              }));
            }
          }

          // --- USER BIASA ---
          if (!isAdmin) {
            filteredPosts = posts
              .filter(p => !p.deletedAt && p.userProfileId === currentUserId)
              .map(post => ({
                ...post,
                userName: currentUserName,
              }));
          }

          this.posts = filteredPosts;
          toast.success('Posts berhasil dimuat');
        } catch (error: any) {
          if (axios.isAxiosError(error) && error.response) {
            await handleAuthError(error.response.status, router);
          }
          const errMsg = error.response?.data?.message || error.message || 'Unknown error';
          this.error = errMsg;
          toast.error(`Gagal memuat posts: ${errMsg}`);
        } finally {
          this.loading = false;
        }
      },



    async getPostById(postId: string) {
      this.loading = true;
      this.error = null;
      const token = getAuthToken();

      try {
        // --- Ambil post berdasarkan ID ---
        const response = await axios.get<CommonResponseInterface<Post>>(
          `${basePostUrl}/${postId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const post = response.data.data;

        // --- Ambil hanya profile pemilik post ---
        const profileStore = useUserProfileStore();
        const userProfile = await profileStore.getProfileById(post.userProfileId);

        return {
          ...post,
          userName: userProfile ? userProfile.name : 'Unknown User',
        };

      } catch (error: any) {
        if (axios.isAxiosError(error) && error.response) {
          await handleAuthError(error.response.status, router);
        }

        const errMsg = error.response?.data?.message || error.message || 'Unknown error';
        this.error = errMsg;
        toast.error(`Gagal memuat detail post: ${errMsg}`);

        return null;
      } finally {
        this.loading = false;
      }
    },

    async createPost(postData: PostRequest) {
      this.loading = true;
      this.error = null;
      const token = getAuthToken(); // <-- Ambil token

      try {
        const response = await axios.post<CommonResponseInterface<Post>>(
          `${basePostUrl}/create`, 
          postData, 
          { 
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        this.posts.push(response.data.data);
        toast.success('Post berhasil dibuat');
        return response.data.data;
      } catch (error: any) {
        const errMsg = error.response?.data?.message || error.message || 'Unknown error';
        this.error = errMsg;
        toast.error(`Gagal membuat post: ${errMsg}`);
        return null; 
      } finally {
        this.loading = false;
      }
    },

    async updatePost(postData: PostRequest) {
      this.loading = true;
      this.error = null;
      const token = getAuthToken();

      try {
        const response = await axios.put<CommonResponseInterface<Post>>(
          `${basePostUrl}/update`, 
          postData, 
          { 
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const updated = response.data.data;

        const index = this.posts.findIndex(p => p.id === updated.id);
        if (index !== -1) {
          const profileStore = useUserProfileStore();
          const userProfile = profileStore.profiles.find(p => p.id === updated.userProfileId);
          const updatedWithName: Post = {
            ...updated,
            userName: userProfile ? userProfile.name : 'Unknown User',
          };
          this.posts[index] = updatedWithName;
        }

        toast.success('Post berhasil diperbarui');
        return updated;
      } catch (error: any) {
        if (axios.isAxiosError(error) && error.response) {
          await handleAuthError(error.response.status, router); 
        }
        const errMsg = error.response?.data?.message || error.message || 'Unknown error';
        this.error = errMsg;
        toast.error(`Error saat memperbarui post: ${errMsg}`);
        return null; 
      } finally {
        this.loading = false;
      }
    },

    async deletePost(postId: string) {
      this.loading = true;
      this.error = null;
      const token = getAuthToken(); 

      try {
        await axios.delete<CommonResponseInterface<void>>(
          `${basePostUrl}/delete/${postId}`,
          { 
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        
        this.posts = this.posts.filter(p => p.id !== postId);
        toast.success('Post berhasil dihapus');
        
      } catch (error: any) {
        if (axios.isAxiosError(error) && error.response) {
          await handleAuthError(error.response.status, router); 
        }
        const errMsg = error.response?.data?.message || error.message || 'Unknown error';
        this.error = errMsg;
        toast.error(`Gagal menghapus post: ${errMsg}`);
      } finally {
        this.loading = false;
      }
    },


    async likePost(postId: string, userId: string) { 
      this.error = null;
      this.loading = true;
      const token = getAuthToken(); 

      try {
        const response = await axios.post<CommonResponseInterface<Post>>(
        `${basePostUrl}/like`, 
        { 
          id: postId,
          userProfileId: userId 
          }, 
        { 
        headers: { Authorization: `Bearer ${token}` }
        }
        );
      const updated = response.data.data;
      
      const authStore = useAuthStore();
      const profileStore = useUserProfileStore();
      
      let userName = 'Unknown User';
      if (authStore.user?.roleName === 'Admin') {
          const userProfile = profileStore.profiles.find(p => p.id === updated.userProfileId);
          userName = userProfile ? userProfile.name : 'Unknown User';
      } else {
          userName = authStore.user?.name || 'Unknown';
      }

      const updatedPostWithUserName = {
          ...updated,
          userName: userName
      };

      
      const index = this.posts.findIndex(p => p.id === updated.id);
      if (index !== -1) {
      this.posts[index] = updatedPostWithUserName; // Simpan post yang sudah di-map
      }

      toast.success('Post berhasil di-like/unlike');
      } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
      await handleAuthError(error.response.status, router);
      }
      const errMsg = error.response?.data?.message || error.message || 'Unknown error';
      this.error = errMsg;
      toast.error(`Gagal memproses like: ${errMsg}`);
      } finally {
      this.loading = false;
      }
    },

  },
});