import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

import ProfileView from '@/views/profile/ProfileView.vue'
import DetailProfileView from '@/views/profile/DetailProfileView.vue'
import CreateProfileView from '@/views/profile/CreateProfileView.vue'
import EditProfileView from '@/views/profile/EditProfileView.vue'

import CreatePostView from "@/views/post/CreatePostView.vue"
import PostView from '@/views/post/PostView.vue'
import DetailPostView from '@/views/post/DetailPostView.vue'
import EditPostView from '@/views/post/EditPostView.vue'

import { toast } from 'vue-sonner'
import { isAuthenticated, isAdmin, canAccessProfile } from '@/lib/rbac'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },

    {
      path: '/profiles',
      name: 'profile',
      component: ProfileView,
    },
    {
      path: '/profiles/add',
      name: 'create-profile',
      component: CreateProfileView,
    },
    {
      path: '/profiles/:id',
      name: 'detail-profile',
      component: DetailProfileView,
    },
    {
      path: '/profiles/:id/edit',
      name: 'edit-profile',
      component: EditProfileView,
    },
    {
      path:'/posts',
      name: 'posts',
      component: PostView,
    },
    {
      path: '/posts/add',
      name: 'create-post',
      component: CreatePostView,
    },
    {
      path:'/posts/:id',
      name: 'detail-post',
      component: DetailPostView,
    },
    {
      path:'/posts/:id/edit',
      name: 'edit-posts',
      component: EditPostView,
    },

    
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue') 
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue')
    }
  ],
})

router.beforeEach((to, from, next) => {
  // Daftar halaman yang bisa diakses publik (tanpa login)
  const publicPaths = new Set(['/', '/login', '/register']);
  const protectedPaths = ['/profiles', '/profiles/add', '/posts'];
  const auth = isAuthenticated();

  if (!auth && protectedPaths.some(p => to.path.startsWith(p)) && !publicPaths.has(to.path)){
    toast.error('Token expired, please login again');
    return next('/login')
  }

  if (publicPaths.has(to.path)) {
    return next();
  }
 
  
  if (to.path === '/profiles' && !isAdmin()) {
    toast.error('Forbidden: You are not an Admin.');
    return next('/'); 
  }

  if (to.path === '/profiles/add' && !isAdmin()) {
    toast.error('Forbidden: You are not an Admin.');
    return next('/');
  }

  if (to.path.startsWith('/profiles/') && to.params.id && !canAccessProfile(String(to.params.id))) {
    toast.error('Forbidden: You cannot view this profile.');
    return next('/');
  }

  next();
});

export default router;