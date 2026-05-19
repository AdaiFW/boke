<template>
  <div class="admin-page">
    <div class="admin-page__container">
      <header class="admin-page__header">
        <h1 class="admin-page__title">管理后台</h1>
        <p class="admin-page__subtitle">管理分类、标签和内容</p>
      </header>

      <div class="admin-page__stats">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--users">
            <el-icon :size="24"><UserFilled /></el-icon>
          </div>
          <div class="stat-card__info">
            <span class="stat-card__value">N/A</span>
            <span class="stat-card__label">用户总数</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--articles">
            <el-icon :size="24"><Document /></el-icon>
          </div>
          <div class="stat-card__info">
            <span class="stat-card__value">{{ stats.articles }}</span>
            <span class="stat-card__label">文章总数</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--categories">
            <el-icon :size="24"><Collection /></el-icon>
          </div>
          <div class="stat-card__info">
            <span class="stat-card__value">{{ stats.categories }}</span>
            <span class="stat-card__label">分类总数</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--tags">
            <el-icon :size="24"><PriceTag /></el-icon>
          </div>
          <div class="stat-card__info">
            <span class="stat-card__value">{{ stats.tags }}</span>
            <span class="stat-card__label">标签总数</span>
          </div>
        </div>
      </div>

      <div class="admin-page__tabs">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="分类管理" name="categories">
            <div class="tab-panel">
              <div class="tab-panel__toolbar">
                <el-button type="primary" @click="openCategoryDialog(null)">
                  <el-icon :size="16"><Plus /></el-icon>
                  <span>添加分类</span>
                </el-button>
              </div>

              <div v-if="categoriesLoading" class="tab-panel__loading">
                <el-skeleton :rows="5" animated />
              </div>

              <div v-else-if="categories.length === 0" class="tab-panel__empty">
                <el-empty description="暂无分类">
                  <el-button type="primary" @click="openCategoryDialog(null)">
                    创建第一个分类
                  </el-button>
                </el-empty>
              </div>

              <div v-else class="tab-panel__table-wrapper">
                <el-table
                  :data="categories"
                  stripe
                  style="width: 100%"
                >
                  <el-table-column prop="name" label="名称" min-width="150">
                    <template #default="{ row }">
                      <div class="tab-panel__name-cell">
                        <span
                          class="tab-panel__color-dot"
                          :style="{ backgroundColor: row.color || '#409EFF' }"
                        />
                        <span>{{ row.name }}</span>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="description" label="描述" min-width="200">
                    <template #default="{ row }">
                      <span class="tab-panel__desc-text">
                        {{ row.description || '暂无描述' }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column label="颜色" width="100">
                    <template #default="{ row }">
                      <div class="tab-panel__color-preview">
                        <span
                          class="tab-panel__color-dot tab-panel__color-dot--large"
                          :style="{ backgroundColor: row.color || '#409EFF' }"
                        />
                        <span class="tab-panel__color-hex">
                          {{ row.color || '#409EFF' }}
                        </span>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="articleCount" label="文章数" width="90" sortable="custom" />
                  <el-table-column prop="sortOrder" label="排序" width="70" sortable="custom" />
                  <el-table-column label="操作" width="160" fixed="right">
                    <template #default="{ row }">
                      <el-button
                        size="small"
                        type="primary"
                        link
                        @click="openCategoryDialog(row)"
                      >
                        编辑
                      </el-button>
                      <el-popconfirm
                        title="删除此分类？"
                        confirm-button-text="删除"
                        cancel-button-text="取消"
                        @confirm="handleDeleteCategory(row.id)"
                      >
                        <template #reference>
                          <el-button size="small" type="danger" link>删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="标签管理" name="tags">
            <div class="tab-panel">
              <div class="tab-panel__toolbar">
                <el-button type="primary" @click="openTagDialog(null)">
                  <el-icon :size="16"><Plus /></el-icon>
                  <span>添加标签</span>
                </el-button>
              </div>

              <div v-if="tagsLoading" class="tab-panel__loading">
                <el-skeleton :rows="5" animated />
              </div>

              <div v-else-if="tags.length === 0" class="tab-panel__empty">
                <el-empty description="暂无标签">
                  <el-button type="primary" @click="openTagDialog(null)">
                    创建第一个标签
                  </el-button>
                </el-empty>
              </div>

              <div v-else class="tab-panel__table-wrapper">
                <el-table
                  :data="tags"
                  stripe
                  style="width: 100%"
                >
                  <el-table-column prop="name" label="名称" min-width="180">
                    <template #default="{ row }">
                      <el-tag
                        :color="row.color || '#409EFF'"
                        size="default"
                        effect="dark"
                      >
                        {{ row.name }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="颜色" width="120">
                    <template #default="{ row }">
                      <div class="tab-panel__color-preview">
                        <span
                          class="tab-panel__color-dot tab-panel__color-dot--large"
                          :style="{ backgroundColor: row.color || '#409EFF' }"
                        />
                        <span class="tab-panel__color-hex">
                          {{ row.color || '#409EFF' }}
                        </span>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="articleCount" label="文章数" width="90" sortable="custom" />
                  <el-table-column label="操作" width="160" fixed="right">
                    <template #default="{ row }">
                      <el-button
                        size="small"
                        type="primary"
                        link
                        @click="openTagDialog(row)"
                      >
                        编辑
                      </el-button>
                      <el-popconfirm
                        title="删除此标签？"
                        confirm-button-text="删除"
                        cancel-button-text="取消"
                        @confirm="handleDeleteTag(row.id)"
                      >
                        <template #reference>
                          <el-button size="small" type="danger" link>删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- Category Dialog -->
    <el-dialog
      v-model="categoryDialogVisible"
      :title="isEditingCategory ? '编辑分类' : '添加分类'"
      width="520px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="categoryFormRef"
        :model="categoryForm"
        :rules="categoryFormRules"
        label-position="top"
        @submit.prevent="handleSaveCategory"
      >
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="categoryForm.name"
            placeholder="输入分类名称"
            maxlength="30"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="categoryForm.description"
            type="textarea"
            placeholder="输入简要描述"
            :rows="3"
            maxlength="200"
            show-word-limit
            resize="none"
          />
        </el-form-item>

        <el-form-item label="颜色" prop="color">
          <div class="dialog__color-row">
            <el-color-picker v-model="categoryForm.color" show-alpha />
            <el-input
              v-model="categoryForm.color"
              placeholder="#409EFF"
              maxlength="9"
              class="dialog__color-input"
            />
          </div>
        </el-form-item>

        <el-form-item label="排序" prop="sortOrder">
          <el-input-number
            v-model="categoryForm.sortOrder"
            :min="0"
            :max="9999"
            :step="1"
            controls-position="right"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="categoryDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="categorySaving"
          @click="handleSaveCategory"
        >
          {{ isEditingCategory ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- Tag Dialog -->
    <el-dialog
      v-model="tagDialogVisible"
      :title="isEditingTag ? '编辑标签' : '添加标签'"
      width="460px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="tagFormRef"
        :model="tagForm"
        :rules="tagFormRules"
        label-position="top"
        @submit.prevent="handleSaveTag"
      >
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="tagForm.name"
            placeholder="输入标签名称"
            maxlength="20"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="颜色" prop="color">
          <div class="dialog__color-row">
            <el-color-picker v-model="tagForm.color" show-alpha />
            <el-input
              v-model="tagForm.color"
              placeholder="#409EFF"
              maxlength="9"
              class="dialog__color-input"
            />
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="tagDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="tagSaving"
          @click="handleSaveTag"
        >
          {{ isEditingTag ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, UserFilled, Document, Collection, PriceTag } from '@element-plus/icons-vue'
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/api/category'
import { getTags, createTag, updateTag, deleteTag } from '@/api/tag'
import { getArticles } from '@/api/article'

const activeTab = ref('categories')

const stats = reactive({
  articles: 0,
  categories: 0,
  tags: 0
})

// -- Categories --
const categories = ref([])
const categoriesLoading = ref(false)
const categoryDialogVisible = ref(false)
const categorySaving = ref(false)
const isEditingCategory = ref(false)
const editingCategoryId = ref(null)
const categoryFormRef = ref(null)

const categoryForm = reactive({
  name: '',
  description: '',
  color: '#409EFF',
  sortOrder: 0
})

const categoryFormRules = {
  name: [
    { required: true, message: '分类名称为必填', trigger: 'blur' },
    { min: 1, max: 30, message: '名称须为1-30个字符', trigger: 'blur' }
  ],
  description: [
    { max: 200, message: '描述不能超过200个字符', trigger: 'blur' }
  ],
  color: [
    { required: true, message: '颜色为必填', trigger: 'blur' }
  ]
}

function resetCategoryForm() {
  categoryForm.name = ''
  categoryForm.description = ''
  categoryForm.color = '#409EFF'
  categoryForm.sortOrder = 0
  editingCategoryId.value = null
  isEditingCategory.value = false
  categoryFormRef.value?.clearValidate()
}

function openCategoryDialog(row) {
  resetCategoryForm()
  if (row) {
    isEditingCategory.value = true
    editingCategoryId.value = row.id
    categoryForm.name = row.name || ''
    categoryForm.description = row.description || ''
    categoryForm.color = row.color || '#409EFF'
    categoryForm.sortOrder = row.sortOrder ?? 0
  }
  categoryDialogVisible.value = true
}

async function handleSaveCategory() {
  if (!categoryFormRef.value) return
  try {
    await categoryFormRef.value.validate()
  } catch {
    return
  }

  categorySaving.value = true
  try {
    const payload = {
      name: categoryForm.name,
      description: categoryForm.description,
      color: categoryForm.color,
      sortOrder: categoryForm.sortOrder
    }

    if (isEditingCategory.value) {
      await updateCategory(editingCategoryId.value, payload)
      ElMessage.success('分类更新成功')
    } else {
      await createCategory(payload)
      ElMessage.success('分类创建成功')
    }

    categoryDialogVisible.value = false
    await fetchCategories()
  } catch (error) {
    ElMessage.error(
      error?.response?.data?.message ||
      (isEditingCategory.value ? '更新分类失败' : '创建分类失败')
    )
  } finally {
    categorySaving.value = false
  }
}

async function handleDeleteCategory(id) {
  try {
    await deleteCategory(id)
    ElMessage.success('分类已删除')
    await fetchCategories()
  } catch (error) {
    ElMessage.error('删除分类失败')
  }
}

async function fetchCategories() {
  categoriesLoading.value = true
  try {
    const res = await getCategories()
    categories.value = res.data?.list || res.data?.rows || res.data || []
    stats.categories = categories.value.length
  } catch (error) {
    ElMessage.error('加载分类失败')
  } finally {
    categoriesLoading.value = false
  }
}

// -- Tags --
const tags = ref([])
const tagsLoading = ref(false)
const tagDialogVisible = ref(false)
const tagSaving = ref(false)
const isEditingTag = ref(false)
const editingTagId = ref(null)
const tagFormRef = ref(null)

const tagForm = reactive({
  name: '',
  color: '#409EFF'
})

const tagFormRules = {
  name: [
    { required: true, message: '标签名称为必填', trigger: 'blur' },
    { min: 1, max: 20, message: '名称须为1-20个字符', trigger: 'blur' }
  ],
  color: [
    { required: true, message: '颜色为必填', trigger: 'blur' }
  ]
}

function resetTagForm() {
  tagForm.name = ''
  tagForm.color = '#409EFF'
  editingTagId.value = null
  isEditingTag.value = false
  tagFormRef.value?.clearValidate()
}

function openTagDialog(row) {
  resetTagForm()
  if (row) {
    isEditingTag.value = true
    editingTagId.value = row.id
    tagForm.name = row.name || ''
    tagForm.color = row.color || '#409EFF'
  }
  tagDialogVisible.value = true
}

async function handleSaveTag() {
  if (!tagFormRef.value) return
  try {
    await tagFormRef.value.validate()
  } catch {
    return
  }

  tagSaving.value = true
  try {
    const payload = {
      name: tagForm.name,
      color: tagForm.color
    }

    if (isEditingTag.value) {
      await updateTag(editingTagId.value, payload)
      ElMessage.success('标签更新成功')
    } else {
      await createTag(payload)
      ElMessage.success('标签创建成功')
    }

    tagDialogVisible.value = false
    await fetchTags()
  } catch (error) {
    ElMessage.error(
      error?.response?.data?.message ||
      (isEditingTag.value ? '更新标签失败' : '创建标签失败')
    )
  } finally {
    tagSaving.value = false
  }
}

async function handleDeleteTag(id) {
  try {
    await deleteTag(id)
    ElMessage.success('标签已删除')
    await fetchTags()
  } catch (error) {
    ElMessage.error('删除标签失败')
  }
}

async function fetchTags() {
  tagsLoading.value = true
  try {
    const res = await getTags()
    tags.value = res.data?.list || res.data?.rows || res.data || []
    stats.tags = tags.value.length
  } catch (error) {
    ElMessage.error('加载标签失败')
  } finally {
    tagsLoading.value = false
  }
}

async function fetchArticleStats() {
  try {
    const res = await getArticles({ page: 1, pageSize: 1 })
    stats.articles = res.data?.total || 0
  } catch (error) {
    stats.articles = 0
  }
}

function handleTabChange(tabName) {
  if (tabName === 'categories') {
    fetchCategories()
  } else if (tabName === 'tags') {
    fetchTags()
  }
}

onMounted(() => {
  fetchCategories()
  fetchArticleStats()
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

.admin-page {
  min-height: calc(100vh - #{$header-height});
  background: $bg-color;
  padding: 32px 24px;

  .dark & {
    background: #1a1a2e;
  }

  &__container {
    max-width: $max-width;
    margin: 0 auto;
  }

  &__header {
    margin-bottom: 28px;
  }

  &__title {
    font-size: 28px;
    font-weight: 700;
    color: $text-primary;
    margin: 0 0 6px;

    .dark & {
      color: #e5e7eb;
    }
  }

  &__subtitle {
    font-size: 14px;
    color: $text-secondary;
    margin: 0;

    .dark & {
      color: #9ca3af;
    }
  }

  &__stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 28px;

    @media (max-width: 768px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  &__tabs {
    background: #fff;
    border-radius: $radius-md;
    padding: 0 20px 20px;
    box-shadow: $shadow-sm;

    .dark & {
      background: #16213e;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }
  }
}

.stat-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: $shadow-sm;
  transition: box-shadow $transition-base, transform $transition-base;

  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }

  .dark & {
    background: #16213e;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }

  &__icon {
    width: 52px;
    height: 52px;
    border-radius: $radius-sm;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #fff;

    &--users {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    &--articles {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    &--categories {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }

    &--tags {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
  }

  &__value {
    font-size: 26px;
    font-weight: 700;
    color: $text-primary;
    line-height: 1.2;

    .dark & {
      color: #e5e7eb;
    }
  }

  &__label {
    font-size: 13px;
    color: $text-secondary;
    margin-top: 2px;

    .dark & {
      color: #9ca3af;
    }
  }
}

.tab-panel {
  &__toolbar {
    margin-bottom: 16px;
    display: flex;
    justify-content: flex-end;
  }

  &__loading {
    padding: 32px 0;
  }

  &__empty {
    padding: 48px 0;
  }

  &__table-wrapper {
    margin-top: 4px;
  }

  &__name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
    color: $text-primary;

    .dark & {
      color: #e5e7eb;
    }
  }

  &__color-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;

    &--large {
      width: 16px;
      height: 16px;
    }
  }

  &__color-preview {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__color-hex {
    font-size: 13px;
    color: $text-secondary;
    font-family: monospace;

    .dark & {
      color: #9ca3af;
    }
  }

  &__desc-text {
    color: $text-secondary;
    font-size: 13px;

    .dark & {
      color: #9ca3af;
    }
  }
}

.dialog {
  &__color-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__color-input {
    flex: 1;
  }
}
</style>
