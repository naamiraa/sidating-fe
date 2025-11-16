import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { Post, PostRequest } from '@/interfaces/post.interface';
import { useUserProfileStore } from '@/stores/profile/profile.store';
import { useAuthStore } from '@/stores/auth/auth.store';

import { getAuthToken, handleAuthError } from '@/lib/auth';
import router from '@/router'; 
import type { UserProfile } from '@/interfaces/profile.interface';

import { useRouter } from 'vue-router';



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
      
      const isAdmin = authStore.user?.roleName?.toLowerCase() === 'admin';

      try {
        // Ambil semua posts 
        const response = await axios.get<CommonResponseInterface<Post[]>>(basePostUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const posts = (response.data.data || []).filter(p => !p.deletedAt);

        // fetch profiles untuk dropdown filter
        if (isAdmin) {
          const profileStore = useUserProfileStore();
          try {
            await profileStore.fetchProfiles(); 
          } catch (err) {
          }
        }

        const finalPosts = posts.map(post => {
          const rawPost = post as any; 
          return {
            ...post,
            userName: rawPost.userProfileName || 'Unknown User', 
          };
        });

        this.posts = finalPosts;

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
        const response = await axios.get<CommonResponseInterface<Post>>(
          `${basePostUrl}/${postId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const post = response.data.data;
        const rawPost = post as any; 

       
        return {
          ...post,
          userName: rawPost.userProfileName || 'Unknown User',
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
      const token = getAuthToken(); 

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
        const rawUpdatedPost = updated as any; 

        const index = this.posts.findIndex(p => p.id === updated.id);
        if (index !== -1) {
          const updatedWithName: Post = {
          ...updated,
          userName: rawUpdatedPost.userProfileName || 'Unknown User',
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

      const rawUpdatedPost = updated as any;
      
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
          // userName: userName
          userName: rawUpdatedPost.userProfileName || 'Unknown User'
      };

      
      const index = this.posts.findIndex(p => p.id === updated.id);
      if (index !== -1) {
        this.posts[index] = updatedPostWithUserName;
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