<template>
  <div class="my-page">
    <div class="my-page__container">
      <aside class="my-page__sidebar">
        <div class="sidebar-card">
          <div class="sidebar-card__avatar-wrapper">
            <el-avatar
              :size="96"
              :src="userStore.user?.avatar || ''"
              class="sidebar-card__avatar"
            >
              <span class="sidebar-card__avatar-fallback">
                {{ userNameInitial }}
              </span>
            </el-avatar>
          </div>
          <h2 class="sidebar-card__username">
            {{ userStore.user?.username || '用户' }}
          </h2>
          <p class="sidebar-card__email">
            {{ userStore.user?.email || '' }}
          </p>
          <div class="sidebar-card__stats">
            <div class="sidebar-card__stat">
              <span class="sidebar-card__stat-value">{{ totalArticles }}</span>
              <span class="sidebar-card__stat-label">文章</span>
            </div>
            <div class="sidebar-card__stat">
              <span class="sidebar-card__stat-value">{{ totalComments }}</span>
              <span class="sidebar-card__stat-label">评论</span>
            </div>
          </div>
        </div>
      </aside>

      <main class="my-page__content">
        <el-tabs v-model="activeTab" class="my-page__tabs" @tab-change="handleTabChange">
          <el-tab-pane label="已发布文章" name="published">
            <div class="tab-content">
              <div v-if="publishedLoading" class="tab-content__loading">
                <el-skeleton :rows="5" animated />
              </div>

              <div v-else-if="publishedArticles.length === 0" class="tab-content__empty">
                <el-empty description="暂无已发布文章">
                  <el-button type="primary" @click="$router.push('/editor')">
                    写您的第一篇文章
                  </el-button>
                </el-empty>
              </div>

              <div v-else class="tab-content__table-wrapper">
                <el-table
                  :data="publishedArticles"
                  stripe
                  style="width: 100%"
                  :default-sort="{ prop: 'createdAt', order: 'descending' }"
                >
                  <el-table-column prop="title" label="标题" min-width="200" sortable="custom">
                    <template #default="{ row }">
                      <router-link
                        :to="`/article/${row.id}`"
                        class="tab-content__article-link"
                      >
                        {{ row.title }}
                      </router-link>
                    </template>
                  </el-table-column>
                  <el-table-column prop="category" label="分类" width="120">
                    <template #default="{ row }">
                      <el-tag size="small" type="info">
                        {{ row.category?.name || '未分类' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="viewCount" label="浏览量" width="80" sortable="custom" />
                  <el-table-column prop="likeCount" label="点赞" width="80" sortable="custom" />
                  <el-table-column prop="commentCount" label="评论" width="100" sortable="custom" />
                  <el-table-column prop="createdAt" label="日期" width="140" sortable="custom">
                    <template #default="{ row }">
                      {{ formatDate(row.createdAt) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="160" fixed="right">
                    <template #default="{ row }">
                      <el-button
                        size="small"
                        type="primary"
                        link
                        @click="$router.push(`/editor/${row.id}`)"
                      >
                        编辑
                      </el-button>
                      <el-popconfirm
                        title="确定要删除这篇文章吗？"
                        confirm-button-text="删除"
                        cancel-button-text="取消"
                        @confirm="handleDeleteArticle(row.id)"
                      >
                        <template #reference>
                          <el-button size="small" type="danger" link>删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>

                <div class="tab-content__pagination">
                  <el-pagination
                    v-model:current-page="publishedPage"
                    v-model:page-size="publishedPageSize"
                    :page-sizes="[10, 20, 50]"
                    :total="publishedTotal"
                    layout="total, sizes, prev, pager, next"
                    background
                    @size-change="fetchPublishedArticles"
                    @current-change="fetchPublishedArticles"
                  />
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="草稿" name="drafts">
            <div class="tab-content">
              <div v-if="draftsLoading" class="tab-content__loading">
                <el-skeleton :rows="5" animated />
              </div>

              <div v-else-if="drafts.length === 0" class="tab-content__empty">
                <el-empty description="暂无草稿" />
              </div>

              <div v-else class="tab-content__table-wrapper">
                <el-table
                  :data="drafts"
                  stripe
                  style="width: 100%"
                >
                  <el-table-column prop="title" label="标题" min-width="200">
                    <template #default="{ row }">
                      <span class="tab-content__draft-title">
                        {{ row.title || '未命名草稿' }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="category" label="分类" width="120">
                    <template #default="{ row }">
                      <el-tag size="small" type="info">
                        {{ row.category?.name || '未分类' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="updatedAt" label="最后更新" width="160" sortable="custom">
                    <template #default="{ row }">
                      {{ formatDate(row.updatedAt) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="220" fixed="right">
                    <template #default="{ row }">
                      <el-button
                        size="small"
                        type="primary"
                        link
                        @click="$router.push(`/editor/${row.id}`)"
                      >
                        编辑
                      </el-button>
                      <el-button
                        size="small"
                        type="success"
                        link
                        @click="handlePublishDraft(row.id)"
                      >
                        发布
                      </el-button>
                      <el-popconfirm
                        title="删除此草稿？"
                        confirm-button-text="删除"
                        cancel-button-text="取消"
                        @confirm="handleDeleteArticle(row.id)"
                      >
                        <template #reference>
                          <el-button size="small" type="danger" link>删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>

                <div class="tab-content__pagination">
                  <el-pagination
                    v-model:current-page="draftsPage"
                    v-model:page-size="draftsPageSize"
                    :page-sizes="[10, 20, 50]"
                    :total="draftsTotal"
                    layout="total, sizes, prev, pager, next"
                    background
                    @size-change="fetchDrafts"
                    @current-change="fetchDrafts"
                  />
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="我的评论" name="comments">
            <div class="tab-content">
              <div v-if="commentsLoading" class="tab-content__loading">
                <el-skeleton :rows="5" animated />
              </div>

              <div v-else-if="comments.length === 0" class="tab-content__empty">
                <el-empty description="暂无评论" />
              </div>

              <div v-else class="tab-content__table-wrapper">
                <el-table
                  :data="comments"
                  stripe
                  style="width: 100%"
                >
                  <el-table-column label="评论内容" min-width="250">
                    <template #default="{ row }">
                      <span class="tab-content__comment-content">
                        {{ truncateText(row.content, 80) }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column label="文章" min-width="180">
                    <template #default="{ row }">
                      <router-link
                        v-if="row.article"
                        :to="`/article/${row.article.id}`"
                        class="tab-content__article-link"
                      >
                        {{ row.article.title }}
                      </router-link>
                      <span v-else class="tab-content__deleted-article">
                        [已删除文章]
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="createdAt" label="日期" width="160" sortable="custom">
                    <template #default="{ row }">
                      {{ formatDate(row.createdAt) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="100" fixed="right">
                    <template #default="{ row }">
                      <el-popconfirm
                        title="删除此评论？"
                        confirm-button-text="删除"
                        cancel-button-text="取消"
                        @confirm="handleDeleteComment(row.id)"
                      >
                        <template #reference>
                          <el-button size="small" type="danger" link>删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>

                <div class="tab-content__pagination">
                  <el-pagination
                    v-model:current-page="commentsPage"
                    v-model:page-size="commentsPageSize"
                    :page-sizes="[10, 20, 50]"
                    :total="commentsTotal"
                    layout="total, sizes, prev, pager, next"
                    background
                    @size-change="fetchComments"
                    @current-change="fetchComments"
                  />
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import { getMyArticles, getMyComments } from '@/api/user'
import { deleteArticle, likeArticle } from '@/api/article'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('published')

const publishedArticles = ref([])
const publishedPage = ref(1)
const publishedPageSize = ref(10)
const publishedTotal = ref(0)
const publishedLoading = ref(false)

const drafts = ref([])
const draftsPage = ref(1)
const draftsPageSize = ref(10)
const draftsTotal = ref(0)
const draftsLoading = ref(false)

const comments = ref([])
const commentsPage = ref(1)
const commentsPageSize = ref(10)
const commentsTotal = ref(0)
const commentsLoading = ref(false)

const totalArticles = ref(0)
const totalComments = ref(0)

const userNameInitial = computed(() => {
  const name = userStore.user?.username || 'U'
  return name.charAt(0).toUpperCase()
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${h}:${min}`
}

function truncateText(text, maxLength) {
  if (!text) return ''
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text
}

async function fetchPublishedArticles() {
  publishedLoading.value = true
  try {
    const res = await getMyArticles({
      status: 'published',
      page: publishedPage.value,
      pageSize: publishedPageSize.value
    })
    publishedArticles.value = res.data?.list || res.data?.rows || []
    publishedTotal.value = res.data?.total || 0
  } catch (error) {
    ElMessage.error('加载已发布文章失败')
  } finally {
    publishedLoading.value = false
  }
}

async function fetchDrafts() {
  draftsLoading.value = true
  try {
    const res = await getMyArticles({
      status: 'draft',
      page: draftsPage.value,
      pageSize: draftsPageSize.value
    })
    drafts.value = res.data?.list || res.data?.rows || []
    draftsTotal.value = res.data?.total || 0
  } catch (error) {
    ElMessage.error('加载草稿失败')
  } finally {
    draftsLoading.value = false
  }
}

async function fetchComments() {
  commentsLoading.value = true
  try {
    const res = await getMyComments({
      page: commentsPage.value,
      pageSize: commentsPageSize.value
    })
    comments.value = res.data?.list || res.data?.rows || []
    commentsTotal.value = res.data?.total || 0
  } catch (error) {
    ElMessage.error('加载评论失败')
  } finally {
    commentsLoading.value = false
  }
}

async function fetchStats() {
  try {
    const publishedRes = await getMyArticles({ status: 'published', page: 1, pageSize: 1 })
    totalArticles.value = publishedRes.data?.total || 0
    const allCommentsRes = await getMyComments({ page: 1, pageSize: 1 })
    totalComments.value = allCommentsRes.data?.total || 0
  } catch (error) {
    // stats are non-critical, silently fail
  }
}

async function handleDeleteArticle(id) {
  try {
    await deleteArticle(id)
    ElMessage.success('文章已删除')
    if (activeTab.value === 'published') {
      await fetchPublishedArticles()
    } else if (activeTab.value === 'drafts') {
      await fetchDrafts()
    }
    await fetchStats()
  } catch (error) {
    ElMessage.error('删除文章失败')
  }
}

async function handlePublishDraft(id) {
  try {
    const { updateArticle } = await import('@/api/article')
    await updateArticle(id, { status: 'published' })
    ElMessage.success('草稿已发布')
    await fetchDrafts()
    await fetchStats()
  } catch (error) {
    ElMessage.error('发布草稿失败')
  }
}

async function handleDeleteComment(id) {
  try {
    const { deleteComment } = await import('@/api/article')
    await deleteComment(id)
    ElMessage.success('评论已删除')
    await fetchComments()
  } catch (error) {
    ElMessage.error('删除评论失败')
  }
}

function handleTabChange(tabName) {
  if (tabName === 'published') {
    fetchPublishedArticles()
  } else if (tabName === 'drafts') {
    fetchDrafts()
  } else if (tabName === 'comments') {
    fetchComments()
  }
}

onMounted(() => {
  fetchPublishedArticles()
  fetchStats()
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

.my-page {
  min-height: calc(100vh - #{$header-height});
  background: $bg-color;
  padding: 24px;

  .dark & {
    background: #1a1a2e;
  }

  &__container {
    max-width: $max-width;
    margin: 0 auto;
    display: flex;
    gap: 24px;
    align-items: flex-start;

    @media (max-width: 768px) {
      flex-direction: column;
    }
  }

  &__sidebar {
    flex-shrink: 0;
    width: 260px;

    @media (max-width: 768px) {
      width: 100%;
    }
  }

  &__content {
    flex: 1;
    min-width: 0;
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

.sidebar-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 32px 24px;
  text-align: center;
  box-shadow: $shadow-sm;

  .dark & {
    background: #16213e;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }

  &__avatar-wrapper {
    margin-bottom: 16px;
  }

  &__avatar {
    border: 3px solid $primary-light;
    transition: transform $transition-base;

    &:hover {
      transform: scale(1.05);
    }
  }

  &__avatar-fallback {
    font-size: 36px;
    font-weight: 600;
    color: #fff;
    background: $primary;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  &__username {
    font-size: 20px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 4px;

    .dark & {
      color: #e5e7eb;
    }
  }

  &__email {
    font-size: 13px;
    color: $text-secondary;
    margin: 0 0 24px;

    .dark & {
      color: #9ca3af;
    }
  }

  &__stats {
    display: flex;
    justify-content: center;
    gap: 32px;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__stat-value {
    font-size: 24px;
    font-weight: 700;
    color: $primary;

    .dark & {
      color: $primary-light;
    }
  }

  &__stat-label {
    font-size: 12px;
    color: $text-secondary;
    margin-top: 4px;

    .dark & {
      color: #9ca3af;
    }
  }
}

.tab-content {
  &__loading {
    padding: 32px 0;
  }

  &__empty {
    padding: 48px 0;
  }

  &__table-wrapper {
    margin-top: 4px;
  }

  &__article-link {
    color: $primary;
    text-decoration: none;
    transition: color $transition-fast;

    &:hover {
      color: $primary-dark;
    }

    .dark & {
      color: $primary-light;
      &:hover {
        color: #99ccff;
      }
    }
  }

  &__draft-title {
    color: $text-secondary;
    font-style: italic;

    .dark & {
      color: #9ca3af;
    }
  }

  &__comment-content {
    color: $text-regular;
    font-size: 14px;
    line-height: 1.5;

    .dark & {
      color: #d1d5db;
    }
  }

  &__deleted-article {
    color: $text-secondary;
    font-size: 13px;
    font-style: italic;

    .dark & {
      color: #6b7280;
    }
  }

  &__pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
}
</style>
