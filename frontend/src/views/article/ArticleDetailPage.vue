<template>
  <div class="article-detail-page">
    <div v-if="loading" class="skeleton-container">
      <div class="skeleton-back-btn">
        <el-skeleton :rows="1" animated style="width: 140px" />
      </div>
      <el-skeleton :rows="1" animated style="width: 80px; margin-bottom: 16px" />
      <el-skeleton :rows="2" animated style="margin-bottom: 24px" />
      <div class="skeleton-author">
        <el-skeleton :rows="1" animated style="width: 40px; height: 40px; border-radius: 50%" />
        <el-skeleton :rows="2" animated style="width: 160px; margin-left: 12px" />
      </div>
      <el-skeleton :rows="1" animated style="width: 300px; margin-bottom: 24px" />
      <el-skeleton :rows="1" animated style="width: 100%; height: 300px; margin-bottom: 24px; border-radius: 8px" />
      <el-skeleton :rows="12" animated style="margin-bottom: 16px" />
      <el-skeleton :rows="6" animated />
    </div>

    <template v-else-if="article">
      <div class="back-nav">
        <el-button text @click="goBack" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回文章列表</span>
        </el-button>
      </div>

      <div class="article-header">
        <el-tag
          v-if="article.category"
          size="small"
          class="category-badge"
          effect="plain"
          round
        >
          {{ article.category.name }}
        </el-tag>
        <h1 class="article-title">{{ article.title }}</h1>
        <div class="author-section">
          <el-avatar :src="article.author?.avatar" :size="44" class="author-avatar" />
          <div class="author-info">
            <span class="author-name">{{ article.author?.username }}</span>
            <div class="author-meta">
              <span class="publish-date">
                <el-icon><Clock /></el-icon>
                {{ formatDate(article.created_at) }}
              </span>
              <span v-if="article.updated_at !== article.created_at" class="update-date">
                <el-icon><EditPen /></el-icon>
                更新于 {{ formatDate(article.updated_at) }}
              </span>
            </div>
          </div>
        </div>
        <div class="stats-bar">
          <span class="stat-item">
            <el-icon><View /></el-icon>
            <span>{{ formatCount(article.view_count) }}</span>
          </span>
          <span class="stat-item">
            <el-icon><ChatLineRound /></el-icon>
            <span>{{ formatCount(article.comment_count) }}</span>
          </span>
          <span class="stat-item">
            <el-icon><Star /></el-icon>
            <span>{{ formatCount(article.collect_count) }}</span>
          </span>
        </div>
      </div>

      <div class="action-bar">
        <el-button
          :type="article.is_liked ? 'primary' : 'default'"
          :class="{ 'is-active': article.is_liked }"
          @click="handleLike"
          :loading="likeLoading"
          round
        >
          <el-icon v-if="!article.is_liked"><Star /></el-icon>
          <el-icon v-if="article.is_liked"><StarFilled /></el-icon>
          <span>{{ formatCount(article.like_count) }}</span>
        </el-button>
        <el-button
          :type="article.is_collected ? 'warning' : 'default'"
          :class="{ 'is-active': article.is_collected }"
          @click="handleCollect"
          :loading="collectLoading"
          round
        >
          <el-icon v-if="!article.is_collected"><CollectionTag /></el-icon>
          <el-icon v-if="article.is_collected"><Collection /></el-icon>
          <span>{{ article.is_collected ? '已收藏' : '收藏' }}</span>
        </el-button>
        <el-button @click="handleShare" round>
          <el-icon><Share /></el-icon>
          <span>分享</span>
        </el-button>
        <el-button
          v-if="isAuthor"
          type="primary"
          plain
          @click="handleEdit"
          round
        >
          <el-icon><Edit /></el-icon>
          <span>编辑</span>
        </el-button>
        <el-button
          v-if="isAuthor"
          type="danger"
          plain
          @click="showDeleteDialog = true"
          round
        >
          <el-icon><Delete /></el-icon>
          <span>删除</span>
        </el-button>
      </div>

      <div v-if="article.cover_image" class="cover-image">
        <img :src="article.cover_image" :alt="article.title" loading="lazy" />
      </div>

      <div class="article-content" v-html="article.content"></div>

      <div v-if="article.tags && article.tags.length > 0" class="tags-section">
        <el-tag
          v-for="tag in article.tags"
          :key="tag.id"
          size="small"
          class="tag-item"
        >
          # {{ tag.name }}
        </el-tag>
      </div>

      <el-divider class="section-divider" />

      <div v-if="relatedArticles.length > 0" class="related-section">
        <h3 class="section-title">相关文章</h3>
        <div class="related-grid">
          <div
            v-for="item in relatedArticles"
            :key="item.id"
            class="related-card"
            @click="goToArticle(item.id)"
          >
            <div v-if="item.cover_image" class="related-card-img">
              <img :src="item.cover_image" :alt="item.title" loading="lazy" />
            </div>
            <div class="related-card-body">
              <h4 class="related-card-title">{{ item.title }}</h4>
              <div class="related-card-meta">
                <span class="related-card-author">{{ item.author?.username }}</span>
                <span class="related-card-views">
                  <el-icon><View /></el-icon>
                  {{ formatCount(item.view_count) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <el-divider class="section-divider" />

      <div class="comments-section" id="comments">
        <h3 class="section-title">
          评论
          <span v-if="totalComments > 0" class="comment-count-badge">{{ totalComments }}</span>
        </h3>

        <div class="comment-form-wrapper">
          <div v-if="isLoggedIn" class="comment-form">
            <div class="comment-form-avatar">
              <el-avatar :src="currentUser?.avatar" :size="36" />
            </div>
            <div class="comment-form-input">
              <div v-if="replyTarget" class="reply-indicator">
                <span>回复给 <strong>@{{ replyTarget.user?.username }}</strong></span>
                <el-button text size="small" type="danger" @click="cancelReply">
                  <el-icon><Close /></el-icon>
                </el-button>
              </div>
              <el-input
                ref="commentInputRef"
                v-model="newComment"
                type="textarea"
                :rows="replyTarget ? 3 : 3"
                :placeholder="replyTarget ? '写下回复...' : '分享您的想法...'"
                maxlength="2000"
                show-word-limit
                resize="none"
              />
              <div class="comment-form-actions">
                <span class="comment-hint">支持 Markdown</span>
                <el-button
                  type="primary"
                  size="small"
                  :disabled="!newComment.trim() || commentSubmitting"
                  :loading="commentSubmitting"
                  @click="submitComment"
                >
                  {{ replyTarget ? '回复' : '提交' }}
                </el-button>
              </div>
            </div>
          </div>
          <div v-else class="comment-login-hint">
            <el-icon><ChatLineRound /></el-icon>
            <span>
              <router-link to="/login">登录</router-link>
              后参与讨论。
            </span>
          </div>
        </div>

        <div v-if="flatComments.length > 0" class="comments-list">
          <div
            v-for="(comment, index) in flatComments"
            :key="comment.id"
            class="comment-item"
            :class="{
              'comment-item--nested': comment.depth > 0,
              'comment-item--last': comment.isLastChild,
              'comment-item--highlight': commentHighlightId === comment.id,
            }"
            :style="{ paddingLeft: comment.depth * 36 + 'px' }"
          >
            <div class="comment-thread-line" v-if="comment.depth > 0"></div>
            <div class="comment-avatar-col">
              <el-avatar :src="comment.user?.avatar" :size="comment.depth === 0 ? 36 : 30" />
            </div>
            <div class="comment-body">
              <div class="comment-header">
                <span class="comment-username">{{ comment.user?.username }}</span>
                <el-tag v-if="comment.user_id === article.author?.id" size="small" type="primary" effect="plain" class="author-badge">
                  作者
                </el-tag>
                <span class="comment-time">{{ timeAgo(comment.created_at) }}</span>
              </div>
              <div class="comment-content">{{ comment.content }}</div>
              <div class="comment-actions">
                <el-button
                  text
                  size="small"
                  :type="comment.is_liked ? 'primary' : 'default'"
                  @click="handleCommentLike(comment)"
                >
                  <el-icon><CaretTop /></el-icon>
                  <span>{{ comment.like_count || 0 }}</span>
                </el-button>
                <el-button
                  v-if="isLoggedIn && comment.depth < maxReplyDepth"
                  text
                  size="small"
                  @click="setReplyTarget(comment)"
                >
                  回复
                </el-button>
                <el-button
                  v-if="currentUserId === comment.user_id"
                  text
                  size="small"
                  type="danger"
                  @click="handleDeleteComment(comment.id, index)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="!commentLoading" class="comments-empty">
          <el-empty description="暂无评论，成为第一个分享想法的人吧！" :image-size="80" />
        </div>

        <div v-if="commentLoading" class="comments-loading">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>正在加载评论...</span>
        </div>
      </div>
    </template>

    <div v-else-if="error" class="error-container">
      <el-result icon="error" title="文章不存在" :sub-title="error">
        <template #extra>
          <el-button type="primary" @click="fetchArticle">重试</el-button>
          <el-button @click="goBack">返回</el-button>
        </template>
      </el-result>
    </div>

    <el-dialog
      v-model="showDeleteDialog"
      title="删除文章"
      width="440px"
      :close-on-click-modal="false"
      center
    >
      <div class="delete-dialog-body">
        <el-icon class="delete-warning-icon"><WarningFilled /></el-icon>
        <p>确定要删除这篇文章吗？</p>
        <p class="delete-dialog-note">此操作不可撤销。与此文章关联的所有评论和数据将被永久删除。</p>
      </div>
      <template #footer>
        <el-button @click="showDeleteDialog = false" :disabled="deleting">取消</el-button>
        <el-button type="danger" :loading="deleting" @click="handleDelete">
          {{ deleting ? '正在删除...' : '确认删除' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Clock,
  EditPen,
  View,
  ChatLineRound,
  Star,
  StarFilled,
  CollectionTag,
  Collection,
  Share,
  Edit,
  Delete,
  WarningFilled,
  CaretTop,
  Close,
  Loading,
} from '@element-plus/icons-vue'
import { getArticleDetail, likeArticle, collectArticle, deleteArticle } from '@/api/article'
import { getComments, createComment, deleteComment, likeComment } from '@/api/comment'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()

const MAX_REPLY_DEPTH = 3

const article = ref(null)
const loading = ref(true)
const error = ref(null)

const likeLoading = ref(false)
const collectLoading = ref(false)
const deleting = ref(false)
const showDeleteDialog = ref(false)

const comments = ref([])
const totalComments = ref(0)
const commentLoading = ref(false)
const newComment = ref('')
const replyTarget = ref(null)
const commentSubmitting = ref(false)
const commentInputRef = ref(null)
const commentHighlightId = ref(null)

const maxReplyDepth = MAX_REPLY_DEPTH

const isLoggedIn = computed(() => userStore.isLoggedIn)
const currentUser = computed(() => userStore.user)
const currentUserId = computed(() => userStore.user?.id)

const isAuthor = computed(() => {
  if (!article.value || !currentUserId.value) return false
  return article.value.author?.id === currentUserId.value
})

const relatedArticles = computed(() => {
  if (!article.value || !article.value.related_articles) return []
  return article.value.related_articles
})

const flatComments = computed(() => {
  const result = []
  const flatten = (list, depth, parentIndex) => {
    if (!list || !Array.isArray(list)) return
    list.forEach((comment, i) => {
      const isLastChild = i === list.length - 1
      result.push({
        ...comment,
        depth,
        isLastChild,
      })
      if (comment.replies && comment.replies.length > 0 && depth < MAX_REPLY_DEPTH) {
        flatten(comment.replies, depth + 1, i)
      }
    })
  }
  flatten(comments.value, 0, 0)
  return result
})

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

function goToArticle(id) {
  router.push({ name: 'ArticleDetail', params: { id } })
}

function handleEdit() {
  if (article.value) {
    router.push({ name: 'ArticleEdit', params: { id: article.value.id } })
  }
}

async function fetchArticle() {
  loading.value = true
  error.value = null
  try {
    const id = route.params.id
    const response = await getArticleDetail(id)
    article.value = response.data
    document.title = `${article.value.title} - Blog`
  } catch (err) {
    console.error('Failed to fetch article:', err)
    error.value = err.response?.data?.message || err.message || '加载文章失败'
    document.title = 'Article - Blog'
  } finally {
    loading.value = false
  }
}

async function handleLike() {
  if (!isLoggedIn.value) {
    ElMessage.warning('请登录后点赞文章')
    router.push('/login')
    return
  }
  if (likeLoading.value) return
  likeLoading.value = true
  try {
    await likeArticle(article.value.id)
    article.value.is_liked = !article.value.is_liked
    article.value.like_count = article.value.is_liked
      ? (article.value.like_count || 0) + 1
      : Math.max(0, (article.value.like_count || 0) - 1)
    ElMessage.success(article.value.is_liked ? '已点赞' : '已取消点赞')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '点赞失败')
  } finally {
    likeLoading.value = false
  }
}

async function handleCollect() {
  if (!isLoggedIn.value) {
    ElMessage.warning('请登录后收藏文章')
    router.push('/login')
    return
  }
  if (collectLoading.value) return
  collectLoading.value = true
  try {
    await collectArticle(article.value.id)
    article.value.is_collected = !article.value.is_collected
    article.value.collect_count = article.value.is_collected
      ? (article.value.collect_count || 0) + 1
      : Math.max(0, (article.value.collect_count || 0) - 1)
    ElMessage.success(article.value.is_collected ? '文章已收藏' : '已取消收藏')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '收藏失败')
  } finally {
    collectLoading.value = false
  }
}

async function handleShare() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    ElMessage.success('链接已复制到剪贴板')
  } catch {
    const input = document.createElement('input')
    input.value = window.location.href
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    ElMessage.success('链接已复制到剪贴板')
  }
}

async function handleDelete() {
  deleting.value = true
  try {
    await deleteArticle(article.value.id)
    ElMessage.success('文章删除成功')
    showDeleteDialog.value = false
    router.push('/')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '删除文章失败')
  } finally {
    deleting.value = false
  }
}

async function fetchComments() {
  if (!article.value?.id) return
  commentLoading.value = true
  try {
    const response = await getComments(article.value.id, { page: 1, per_page: 500 })
    comments.value = response.data?.items || response.data?.comments || response.data || []
    totalComments.value = response.data?.total || flatComments.value.length
  } catch (err) {
    console.error('Failed to fetch comments:', err)
    comments.value = []
    totalComments.value = 0
  } finally {
    commentLoading.value = false
  }
}

async function submitComment() {
  if (!newComment.value.trim() || commentSubmitting.value) return
  commentSubmitting.value = true
  try {
    const payload = {
      content: newComment.value.trim(),
    }
    if (replyTarget.value) {
      payload.parent_id = replyTarget.value.id
    }
    const response = await createComment(article.value.id, payload)
    const newCommentData = response.data

    if (replyTarget.value) {
      const addReply = (list) => {
        for (const item of list) {
          if (item.id === replyTarget.value.id) {
            if (!item.replies) item.replies = []
            item.replies.push(newCommentData)
            return true
          }
          if (item.replies && item.replies.length > 0) {
            if (addReply(item.replies)) return true
          }
        }
        return false
      }
      addReply(comments.value)
      commentHighlightId.value = newCommentData.id
      setTimeout(() => { commentHighlightId.value = null }, 2000)
    } else {
      comments.value.unshift(newCommentData)
    }

    article.value.comment_count = (article.value.comment_count || 0) + 1
    totalComments.value = totalComments.value + 1
    newComment.value = ''
    replyTarget.value = null
    ElMessage.success('评论已发布')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '评论发布失败')
  } finally {
    commentSubmitting.value = false
  }
}

function setReplyTarget(comment) {
  if (!isLoggedIn.value) {
    ElMessage.warning('请登录后回复')
    router.push('/login')
    return
  }
  replyTarget.value = comment
  newComment.value = ''
  nextTick(() => {
    if (commentInputRef.value) {
      commentInputRef.value.focus()
    }
  })
}

function cancelReply() {
  replyTarget.value = null
  newComment.value = ''
}

async function handleCommentLike(comment) {
  if (!isLoggedIn.value) {
    ElMessage.warning('请登录后点赞评论')
    return
  }
  try {
    await likeComment(comment.id)
    comment.is_liked = !comment.is_liked
    comment.like_count = comment.is_liked
      ? (comment.like_count || 0) + 1
      : Math.max(0, (comment.like_count || 0) - 1)
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '点赞评论失败')
  }
}

async function handleDeleteComment(commentId) {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条评论吗？',
      '删除评论',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger',
      }
    )
    await deleteComment(commentId)
    const removeComment = (list) => {
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === commentId) {
          list.splice(i, 1)
          return true
        }
        if (list[i].replies && list[i].replies.length > 0) {
          if (removeComment(list[i].replies)) return true
        }
      }
      return false
    }
    removeComment(comments.value)
    article.value.comment_count = Math.max(0, (article.value.comment_count || 0) - 1)
    totalComments.value = Math.max(0, totalComments.value - 1)
    ElMessage.success('评论已删除')
  } catch (err) {
    if (err !== 'cancel' && err !== 'close') {
      ElMessage.error(err.response?.data?.message || '删除评论失败')
    }
  }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const now = new Date()
  const date = new Date(dateStr)
  const seconds = Math.floor((now - date) / 1000)
  if (seconds < 60) return '刚刚'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}天前`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}个月前`
  return formatDate(dateStr)
}

function formatCount(num) {
  if (num == null) return '0'
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return String(num)
}

onMounted(() => {
  fetchArticle()
  fetchComments()
  window.scrollTo({ top: 0, behavior: 'smooth' })
})
</script>

<style lang="scss" scoped>
$primary: #409EFF;
$primary-light: #66B1FF;
$primary-dark: #337ECC;
$bg-color: #F5F7FA;
$text-primary: #303133;
$text-regular: #606266;
$text-secondary: #909399;
$border-color: #DCDFE6;
$border-light: #E4E7ED;
$radius-sm: 6px;
$radius-md: 10px;
$radius-lg: 16px;
$shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
$shadow-md: 0 4px 12px rgba(0, 0, 0, 0.1);
$shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
$transition-fast: 0.15s ease;
$transition-base: 0.3s ease;
$header-height: 64px;
$max-width: 1200px;
$content-width: 800px;

.article-detail-page {
  max-width: $content-width;
  margin: 0 auto;
  padding: 32px 20px 60px;
  min-height: calc(100vh - #{$header-height});
  scroll-behavior: smooth;
}

.skeleton-container {
  padding: 20px 0;

  .skeleton-back-btn {
    margin-bottom: 24px;
  }

  .skeleton-author {
    display: flex;
    align-items: center;
    margin-bottom: 24px;
  }
}

.back-nav {
  margin-bottom: 28px;

  .back-btn {
    color: $text-secondary;
    font-size: 14px;
    padding: 6px 12px;
    transition: color $transition-fast;

    &:hover {
      color: $primary;
    }

    .el-icon {
      margin-right: 4px;
    }
  }
}

.article-header {
  margin-bottom: 24px;

  .category-badge {
    margin-bottom: 12px;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .article-title {
    font-size: 36px;
    font-weight: 700;
    line-height: 1.3;
    color: $text-primary;
    margin: 0 0 20px 0;
    word-break: break-word;
  }

  .author-section {
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    .author-avatar {
      flex-shrink: 0;
    }

    .author-info {
      margin-left: 12px;

      .author-name {
        display: block;
        font-size: 15px;
        font-weight: 600;
        color: $text-primary;
        line-height: 1.4;
      }

      .author-meta {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-top: 2px;

        .publish-date,
        .update-date {
          font-size: 13px;
          color: $text-secondary;
          display: flex;
          align-items: center;
          gap: 4px;

          .el-icon {
            font-size: 14px;
          }
        }
      }
    }
  }

  .stats-bar {
    display: flex;
    align-items: center;
    gap: 20px;

    .stat-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: $text-secondary;

      .el-icon {
        font-size: 15px;
      }

      span {
        font-weight: 500;
      }
    }
  }
}

.action-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 0;
  margin-bottom: 24px;
  border-top: 1px solid $border-light;
  border-bottom: 1px solid $border-light;

  .el-button {
    font-size: 14px;
    transition: all $transition-fast;

    &.is-active {
      &.el-button--primary {
        background: var(--el-color-primary-light-9, #ecf5ff);
        border-color: $primary;
        color: $primary;
      }

      &.el-button--warning {
        background: var(--el-color-warning-light-9, #fdf6ec);
        border-color: var(--el-color-warning);
        color: var(--el-color-warning);
      }
    }

    .el-icon {
      margin-right: 4px;
    }
  }
}

.cover-image {
  margin-bottom: 32px;
  border-radius: $radius-md;
  overflow: hidden;
  box-shadow: $shadow-sm;

  img {
    display: block;
    width: 100%;
    height: auto;
    max-height: 480px;
    object-fit: cover;
    transition: transform $transition-base;

    &:hover {
      transform: scale(1.01);
    }
  }
}

.article-content {
  color: $text-regular;
  font-size: 16px;
  line-height: 1.85;
  word-break: break-word;
  margin-bottom: 32px;

  :deep(h1) {
    font-size: 28px;
    font-weight: 700;
    color: $text-primary;
    margin: 32px 0 16px;
    line-height: 1.3;
    padding-bottom: 8px;
    border-bottom: 1px solid $border-light;
  }

  :deep(h2) {
    font-size: 24px;
    font-weight: 700;
    color: $text-primary;
    margin: 28px 0 14px;
    line-height: 1.3;
  }

  :deep(h3) {
    font-size: 20px;
    font-weight: 650;
    color: $text-primary;
    margin: 24px 0 12px;
    line-height: 1.3;
  }

  :deep(h4) {
    font-size: 18px;
    font-weight: 600;
    color: $text-primary;
    margin: 20px 0 10px;
    line-height: 1.3;
  }

  :deep(h5),
  :deep(h6) {
    font-size: 16px;
    font-weight: 600;
    color: $text-primary;
    margin: 16px 0 8px;
    line-height: 1.3;
  }

  :deep(p) {
    margin: 0 0 16px;
    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(a) {
    color: $primary;
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color $transition-fast;

    &:hover {
      border-bottom-color: $primary;
    }
  }

  :deep(strong) {
    font-weight: 650;
    color: $text-primary;
  }

  :deep(em) {
    font-style: italic;
  }

  :deep(blockquote) {
    margin: 18px 0;
    padding: 14px 20px;
    border-left: 4px solid $primary;
    background: lighten($bg-color, 1%);
    border-radius: 0 $radius-sm $radius-sm 0;
    color: lighten($text-regular, 5%);

    p {
      margin: 0;
    }

    blockquote {
      margin: 10px 0 0;
    }
  }

  :deep(ul),
  :deep(ol) {
    margin: 14px 0;
    padding-left: 24px;

    li {
      margin-bottom: 6px;
    }

    ul,
    ol {
      margin: 6px 0;
    }
  }

  :deep(code) {
    background: #f0f0f0;
    color: #e83e8c;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 0.9em;
    font-family: 'Fira Code', 'Cascadia Code', 'JetBrains Mono', 'Consolas', 'Monaco', monospace;
    white-space: nowrap;
  }

  :deep(pre) {
    background: #282c34;
    color: #abb2bf;
    padding: 20px 24px;
    border-radius: $radius-md;
    overflow-x: auto;
    margin: 18px 0;
    line-height: 1.6;
    font-size: 14px;
    position: relative;

    code {
      background: none;
      color: inherit;
      padding: 0;
      font-size: inherit;
      border-radius: 0;
      white-space: pre;
      font-family: 'Fira Code', 'Cascadia Code', 'JetBrains Mono', 'Consolas', 'Monaco', monospace;
    }
  }

  :deep(img) {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: $radius-sm;
    margin: 18px auto;
    box-shadow: $shadow-sm;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 18px 0;
    font-size: 14px;
    border-radius: $radius-sm;
    overflow: hidden;
    box-shadow: $shadow-sm;

    th,
    td {
      padding: 10px 14px;
      border: 1px solid $border-light;
      text-align: left;
    }

    th {
      background: lighten($bg-color, 1%);
      font-weight: 600;
      color: $text-primary;
    }

    tr:nth-child(even) {
      background: lighten($bg-color, 3%);
    }

    tr:hover {
      background: lighten($primary, 35%);
    }
  }

  :deep(hr) {
    border: none;
    border-top: 1px solid $border-light;
    margin: 28px 0;
  }

  :deep(.hljs-keyword),
  :deep(.hljs-selector-tag),
  :deep(.hljs-title),
  :deep(.hljs-section),
  :deep(.hljs-doctag),
  :deep(.hljs-name),
  :deep(.hljs-strong) {
    color: #c678dd;
  }

  :deep(.hljs-string),
  :deep(.hljs-title.class_),
  :deep(.hljs-type),
  :deep(.hljs-literal),
  :deep(.hljs-template-tag),
  :deep(.hljs-template-variable) {
    color: #98c379;
  }

  :deep(.hljs-comment),
  :deep(.hljs-quote),
  :deep(.hljs-deletion),
  :deep(.hljs-meta) {
    color: #5c6370;
    font-style: italic;
  }
}

.tags-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;

  .tag-item {
    cursor: pointer;
    transition: all $transition-fast;
    font-size: 12px;

    &:hover {
      background: $primary;
      color: #ffffff;
      border-color: $primary;
    }
  }
}

.section-divider {
  margin: 32px 0;
}

.related-section {
  margin-bottom: 8px;

  .section-title {
    font-size: 20px;
    font-weight: 650;
    color: $text-primary;
    margin: 0 0 18px 0;
  }

  .related-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 16px;

    .related-card {
      background: #ffffff;
      border: 1px solid $border-light;
      border-radius: $radius-md;
      overflow: hidden;
      cursor: pointer;
      transition: all $transition-base;
      box-shadow: $shadow-sm;

      &:hover {
        transform: translateY(-2px);
        box-shadow: $shadow-md;
        border-color: $primary-light;

        .related-card-title {
          color: $primary;
        }
      }

      .related-card-img {
        width: 100%;
        height: 140px;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform $transition-base;
        }

        &:hover img {
          transform: scale(1.05);
        }
      }

      .related-card-body {
        padding: 12px 14px;

        .related-card-title {
          font-size: 14px;
          font-weight: 600;
          color: $text-primary;
          margin: 0 0 8px 0;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color $transition-fast;
        }

        .related-card-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: $text-secondary;

          .related-card-author {
            font-weight: 500;
          }

          .related-card-views {
            display: flex;
            align-items: center;
            gap: 3px;

            .el-icon {
              font-size: 13px;
            }
          }
        }
      }
    }
  }
}

.comments-section {
  .section-title {
    font-size: 20px;
    font-weight: 650;
    color: $text-primary;
    margin: 0 0 20px 0;
    display: flex;
    align-items: center;
    gap: 8px;

    .comment-count-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 24px;
      padding: 0 6px;
      font-size: 12px;
      font-weight: 600;
      color: #ffffff;
      background: $primary;
      border-radius: 12px;
    }
  }

  .comment-form-wrapper {
    margin-bottom: 28px;

    .comment-form {
      display: flex;
      gap: 12px;

      .comment-form-avatar {
        flex-shrink: 0;
        padding-top: 2px;
      }

      .comment-form-input {
        flex: 1;
        min-width: 0;

        .reply-indicator {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 6px 12px;
          margin-bottom: 8px;
          background: var(--el-color-primary-light-9, #ecf5ff);
          border-radius: $radius-sm;
          font-size: 13px;
          color: $text-regular;

          strong {
            color: $primary;
          }
        }

        .comment-form-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 10px;

          .comment-hint {
            font-size: 12px;
            color: $text-secondary;
          }
        }
      }
    }

    .comment-login-hint {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 24px 0;
      color: $text-secondary;
      font-size: 14px;

      .el-icon {
        font-size: 18px;
      }

      a {
        color: $primary;
        text-decoration: none;
        font-weight: 500;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .comments-list {
    .comment-item {
      display: flex;
      gap: 10px;
      padding: 14px 0;
      position: relative;
      transition: background $transition-fast;

      &.comment-item--highlight {
        animation: comment-highlight 2s ease-out;
      }

      .comment-thread-line {
        position: absolute;
        left: 17px;
        top: 44px;
        bottom: 0;
        width: 2px;
        background: $border-light;
        border-radius: 1px;
      }

      &.comment-item--last {
        .comment-thread-line {
          bottom: auto;
          height: 20px;
        }
      }

      .comment-avatar-col {
        flex-shrink: 0;
        padding-top: 2px;
      }

      .comment-body {
        flex: 1;
        min-width: 0;

        .comment-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;

          .comment-username {
            font-size: 13px;
            font-weight: 600;
            color: $text-primary;
          }

          .author-badge {
            font-size: 11px;
            height: 18px;
            padding: 0 5px;
            line-height: 18px;
          }

          .comment-time {
            font-size: 12px;
            color: $text-secondary;
          }
        }

        .comment-content {
          font-size: 14px;
          color: $text-regular;
          line-height: 1.6;
          margin-bottom: 6px;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .comment-actions {
          display: flex;
          align-items: center;
          gap: 2px;
          font-size: 12px;

          .el-button {
            height: 26px;
            padding: 0 8px;
            font-size: 12px;
            color: $text-secondary;

            &:hover {
              color: $primary;
            }

            &--danger:hover {
              color: var(--el-color-danger);
            }

            .el-icon {
              font-size: 14px;
            }
          }
        }
      }
    }
  }

  .comments-empty {
    padding: 24px 0;
  }

  .comments-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px 0;
    color: $text-secondary;
    font-size: 14px;

    .el-icon {
      font-size: 18px;
    }
  }
}

@keyframes comment-highlight {
  0% {
    background-color: var(--el-color-primary-light-8, #d9ecff);
  }
  100% {
    background-color: transparent;
  }
}

.error-container {
  padding: 60px 20px;
}

.delete-dialog-body {
  text-align: center;

  .delete-warning-icon {
    font-size: 48px;
    color: var(--el-color-warning);
    margin-bottom: 12px;
  }

  p {
    margin: 0 0 8px;
    font-size: 15px;
    color: $text-regular;
  }

  .delete-dialog-note {
    font-size: 13px;
    color: $text-secondary;
    line-height: 1.5;
  }
}

.dark & {
  .article-detail-page {
    .article-header {
      .article-title {
        color: #e5e7eb;
      }

      .author-info {
        .author-name {
          color: #e5e7eb;
        }

        .author-meta {
          .publish-date,
          .update-date {
            color: #9ca3af;
          }
        }
      }

      .stats-bar {
        .stat-item {
          color: #9ca3af;
        }
      }
    }

    .action-bar {
      border-color: #374151;
    }

    .article-content {
      color: #d1d5db;

      :deep(h1),
      :deep(h2),
      :deep(h3),
      :deep(h4),
      :deep(h5),
      :deep(h6) {
        color: #f3f4f6;
      }

      :deep(h1) {
        border-color: #374151;
      }

      :deep(strong) {
        color: #f3f4f6;
      }

      :deep(blockquote) {
        background: #1f2937;
        border-left-color: $primary;
        color: #d1d5db;
      }

      :deep(code) {
        background: #1f2937;
        color: #f9a8d4;
      }

      :deep(pre) {
        background: #111827;
        color: #d1d5db;
      }

      :deep(table) {
        th {
          background: #1f2937;
          color: #f3f4f6;
        }

        th,
        td {
          border-color: #374151;
        }

        tr:nth-child(even) {
          background: #1a1f2e;
        }

        tr:hover {
          background: #1e2a3a;
        }
      }

      :deep(hr) {
        border-color: #374151;
      }
    }

    .related-section {
      .section-title {
        color: #e5e7eb;
      }

      .related-card {
        background: #1f2937;
        border-color: #374151;

        &:hover {
          border-color: $primary-light;
        }

        .related-card-body {
          .related-card-title {
            color: #e5e7eb;
          }

          .related-card-meta {
            color: #9ca3af;
          }
        }
      }
    }

    .comments-section {
      .section-title {
        color: #e5e7eb;
      }

      .comment-form-wrapper {
        .comment-form {
          .comment-form-input {
            .reply-indicator {
              background: #1a3a5c;
              color: #d1d5db;

              strong {
                color: $primary-light;
              }
            }

            .comment-form-actions {
              .comment-hint {
                color: #9ca3af;
              }
            }
          }
        }

        .comment-login-hint {
          color: #9ca3af;
        }
      }

      .comments-list {
        .comment-item {
          .comment-thread-line {
            background: #374151;
          }

          .comment-body {
            .comment-header {
              .comment-username {
                color: #e5e7eb;
              }

              .comment-time {
                color: #9ca3af;
              }
            }

            .comment-content {
              color: #d1d5db;
            }

            .comment-actions {
              .el-button {
                color: #9ca3af;

                &:hover {
                  color: $primary-light;
                }
              }
            }
          }
        }
      }

      .comments-loading {
        color: #9ca3af;
      }
    }

    .section-divider {
      border-color: #374151;
    }

    .delete-dialog-body {
      p {
        color: #d1d5db;
      }

      .delete-dialog-note {
        color: #9ca3af;
      }
    }
  }
}

@media (max-width: 768px) {
  .article-detail-page {
    padding: 20px 16px 40px;
  }

  .article-header {
    .article-title {
      font-size: 26px;
    }
  }

  .action-bar {
    gap: 6px;

    .el-button {
      font-size: 13px;
      padding: 7px 14px;
    }
  }

  .cover-image {
    margin-left: -16px;
    margin-right: -16px;
    border-radius: 0;

    img {
      max-height: 280px;
    }
  }

  .article-content {
    font-size: 15px;

    :deep(h1) { font-size: 24px; }
    :deep(h2) { font-size: 20px; }
    :deep(h3) { font-size: 18px; }
    :deep(pre) {
      padding: 14px 16px;
      font-size: 13px;
      margin-left: -16px;
      margin-right: -16px;
      border-radius: 0;
    }
  }

  .related-section {
    .related-grid {
      grid-template-columns: 1fr;
    }
  }

  .comments-section {
    .comment-form-wrapper {
      .comment-form {
        flex-direction: column;
        gap: 8px;

        .comment-form-avatar {
          display: none;
        }
      }
    }

    .comments-list {
      .comment-item {
        .comment-thread-line {
          left: 12px;
        }
      }
    }
  }
}
</style>
