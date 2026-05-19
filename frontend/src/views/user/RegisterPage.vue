<template>
  <div class="auth-page">
    <div class="auth-container">
      <div class="auth-card">
        <!-- Left: Brand Panel -->
        <div class="auth-brand">
          <div class="brand-bg">
            <div class="brand-orb brand-orb--1" />
            <div class="brand-orb brand-orb--2" />
            <div class="brand-orb brand-orb--3" />
          </div>
          <div class="brand-content">
            <div class="brand-logo">
              <svg
                class="brand-logo-icon"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="48" height="48" rx="12" fill="rgba(255,255,255,0.2)" />
                <path
                  d="M24 12C17.373 12 12 17.373 12 24s5.373 12 12 12 12-5.373 12-12S30.627 12 24 12zm6 13h-5v5h-2v-5h-5v-2h5v-5h2v5h5v2z"
                  fill="#fff"
                />
              </svg>
            </div>
            <h2 class="brand-title">加入社区</h2>
            <p class="brand-desc">
              注册账号，开启您的创作之旅。撰写文章，分享想法，与志同道合的人交流。
            </p>
            <div class="brand-features">
              <div class="brand-feature">
                <span class="brand-feature-icon">
                  <el-icon><UserFilled /></el-icon>
                </span>
                <span>个性化主页</span>
              </div>
              <div class="brand-feature">
                <span class="brand-feature-icon">
                  <el-icon><EditPen /></el-icon>
                </span>
                <span>创作并发布文章</span>
              </div>
              <div class="brand-feature">
                <span class="brand-feature-icon">
                  <el-icon><Star /></el-icon>
                </span>
                <span>收藏精彩内容</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Register Form -->
        <div class="auth-form-wrapper">
          <div class="auth-form-header">
            <h3 class="auth-form-title">注册账号</h3>
            <p class="auth-form-subtitle">
              已有账号？
              <router-link to="/login" class="auth-link">去登录</router-link>
            </p>
          </div>

          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            class="auth-form"
            size="large"
            @submit.prevent="handleRegister"
          >
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="请设置用户名"
                :prefix-icon="User"
                clearable
                autocomplete="username"
                maxlength="20"
                show-word-limit
              />
            </el-form-item>

            <el-form-item prop="email">
              <el-input
                v-model="form.email"
                placeholder="请输入邮箱"
                :prefix-icon="Message"
                clearable
                autocomplete="email"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请设置密码"
                :prefix-icon="Lock"
                show-password
                autocomplete="new-password"
              />
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model="form.confirmPassword"
                type="password"
                placeholder="请确认密码"
                :prefix-icon="Lock"
                show-password
                autocomplete="new-password"
                @keyup.enter="handleRegister"
              />
            </el-form-item>

            <div class="auth-form-agreement">
              <el-checkbox v-model="agreed">
                <span>
                  我已阅读并同意
                  <a href="#" class="auth-link">服务条款</a> 和
                  <a href="#" class="auth-link">隐私政策</a>
                </span>
              </el-checkbox>
            </div>

            <el-form-item class="auth-form-submit">
              <el-button
                type="primary"
                native-type="submit"
                :loading="loading"
                :disabled="!agreed"
                class="auth-submit-btn"
                round
              >
                {{ loading ? '注册中...' : '注册账号' }}
              </el-button>
            </el-form-item>
          </el-form>

          <div class="auth-divider">
            <span class="auth-divider-text">或通过以下方式注册</span>
          </div>

          <div class="auth-social">
            <button class="auth-social-btn" title="使用 GitHub 注册">
              <svg viewBox="0 0 24 24" fill="currentColor" class="auth-social-icon">
                <path
                  d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.605-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z"
                />
              </svg>
            </button>
            <button class="auth-social-btn" title="使用 Google 注册">
              <svg viewBox="0 0 24 24" fill="currentColor" class="auth-social-icon">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            </button>
            <button class="auth-social-btn" title="使用微信注册">
              <svg viewBox="0 0 24 24" fill="currentColor" class="auth-social-icon">
                <path
                  d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.15.576.482.987.936.643l1.68-1.15a.606.606 0 0 1 .586-.058 8.24 8.24 0 0 0 2.664.455c4.8 0 8.69-3.288 8.69-7.342 0-4.054-3.89-7.342-8.69-7.342zm-2.957 5.6a.918.918 0 1 1 0 1.836.918.918 0 0 1 0-1.836zm5.91 0a.918.918 0 1 1 0 1.836.918.918 0 0 1 0-1.836z"
                  fill="#07C160"
                />
                <path
                  d="M19.2 14.35c3.37-1.67 4.8-4.37 4.8-6.96C24 4.02 19.94.79 14.79.79c-1.03 0-2.02.14-2.95.38.89.52 1.67 1.14 2.33 1.85a6.66 6.66 0 0 1 1.16 1.41c.08-.01.17-.02.25-.02 4.08 0 7.38 2.78 7.38 6.22 0 2.64-1.98 5.03-4.88 5.94l-.3.1-.13.29a.5.5 0 0 0 .18.56l1.21.84c.38.28.88.06.76-.42l-.3-1.09a.52.52 0 0 1 .18-.57C21.42 18.43 23 16.68 23 14.6c0-.57-.18-1.11-.34-1.63-.29.1-.58.17-.88.21z"
                  fill="#07C160"
                  opacity="0.5"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <p class="auth-footer-text">
        已有账号？
        <router-link to="/login" class="auth-link">去登录</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Message, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)
const agreed = ref(false)

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const validateUsername = (_rule, value, callback) => {
  if (!value) {
    callback(new Error('请设置用户名'))
  } else if (value.trim().length < 3) {
    callback(new Error('用户名至少需要3个字符'))
  } else if (value.trim().length > 20) {
    callback(new Error('用户名最多20个字符'))
  } else if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
    callback(new Error('用户名只能包含字母、数字、连字符和下划线'))
  } else {
    callback()
  }
}

const validateEmail = (_rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入邮箱地址'))
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('请输入有效的邮箱地址'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (_rule, value, callback) => {
  if (!value) {
    callback(new Error('请确认密码'))
  } else if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = {
  username: [
    { required: true, trigger: 'blur', validator: validateUsername }
  ],
  email: [
    { required: true, trigger: 'blur', validator: validateEmail }
  ],
  password: [
    { required: true, message: '请设置密码', trigger: 'blur' },
    { min: 6, message: '密码至少需要6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, trigger: 'blur', validator: validateConfirmPassword }
  ]
}

async function handleRegister() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  if (!agreed.value) {
    ElMessage.warning('请同意服务条款和隐私政策')
    return
  }

  loading.value = true

  try {
    await userStore.register({
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password
    })

    ElMessage.success('账号注册成功！欢迎加入。')
    router.push('/')
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      '注册失败，请稍后再试。'
    ElMessage.error(message)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
@use '@/assets/styles/variables.scss' as *;

.auth-page {
  min-height: calc(100vh - #{$header-height});
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl $spacing-md;
  background: linear-gradient(135deg, #f0f4ff 0%, #f5f7fa 50%, #faf5ff 100%);
}

.auth-container {
  width: 100%;
  max-width: 960px;
}

.auth-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 580px;
  border-radius: $radius-xl;
  overflow: hidden;
  box-shadow: $shadow-xl;
  background: $bg-card;
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  animation: authCardIn 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes authCardIn {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

// ===== Left Brand Panel =====
.auth-brand {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  padding: $spacing-2xl;
}

.brand-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(145deg, #67c23a 0%, #22c55e 30%, #10b981 60%, #059669 100%);
  z-index: 0;
}

.brand-orb {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);

  &--1 {
    width: 240px;
    height: 240px;
    top: -80px;
    left: -60px;
    animation: orbFloat1 8s ease-in-out infinite;
  }

  &--2 {
    width: 140px;
    height: 140px;
    bottom: -20px;
    right: -30px;
    animation: orbFloat2 10s ease-in-out infinite;
  }

  &--3 {
    width: 90px;
    height: 90px;
    top: 40%;
    right: 25%;
    animation: orbFloat3 6s ease-in-out infinite;
  }
}

@keyframes orbFloat1 {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  33% { transform: translate(-10px, 14px) rotate(120deg); }
  66% { transform: translate(8px, -10px) rotate(240deg); }
}

@keyframes orbFloat2 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-14px, -10px) scale(1.12); }
}

@keyframes orbFloat3 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(12px, -8px); }
}

.brand-content {
  position: relative;
  z-index: 1;
  color: #fff;
}

.brand-logo {
  margin-bottom: $spacing-lg;

  &-icon {
    width: 48px;
    height: 48px;
  }
}

.brand-title {
  font-size: 26px;
  font-weight: 700;
  margin-bottom: $spacing-sm;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.brand-desc {
  font-size: $font-size-base;
  opacity: 0.85;
  line-height: 1.7;
  margin-bottom: $spacing-xl;
  max-width: 300px;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.brand-feature {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  font-size: $font-size-sm;
  opacity: 0.9;
}

.brand-feature-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.15);
  flex-shrink: 0;
}

// ===== Right Form Panel =====
.auth-form-wrapper {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: $spacing-xl $spacing-2xl;
  background: #fff;
}

.auth-form-header {
  margin-bottom: $spacing-lg;
}

.auth-form-title {
  font-size: $font-size-2xl;
  font-weight: 700;
  color: $text-primary;
  margin-bottom: $spacing-xs;
}

.auth-form-subtitle {
  font-size: $font-size-sm;
  color: $text-secondary;
}

.auth-link {
  color: $primary;
  font-weight: 500;
  transition: color $transition-fast;

  &:hover {
    color: $primary-light;
  }
}

.auth-form {
  :deep(.el-input__wrapper) {
    border-radius: 10px;
    box-shadow: 0 0 0 1px $border-color inset;
    transition: all $transition-base;

    &:hover {
      box-shadow: 0 0 0 1px darken($border-color, 10%) inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px $primary inset, 0 0 0 3px rgba($primary, 0.12);
    }
  }

  :deep(.el-form-item) {
    margin-bottom: $spacing-md;
  }

  :deep(.el-form-item__error) {
    font-size: $font-size-xs;
    padding-top: 2px;
  }
}

.auth-form-agreement {
  margin-bottom: $spacing-lg;
  font-size: $font-size-xs;
  color: $text-secondary;

  :deep(.el-checkbox__label) {
    font-size: $font-size-xs;
    color: $text-secondary;
  }
}

.auth-form-submit {
  margin-bottom: 0;
}

.auth-submit-btn {
  width: 100%;
  height: 45px;
  font-size: $font-size-md;
  font-weight: 600;
  letter-spacing: 0.02em;
  border-radius: 12px;
  background: linear-gradient(135deg, $primary 0%, #6366f1 100%);
  border: none;
  transition: all $transition-base;

  &:hover:not(.is-loading):not(.is-disabled) {
    background: linear-gradient(135deg, $primary-light 0%, #818cf8 100%);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba($primary, 0.4);
  }

  &:active:not(.is-loading):not(.is-disabled) {
    transform: translateY(0);
  }
}

// ===== Divider =====
.auth-divider {
  display: flex;
  align-items: center;
  margin: $spacing-md 0;
  gap: $spacing-md;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: $border-light;
  }

  &-text {
    font-size: $font-size-xs;
    color: $text-placeholder;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }
}

// ===== Social Buttons =====
.auth-social {
  display: flex;
  justify-content: center;
  gap: $spacing-md;
}

.auth-social-btn {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  border: 1px solid $border-color;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all $transition-base;

  &:hover {
    border-color: $primary;
    background: #f0f4ff;
    transform: translateY(-2px);
    box-shadow: $shadow-sm;
  }
}

.auth-social-icon {
  width: 20px;
  height: 20px;
}

// ===== Footer =====
.auth-footer-text {
  text-align: center;
  margin-top: $spacing-lg;
  font-size: $font-size-sm;
  color: $text-secondary;

  a {
    color: $primary;
  }
}

// ===== Dark Mode =====
.dark .auth-page {
  background: linear-gradient(135deg, #0f172a 0%, #111827 50%, #0f111a 100%);
}

.dark .auth-card {
  background: $bg-card-dark;
  border-color: rgba(255, 255, 255, 0.06);
}

.dark .auth-form-wrapper {
  background: #1e293b;
}

.dark .auth-form-title {
  color: #e5e7eb;
}

.dark .auth-form-subtitle {
  color: #9ca3af;
}

.dark .auth-form {
  :deep(.el-input__wrapper) {
    background: #0f172a;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1) inset;

    &:hover {
      box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2) inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px $primary inset, 0 0 0 3px rgba($primary, 0.2);
    }
  }

  :deep(.el-input__inner) {
    color: #e5e7eb;
  }

  :deep(.el-input__inner::placeholder) {
    color: #6b7280;
  }
}

.dark .auth-form-agreement {
  :deep(.el-checkbox__label) {
    color: #9ca3af;
  }
}

.dark .auth-social-btn {
  background: #0f172a;
  border-color: rgba(255, 255, 255, 0.1);

  &:hover {
    background: #1e293b;
    border-color: $primary;
  }
}

.dark .auth-divider::before,
.dark .auth-divider::after {
  background: rgba(255, 255, 255, 0.1);
}

.dark .auth-divider-text {
  color: #6b7280;
}

.dark .auth-footer-text {
  color: #9ca3af;

  a {
    color: $primary;
  }
}

// ===== Responsive =====
@media (max-width: 768px) {
  .auth-page {
    padding: $spacing-md;
    align-items: flex-start;
    padding-top: $spacing-xl;
  }

  .auth-card {
    grid-template-columns: 1fr;
    min-height: auto;
    border-radius: $radius-lg;
  }

  .auth-brand {
    display: none;
  }

  .auth-form-wrapper {
    padding: $spacing-xl $spacing-lg;
  }

  .auth-form-title {
    font-size: $font-size-xl;
  }
}

@media (max-width: 480px) {
  .auth-form-wrapper {
    padding: $spacing-lg $spacing-md;
  }
}
</style>
