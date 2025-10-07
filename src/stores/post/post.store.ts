import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { Post, PostRequest } from '@/interfaces/post.interface'
import { useUserProfileStore } from '@/stores/profile/profile.store' 

const basePostUrl = import.meta.env.VITE_API_URL + '/posts'


export const usePostStore = defineStore('post', {
  state: () => ({
    posts: [] as Post[],
    loading: false,
    error: null as string | null,
  }),

  actions: {

  async fetchPosts() {
    this.loading = true
    this.error = null
    try {
      const response = await axios.get<CommonResponseInterface<Post[]>>(basePostUrl)
      const posts = response.data.data
      
      const profileStore = useUserProfileStore()
      await profileStore.fetchProfiles()
      
      // Filter yang deletedAt null
      this.posts = posts
        .filter(post => !post.deletedAt) // Filter soft delete
        .map(post => {
          const userProfile = profileStore.profiles.find(p => p.id === post.userProfileId)
          return {
            ...post,
            userName: userProfile ? userProfile.name : 'Unknown User',
          }
        })
      
      toast.success('Posts berhasil dimuat')
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Unknown error'
      toast.error(`Gagal memuat posts: ${this.error}`)
    } finally {
      this.loading = false
    }
  },



  async getPostById(postId: string) {
    this.loading = true
    this.error = null

    try {
      const response = await axios.get<CommonResponseInterface<Post>>(`${basePostUrl}/${postId}`)
      const post = response.data.data

      // gabungkan nama user
      const profileStore = useUserProfileStore()
      if (!profileStore.profiles.length) {
        await profileStore.fetchProfiles()
      }
      const userProfile = profileStore.profiles.find(p => p.id === post.userProfileId)
      const postWithUser = {
        ...post,
        userName: userProfile ? userProfile.name : 'Unknown User',
      }

      return postWithUser
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Unknown error'
      toast.error(`Gagal memuat detail post: ${this.error}`)
      return null
    } finally {
      this.loading = false
    }
  },




  async createPost(postData: PostRequest) {
    this.loading = true
    this.error = null

    try {
      const response = await axios.post<CommonResponseInterface<Post>>(`${basePostUrl}/create`, postData)
      if (response.status === 201) {
        this.posts.push(response.data.data)
        toast.success('Post berhasil dibuat')
        return response.data.data
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Unknown error'
      toast.error(`Gagal membuat post: ${this.error}`)
    } finally {
      this.loading = false
    }
  },




  async updatePost(postData: PostRequest) {
    this.loading = true;
    this.error = null;

    try {
      const response = await axios.put<CommonResponseInterface<Post>>(`${basePostUrl}/update`, postData);

      if (response.status === 200) {
        const updated = response.data.data;

        // Perbarui post di state kalau sudah ada di daftar
        const index = this.posts.findIndex(p => p.id === updated.id);
        if (index !== -1) {
          const profileStore = useUserProfileStore();
          const userProfile = profileStore.profiles.find(p => p.id === updated.userProfileId);

          // buat versi post baru dengan userName 
          const updatedWithName: Post = {
            ...updated,
            userName: userProfile ? userProfile.name : 'Unknown User',
          };

          this.posts[index] = updatedWithName;
        }

        toast.success('Post berhasil diperbarui');
        return updated;
      } 
      else if (response.status === 400) {
        toast.warning('Gagal memperbarui post: Data tidak valid atau ada kesalahan pada permintaan.');
      } 
      else if (response.status === 404) {
        toast.warning('Post tidak ditemukan: Data post yang akan diperbarui tidak ditemukan.');
      }

    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Error saat memperbarui post: ${this.error}`);
    } finally {
      this.loading = false;
    }
  },



  async deletePost(postId: string) {
    this.loading = true
    this.error = null
    try {
      const response = await axios.delete<CommonResponseInterface<void>>(`${basePostUrl}/delete`, {
        data: { id: postId },
      })
      
      if (response.status === 200) {
        this.posts = this.posts.filter(p => p.id !== postId)
        toast.success('Post berhasil dihapus')
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Unknown error'
      toast.error(`Gagal menghapus post: ${this.error}`)
    } finally {
      this.loading = false
    }
  },




  async likePost(postId: string, userProfileId: string) {
    this.error = null
    this.loading = true

    try {
      const response = await axios.post<CommonResponseInterface<Post>>(`${basePostUrl}/like`, {
        id: postId,
        userProfileId: userProfileId, 
      })

      const updated = response.data.data
      const index = this.posts.findIndex(p => p.id === updated.id)
      if (index !== -1) {
        this.posts[index] = updated
      }

      toast.success('Post berhasil di-like/unlike')
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Unknown error'
      toast.error(`Gagal memproses like: ${this.error}`)
    } finally {
      this.loading = false
    }
  },

  },
})
