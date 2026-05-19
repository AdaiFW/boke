<template>
  <div class="app" :class="{ dark: appStore.darkMode }">
    <Navbar />
    <main class="page-wrapper">
      <router-view v-slot="{ Component, route }">
        <transition name="fade" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </main>
    <Footer />
    <BackToTop />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAppStore } from '@/store/app'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import BackToTop from '@/components/common/BackToTop.vue'

const appStore = useAppStore()

onMounted(() => {
  appStore.initDarkMode()
})
</script>

<style lang="scss">
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.page-wrapper {
  flex: 1;
}
</style>
