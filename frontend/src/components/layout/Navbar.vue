<template>
  <header class="navbar" :class="{ scrolled }">
    <div class="navbar-inner container">
      <router-link to="/" class="logo">
        <span class="logo-icon">B</span>
        <span class="logo-text">BlogSystem</span>
      </router-link>

      <nav class="nav-links" :class="{ open: mobileMenuOpen }">
        <router-link to="/" exact-active-class="active">首页</router-link>
        <router-link to="/categories" active-class="active">分类</router-link>
        <router-link to="/tags" active-class="active">标签</router-link>
        <template v-if="userStore.isLoggedIn">
          <router-link to="/editor" active-class="active">
            <el-icon><EditPen /></el-icon> 写文章
          </router-link>
          <router-link to="/my" active-class="active">我的</router-link>
          <router-link v-if="userStore.isAdmin" to="/admin" active-class="active">管理</router-link>
        </template>
      </nav>

      <div class="navbar-actions">
        <el-input
          v-model="searchKeyword"
          size="small"
          placeholder="搜索文章..."
          class="search-input"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-button class="theme-toggle" :icon="appStore.darkMode ? Sunny : Moon" circle @click="appStore.toggleDarkMode()" />

        <template v-if="userStore.isLoggedIn">
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-avatar">
              <el-avatar :size="34" :src="userStore.user?.avatar">
                {{ userStore.user?.username?.charAt(0)?.toUpperCase() }}
              </el-avatar>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon> 个人中心
                </el-dropdown-item>
                <el-dropdown-item command="my">
                  <el-icon><Document /></el-icon> 我的文章
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon> 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" size="small" @click="$router.push('/login')">登录</el-button>
          <el-button size="small" @click="$router.push('/register')">注册</el-button>
        </template>

        <div class="mobile-toggle" @click="mobileMenuOpen = !mobileMenuOpen">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { Sunny, Moon } from '@element-plus/icons-vue'
import { useAppStore } from '@/store/app'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()

const scrolled = ref(false)
const mobileMenuOpen = ref(false)
const searchKeyword = ref('')

function handleSearch() {
  const kw = searchKeyword.value.trim()
  if (kw) {
    router.push({ path: '/', query: { keyword: kw } })
    searchKeyword.value = ''
  }
}

function handleCommand(cmd) {
  if (cmd === 'logout') {
    userStore.logout()
    ElMessage.success('已退出登录')
    router.push('/')
  } else if (cmd === 'profile') {
    router.push('/profile')
  } else if (cmd === 'my') {
    router.push('/my')
  }
}

function onScroll() {
  scrolled.value = window.scrollY > 10
}

onMounted(() => window.addEventListener('scroll', onScroll))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<style lang="scss" scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: $header-height;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid transparent;
  transition: all $transition-base;

  &.scrolled {
    border-bottom-color: $border-light;
    box-shadow: $shadow-sm;
  }
}

.dark .navbar {
  background: rgba(17, 24, 39, 0.85);
  &.scrolled {
    border-bottom-color: rgba(255,255,255,0.08);
    box-shadow: 0 1px 3px rgba(0,0,0,0.4);
  }
}

.navbar-inner {
  display: flex;
  align-items: center;
  height: 100%;
  gap: $spacing-lg;
}

.logo {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  flex-shrink: 0;
  text-decoration: none;

  .logo-icon {
    width: 34px;
    height: 34px;
    background: linear-gradient(135deg, $primary, #6b73ff);
    color: #fff;
    border-radius: $radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 18px;
  }

  .logo-text {
    font-size: $font-size-lg;
    font-weight: 700;
    color: $text-primary;
    .dark & { color: #e5e7eb; }
  }
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;

  a {
    padding: 6px 14px;
    border-radius: $radius-md;
    font-size: $font-size-base;
    color: $text-regular;
    font-weight: 500;
    transition: all $transition-fast;
    display: flex;
    align-items: center;
    gap: 4px;

    &:hover, &.active {
      color: $primary;
      background: rgba($primary, 0.08);
    }
    .dark & { color: #9ca3af; }
    .dark &:hover, .dark &.active { color: $primary-light; background: rgba($primary, 0.15); }
  }
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  flex-shrink: 0;
}

.search-input {
  width: 200px;
}

.user-avatar {
  cursor: pointer;
  border-radius: 50%;
  transition: box-shadow $transition-fast;
  &:hover { box-shadow: 0 0 0 3px rgba($primary, 0.2); }
}

.theme-toggle {
  border: none;
  background: transparent;
}

.mobile-toggle {
  display: none;
  flex-direction: column;
  gap: 5px;
  cursor: pointer;
  padding: 4px;

  span {
    width: 22px;
    height: 2px;
    background: $text-primary;
    border-radius: 2px;
    transition: all $transition-fast;
    .dark & { background: #e5e7eb; }
  }
}

@media (max-width: 768px) {
  .nav-links {
    display: none;
    &.open {
      display: flex;
      flex-direction: column;
      position: absolute;
      top: $header-height;
      left: 0;
      right: 0;
      background: #fff;
      padding: $spacing-md;
      box-shadow: $shadow-lg;
      .dark & { background: #1e293b; }
    }
  }

  .mobile-toggle { display: flex; }
  .search-input { width: 140px; }
}
</style>
