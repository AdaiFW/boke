<template>
  <div class="profile-page">
    <div class="profile-page__container">
      <div class="profile-page__left">
        <div class="profile-card">
          <div class="profile-card__avatar-section">
            <div class="profile-card__avatar-wrapper" @click="triggerUpload">
              <el-avatar
                :size="120"
                :src="avatarPreview || userStore.user?.avatar || ''"
                class="profile-card__avatar"
              >
                <span class="profile-card__avatar-fallback">
                  {{ userNameInitial }}
                </span>
              </el-avatar>
              <div class="profile-card__avatar-overlay">
                <el-icon :size="24"><CameraFilled /></el-icon>
                <span>更换</span>
              </div>
            </div>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*"
              class="profile-card__file-input"
              @change="handleFileChange"
            />
          </div>

          <h1 class="profile-card__username">
            {{ userStore.user?.username || '用户' }}
          </h1>

          <p class="profile-card__email">
            {{ userStore.user?.email || 'unknown@email.com' }}
          </p>

          <div class="profile-card__role-badge">
            <el-tag
              :type="userStore.isAdmin ? 'danger' : 'info'"
              size="default"
              effect="dark"
            >
              {{ userStore.isAdmin ? '管理员' : '用户' }}
            </el-tag>
          </div>

          <div class="profile-card__member-since">
            <el-icon :size="14"><Calendar /></el-icon>
            <span>注册时间 {{ memberSinceFormatted }}</span>
          </div>
        </div>
      </div>

      <div class="profile-page__right">
        <el-card class="edit-card" shadow="hover">
          <template #header>
            <div class="edit-card__header">
              <h2 class="edit-card__title">编辑资料</h2>
            </div>
          </template>

          <el-form
            ref="formRef"
            :model="formData"
            :rules="formRules"
            label-position="top"
            class="edit-card__form"
            @submit.prevent="handleSave"
          >
            <el-form-item label="用户名" prop="username">
              <el-input
                v-model="formData.username"
                placeholder="请输入用户名"
                maxlength="30"
                show-word-limit
                clearable
              />
            </el-form-item>

            <el-form-item label="个人简介" prop="bio">
              <el-input
                v-model="formData.bio"
                type="textarea"
                placeholder="介绍一下您自己..."
                :rows="5"
                maxlength="300"
                show-word-limit
                resize="none"
              />
            </el-form-item>

            <el-form-item label="头像链接" prop="avatar">
              <el-input
                v-model="formData.avatar"
                placeholder="输入头像链接或上传图片"
                clearable
              >
                <template #append>
                  <el-button @click="triggerUpload">
                    <el-icon :size="16"><Upload /></el-icon>
                    <span>上传</span>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>

            <div v-if="uploadLoading" class="edit-card__upload-status">
              <el-icon class="is-loading" :size="16"><Loading /></el-icon>
              <span>正在上传图片...</span>
            </div>

            <div class="edit-card__actions">
              <el-button
                type="primary"
                :loading="saving"
                size="large"
                @click="handleSave"
              >
                保存修改
              </el-button>
              <el-button
                size="large"
                @click="handleReset"
                :disabled="saving"
              >
                重置
              </el-button>
            </div>
          </el-form>
        </el-card>

        <el-card class="danger-card" shadow="hover">
          <template #header>
            <div class="danger-card__header">
              <h2 class="danger-card__title">账户</h2>
            </div>
          </template>
          <div class="danger-card__content">
            <p class="danger-card__description">
              管理您的账户设置与安全偏好。
            </p>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { CameraFilled, Upload, Loading, Calendar } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import { getProfile, updateProfile } from '@/api/user'
import { uploadImage } from '@/api/upload'

const userStore = useUserStore()

const formRef = ref(null)
const fileInputRef = ref(null)
const saving = ref(false)
const uploadLoading = ref(false)
const avatarPreview = ref('')

const formData = reactive({
  username: '',
  bio: '',
  avatar: ''
})

const formRules = {
  username: [
    { required: true, message: '用户名为必填', trigger: 'blur' },
    { min: 2, max: 30, message: '用户名须为2-30个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  bio: [
    { max: 300, message: '个人简介不能超过300个字符', trigger: 'blur' }
  ],
  avatar: [
    { type: 'url', message: '请输入有效的URL', trigger: 'blur', required: false }
  ]
}

const userNameInitial = computed(() => {
  const name = userStore.user?.username || 'U'
  return name.charAt(0).toUpperCase()
})

const memberSinceFormatted = computed(() => {
  const date = userStore.user?.createdAt
    ? new Date(userStore.user.createdAt)
    : new Date()
  const months = [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ]
  return `${months[date.getMonth()]} ${date.getFullYear()}`
})

function triggerUpload() {
  fileInputRef.value?.click()
}

async function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return

  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.warning('请选择有效的图片文件（JPEG, PNG, GIF, WebP）')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过5MB')
    return
  }

  uploadLoading.value = true
  try {
    const formPayload = new FormData()
    formPayload.append('file', file)
    const response = await uploadImage(formPayload)
    const imageUrl = response.data?.url || response.url || ''
    if (imageUrl) {
      formData.avatar = imageUrl
      avatarPreview.value = imageUrl
      ElMessage.success('图片上传成功')
    }
  } catch (error) {
    ElMessage.error('图片上传失败')
  } finally {
    uploadLoading.value = false
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
    }
  }
}

function initFormData() {
  const user = userStore.user
  if (user) {
    formData.username = user.username || ''
    formData.bio = user.bio || ''
    formData.avatar = user.avatar || ''
    avatarPreview.value = user.avatar || ''
  }
}

async function handleSave() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    ElMessage.warning('请先修正表单验证错误再保存')
    return
  }

  saving.value = true
  try {
    await userStore.updateUserProfile({
      username: formData.username,
      bio: formData.bio,
      avatar: formData.avatar
    })
    ElMessage.success('资料更新成功')
  } catch (error) {
    ElMessage.error(error?.response?.data?.message || '更新资料失败')
  } finally {
    saving.value = false
  }
}

function handleReset() {
  initFormData()
  formRef.value?.clearValidate()
  ElMessage.info('表单已重置')
}

onMounted(() => {
  initFormData()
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

.profile-page {
  min-height: calc(100vh - #{$header-height});
  background: $bg-color;
  padding: 32px 24px;

  .dark & {
    background: #1a1a2e;
  }

  &__container {
    max-width: $max-width;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 320px 1fr;
    gap: 24px;
    align-items: flex-start;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  &__left {
    position: sticky;
    top: calc(#{$header-height} + 32px);

    @media (max-width: 768px) {
      position: static;
    }
  }

  &__right {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
}

.profile-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 40px 28px 32px;
  text-align: center;
  box-shadow: $shadow-sm;

  .dark & {
    background: #16213e;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }

  &__avatar-section {
    margin-bottom: 20px;
  }

  &__avatar-wrapper {
    position: relative;
    display: inline-block;
    cursor: pointer;
    border-radius: 50%;

    &:hover .profile-card__avatar-overlay {
      opacity: 1;
    }
  }

  &__avatar {
    border: 4px solid $primary-light;
    transition: border-color $transition-base;

    .profile-card__avatar-wrapper:hover & {
      border-color: $primary;
    }
  }

  &__avatar-fallback {
    font-size: 44px;
    font-weight: 700;
    color: #fff;
    background: $primary;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  &__avatar-overlay {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: #fff;
    font-size: 12px;
    opacity: 0;
    transition: opacity $transition-base;
  }

  &__file-input {
    display: none;
  }

  &__username {
    font-size: 24px;
    font-weight: 700;
    color: $text-primary;
    margin: 0 0 8px;

    .dark & {
      color: #e5e7eb;
    }
  }

  &__email {
    font-size: 14px;
    color: $text-secondary;
    margin: 0 0 16px;

    .dark & {
      color: #9ca3af;
    }
  }

  &__role-badge {
    margin-bottom: 20px;
  }

  &__member-since {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 13px;
    color: $text-secondary;

    .dark & {
      color: #9ca3af;
    }
  }
}

.edit-card {
  border-radius: $radius-md;

  .dark & {
    background: #16213e;
    border-color: #2a3a5c;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title {
    font-size: 18px;
    font-weight: 600;
    color: $text-primary;
    margin: 0;

    .dark & {
      color: #e5e7eb;
    }
  }

  &__form {
    max-width: 560px;
  }

  &__upload-status {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: $primary;
    margin-bottom: 16px;
  }

  &__actions {
    display: flex;
    gap: 12px;
    margin-top: 8px;
  }
}

.danger-card {
  border-radius: $radius-md;
  border-color: lighten(#F56C6C, 25%);

  .dark & {
    background: #16213e;
    border-color: #4a2a2a;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title {
    font-size: 18px;
    font-weight: 600;
    color: $danger;
    margin: 0;
  }

  &__content {
    padding: 4px 0;
  }

  &__description {
    font-size: 14px;
    color: $text-secondary;
    margin: 0;
    line-height: 1.6;

    .dark & {
      color: #9ca3af;
    }
  }
}
</style>
