import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/home/HomePage.vue'),
    meta: { title: 'Home' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/user/LoginPage.vue'),
    meta: { title: 'Login', guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/user/RegisterPage.vue'),
    meta: { title: 'Register', guest: true }
  },
  {
    path: '/article/:id',
    name: 'ArticleDetail',
    component: () => import('@/views/article/ArticleDetailPage.vue'),
    meta: { title: 'Article Detail' }
  },
  {
    path: '/editor',
    name: 'ArticleCreate',
    component: () => import('@/views/article/ArticleEditorPage.vue'),
    meta: { title: 'Write Article', requiresAuth: true }
  },
  {
    path: '/editor/:id',
    name: 'ArticleEdit',
    component: () => import('@/views/article/ArticleEditorPage.vue'),
    meta: { title: 'Edit Article', requiresAuth: true }
  },
  {
    path: '/categories',
    name: 'Categories',
    component: () => import('@/views/home/CategoriesPage.vue'),
    meta: { title: 'Categories' }
  },
  {
    path: '/tags',
    name: 'Tags',
    component: () => import('@/views/home/TagsPage.vue'),
    meta: { title: 'Tags' }
  },
  {
    path: '/my',
    name: 'My',
    component: () => import('@/views/user/MyPage.vue'),
    meta: { title: 'My', requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/user/ProfilePage.vue'),
    meta: { title: 'Profile', requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/admin/AdminPage.vue'),
    meta: { title: 'Admin', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/NotFoundPage.vue'),
    meta: { title: '404' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, behavior: 'smooth' }
  }
})

router.beforeEach((to, from, next) => {
  document.title = `${to.meta.title} | Blog System`

  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }

  if (to.meta.requiresAdmin && userStore.user?.role !== 'admin') {
    return next({ name: 'Home' })
  }

  if (to.meta.guest && userStore.isLoggedIn) {
    return next({ name: 'Home' })
  }

  next()
})

export default router
