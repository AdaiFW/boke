<template>
  <div class="not-found">
    <div class="not-found__bg">
      <div class="not-found__shape not-found__shape--1" />
      <div class="not-found__shape not-found__shape--2" />
      <div class="not-found__shape not-found__shape--3" />
      <div class="not-found__shape not-found__shape--4" />
      <div class="not-found__shape not-found__shape--5" />
    </div>

    <div class="not-found__content">
      <div class="not-found__error-code">
        <span class="not-found__digit not-found__digit--four">4</span>
        <span class="not-found__digit not-found__digit--zero">0</span>
        <span class="not-found__digit not-found__digit--four">4</span>
      </div>

      <h1 class="not-found__title">页面未找到</h1>

      <p class="not-found__description">
        您访问的页面不存在或已被移除。
      </p>
      <p class="not-found__hint">
        请检查 URL 是否正确，或返回首页。
      </p>

      <div class="not-found__actions">
        <router-link to="/" class="not-found__home-link">
          <el-button type="primary" size="large" round>
            <el-icon :size="18"><HomeFilled /></el-icon>
            <span>返回首页</span>
          </el-button>
        </router-link>

        <el-button size="large" round @click="$router.go(-1)">
          <el-icon :size="18"><ArrowLeft /></el-icon>
          <span>返回上页</span>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { HomeFilled, ArrowLeft } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(() => {
  document.title = '404 - 页面未找到'
})
</script>

<style lang="scss" scoped>
$primary: #409EFF;
$primary-light: #66b1ff;
$primary-dark: #3a8ee6;
$success: #67C23A;
$warning: #E6A23C;
$danger: #F56C6C;
$bg-color: #F5F7FA;
$text-primary: #303133;
$text-regular: #606266;
$text-secondary: #909399;
$border-color: #dcdfe6;
$border-light: #e4e7ed;
$radius-sm: 6px;
$radius-md: 10px;
$radius-lg: 16px;
$shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
$shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);
$shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
$transition-fast: 0.15s ease;
$transition-base: 0.3s ease;
$header-height: 64px;
$max-width: 1200px;

.not-found {
  position: relative;
  min-height: calc(100vh - #{$header-height});
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: $bg-color;

  .dark & {
    background: #1a1a2e;
  }

  &__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  &__shape {
    position: absolute;
    border-radius: 50%;
    opacity: 0.08;

    .dark & {
      opacity: 0.06;
    }

    &--1 {
      width: 600px;
      height: 600px;
      background: $primary;
      top: -200px;
      right: -150px;
      animation: floatShape1 12s ease-in-out infinite;
    }

    &--2 {
      width: 400px;
      height: 400px;
      background: $success;
      bottom: -120px;
      left: -100px;
      animation: floatShape2 10s ease-in-out infinite;
    }

    &--3 {
      width: 300px;
      height: 300px;
      background: $warning;
      top: 50%;
      left: 10%;
      animation: floatShape3 14s ease-in-out infinite;
    }

    &--4 {
      width: 200px;
      height: 200px;
      background: $danger;
      top: 15%;
      right: 25%;
      animation: floatShape4 8s ease-in-out infinite;
    }

    &--5 {
      width: 250px;
      height: 250px;
      background: $primary-light;
      bottom: 25%;
      right: 8%;
      animation: floatShape5 11s ease-in-out infinite;
    }
  }

  &__content {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 40px 24px;
    max-width: 560px;
  }

  &__error-code {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  &__digit {
    display: inline-block;
    font-size: 160px;
    font-weight: 900;
    line-height: 1;
    background: linear-gradient(135deg, $primary 0%, #a855f7 50%, $danger 100%);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: digitPulse 2s ease-in-out infinite;
    text-shadow: none;

    &--zero {
      animation-delay: 0.2s;
    }

    &--four:last-child {
      animation-delay: 0.4s;
    }

    .dark & {
      background: linear-gradient(135deg, $primary-light 0%, #c084fc 50%, lighten(#F56C6C, 10%) 100%);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    @media (max-width: 480px) {
      font-size: 100px;
    }
  }

  &__title {
    font-size: 32px;
    font-weight: 700;
    color: $text-primary;
    margin: 0 0 12px;

    .dark & {
      color: #e5e7eb;
    }

    @media (max-width: 480px) {
      font-size: 24px;
    }
  }

  &__description {
    font-size: 16px;
    color: $text-regular;
    margin: 0 0 6px;
    line-height: 1.6;

    .dark & {
      color: #d1d5db;
    }
  }

  &__hint {
    font-size: 14px;
    color: $text-secondary;
    margin: 0 0 36px;

    .dark & {
      color: #9ca3af;
    }
  }

  &__actions {
    display: flex;
    justify-content: center;
    gap: 16px;
    flex-wrap: wrap;

    @media (max-width: 480px) {
      flex-direction: column;
      align-items: center;
    }
  }

  &__home-link {
    text-decoration: none;
  }
}

@keyframes floatShape1 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(-30px, 30px) scale(1.05);
  }
  50% {
    transform: translate(20px, -20px) scale(0.95);
  }
  75% {
    transform: translate(-15px, -40px) scale(1.02);
  }
}

@keyframes floatShape2 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(40px, -20px) scale(1.08);
  }
  66% {
    transform: translate(-20px, 30px) scale(0.94);
  }
}

@keyframes floatShape3 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(-50px, -15px) scale(1.04);
  }
  50% {
    transform: translate(15px, 35px) scale(0.96);
  }
  75% {
    transform: translate(30px, -30px) scale(1.03);
  }
}

@keyframes floatShape4 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(-25px, 40px) scale(1.1);
  }
}

@keyframes floatShape5 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  30% {
    transform: translate(35px, -35px) scale(1.06);
  }
  60% {
    transform: translate(-40px, 10px) scale(0.93);
  }
}

@keyframes digitPulse {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}
</style>
