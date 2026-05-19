<template>
  <div class="comment-section">
    <h3 class="comment-title">
      评论 <span class="count">{{ total }}</span>
    </h3>

    <!-- Comment form -->
    <div class="comment-form" v-if="userStore.isLoggedIn">
      <div class="form-header">
        <el-avatar :size="36" :src="userStore.user?.avatar">
          {{ userStore.user?.username?.charAt(0)?.toUpperCase() }}
        </el-avatar>
        <span class="form-label">{{ replyTo ? `回复给 @${replyTo.username}` : '发表评论' }}</span>
        <el-button v-if="replyTo" text size="small" type="info" @click="cancelReply">取消</el-button>
      </div>
      <el-input
        v-model="commentText"
        type="textarea"
        :rows="3"
        placeholder="写下您的想法..."
        maxlength="1000"
        show-word-limit
      />
      <div class="form-actions">
        <el-button type="primary" :loading="submitting" @click="submitComment" :disabled="!commentText.trim()">
          {{ replyTo ? '回复' : '提交' }}
        </el-button>
      </div>
    </div>
    <div class="comment-form" v-else>
      <p class="login-hint">
        <router-link to="/login">登录</router-link> 后发表评论
      </p>
    </div>

    <!-- Comments list -->
    <div class="comments-list" v-loading="loading">
      <template v-if="comments.length > 0">
        <div v-for="comment in comments" :key="comment.id" class="comment-item">
          <div class="comment-avatar">
            <el-avatar :size="40" :src="comment.avatar">
              {{ comment.username?.charAt(0)?.toUpperCase() }}
            </el-avatar>
          </div>
          <div class="comment-body">
            <div class="comment-meta">
              <span class="comment-author">{{ comment.username }}</span>
              <span class="comment-time">{{ formatTime(comment.created_at) }}</span>
            </div>
            <div class="comment-content">{{ comment.content }}</div>
            <div class="comment-actions">
              <span class="action-btn" @click="handleLikeComment(comment)">
                <el-icon :class="{ liked: comment.is_liked }">
                  <Star v-if="comment.is_liked" /><StarFilled v-else />
                </el-icon>
                {{ comment.like_count || '' }}
              </span>
              <span class="action-btn" @click="handleReply(comment)" v-if="userStore.isLoggedIn">
                <el-icon><ChatDotRound /></el-icon> 回复
              </span>
              <span class="action-btn delete" v-if="canDelete(comment)" @click="handleDeleteComment(comment)">
                <el-icon><Delete /></el-icon>
              </span>
            </div>

            <!-- Reply form inline -->
            <div v-if="replyTarget === comment.id" class="reply-form">
              <el-input
                v-model="replyText"
                type="textarea"
                :rows="2"
                :placeholder="`回复给 @${comment.username}...`"
              />
              <div class="reply-actions">
                <el-button text size="small" @click="cancelReply">取消</el-button>
                <el-button type="primary" size="small" :loading="submitting" @click="submitReply(comment)">
                  回复
                </el-button>
              </div>
            </div>

            <!-- Nested replies -->
            <div v-if="comment.replies && comment.replies.length > 0" class="replies">
              <div v-for="reply in comment.replies" :key="reply.id" class="reply-item">
                <el-avatar :size="32" :src="reply.avatar" class="reply-avatar">
                  {{ reply.username?.charAt(0)?.toUpperCase() }}
                </el-avatar>
                <div class="reply-body">
                  <div class="reply-meta">
                    <span class="reply-author">{{ reply.username }}</span>
                    <span v-if="reply.reply_to_username" class="reply-to">
                      <el-icon><DArrowRight /></el-icon> @{{ reply.reply_to_username }}
                    </span>
                    <span class="reply-time">{{ formatTime(reply.created_at) }}</span>
                  </div>
                  <div class="reply-content">{{ reply.content }}</div>
                  <div class="reply-actions">
                    <span class="action-btn" @click="handleLikeComment(reply)">
                      <el-icon :size="14"><Star /></el-icon>
                      {{ reply.like_count || '' }}
                    </span>
                    <span class="action-btn" @click="handleReplyTo(reply, comment)" v-if="userStore.isLoggedIn">
                      回复
                    </span>
                    <span class="action-btn delete" v-if="canDelete(reply)" @click="handleDeleteComment(reply)">
                      <el-icon :size="14"><Delete /></el-icon>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
      <el-empty v-else-if="!loading" description="暂无评论" />

      <div class="pagination-wrap" v-if="total > pageSize">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          small
          background
          @current-change="fetchComments"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getComments, createComment, deleteComment, likeComment } from '@/api/comment'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  articleId: { type: [String, Number], required: true }
})

const userStore = useUserStore()

const comments = ref([])
const total = ref(0)
const loading = ref(false)
const submitting = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const commentText = ref('')
const replyTo = ref(null)
const replyTarget = ref(null)
const replyText = ref('')

async function fetchComments() {
  loading.value = true
  try {
    const res = await getComments(props.articleId, {
      page: currentPage.value,
      pageSize: pageSize.value
    })
    comments.value = res.data.list || []
    total.value = res.data.pagination?.total || 0
  } catch (e) { /* handled by interceptor */ }
  finally { loading.value = false }
}

async function submitComment() {
  if (!commentText.value.trim()) return
  submitting.value = true
  try {
    await createComment(props.articleId, {
      content: commentText.value,
      parent_id: replyTo.value ? replyTo.value.id : null,
      reply_to_uid: replyTo.value ? replyTo.value.user_id : null
    })
    commentText.value = ''
    replyTo.value = null
    replyTarget.value = null
    ElMessage.success('评论已发表')
    await fetchComments()
  } catch (e) { /* handled */ }
  finally { submitting.value = false }
}

function handleReply(comment) {
  replyTo.value = { id: comment.id, username: comment.username, user_id: comment.user_id }
  replyTarget.value = comment.id
  replyText.value = ''
}

function handleReplyTo(reply, parentComment) {
  replyTo.value = { id: parentComment.id, username: reply.username, user_id: reply.user_id }
  replyTarget.value = parentComment.id
  replyText.value = `@${reply.username} `
}

function cancelReply() {
  replyTo.value = null
  replyTarget.value = null
  replyText.value = ''
}

async function submitReply(parentComment) {
  if (!replyText.value.trim()) return
  submitting.value = true
  try {
    const replyToUid = replyTo.value?.user_id
    await createComment(props.articleId, {
      content: replyText.value,
      parent_id: parentComment.id,
      reply_to_uid: replyToUid
    })
    replyText.value = ''
    replyTo.value = null
    replyTarget.value = null
    ElMessage.success('回复已发表')
    await fetchComments()
  } catch (e) { /* handled */ }
  finally { submitting.value = false }
}

async function handleDeleteComment(comment) {
  try {
    await ElMessageBox.confirm('删除此评论？', '确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
    await deleteComment(comment.id)
    ElMessage.success('评论已删除')
    await fetchComments()
  } catch (e) { /* cancelled or error */ }
}

async function handleLikeComment(comment) {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  try {
    await likeComment(comment.id)
    await fetchComments()
  } catch (e) { /* handled */ }
}

function canDelete(comment) {
  return userStore.user && (userStore.user.id === comment.user_id || userStore.user.role === 'admin')
}

function formatTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins}分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}天前`
  return d.toLocaleDateString()
}

onMounted(fetchComments)
</script>

<style lang="scss" scoped>
.comment-section {
  margin-top: $spacing-2xl;
}

.comment-title {
  font-size: $font-size-xl;
  font-weight: 600;
  margin-bottom: $spacing-lg;
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  .dark & { color: #e5e7eb; }

  .count {
    font-size: $font-size-sm;
    color: $text-secondary;
    font-weight: 400;
  }
}

.comment-form {
  margin-bottom: $spacing-lg;
  padding: $spacing-lg;
  background: #fff;
  border-radius: $radius-lg;
  box-shadow: $shadow-sm;
  .dark & { background: #1e293b; }

  .form-header {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    margin-bottom: $spacing-md;
  }

  .form-label {
    font-size: $font-size-base;
    color: $text-regular;
    flex: 1;
    .dark & { color: #9ca3af; }
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: $spacing-sm;
  }
}

.login-hint {
  text-align: center;
  padding: $spacing-lg;
  color: $text-secondary;
  a { font-weight: 500; }
}

.comment-item {
  display: flex;
  gap: $spacing-md;
  padding: $spacing-lg 0;
  border-bottom: 1px solid $border-light;
  .dark & { border-color: rgba(255,255,255,0.06); }

  &:last-child { border-bottom: none; }
}

.comment-avatar { flex-shrink: 0; }

.comment-body { flex: 1; min-width: 0; }

.comment-meta {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  margin-bottom: 4px;
}

.comment-author {
  font-weight: 600;
  font-size: $font-size-base;
  color: $text-primary;
  .dark & { color: #e5e7eb; }
}

.comment-time {
  color: $text-placeholder;
  font-size: $font-size-xs;
}

.comment-content {
  color: $text-regular;
  font-size: $font-size-base;
  line-height: 1.7;
  margin-bottom: $spacing-sm;
  word-break: break-word;
  .dark & { color: #d1d5db; }
}

.comment-actions {
  display: flex;
  gap: $spacing-md;

  .action-btn {
    display: flex;
    align-items: center;
    gap: 3px;
    font-size: $font-size-xs;
    color: $text-secondary;
    cursor: pointer;
    transition: color $transition-fast;

    &:hover { color: $primary; }
    &.delete:hover { color: $danger; }
    .liked { color: #f59e0b; }
  }
}

.reply-form {
  margin-top: $spacing-sm;
  .reply-actions {
    display: flex;
    justify-content: flex-end;
    gap: $spacing-sm;
    margin-top: $spacing-xs;
  }
}

.replies {
  margin-top: $spacing-md;
  padding-left: $spacing-lg;
  border-left: 2px solid $border-light;
  .dark & { border-color: rgba(255,255,255,0.08); }
}

.reply-item {
  display: flex;
  gap: $spacing-sm;
  padding: $spacing-sm 0;

  &:not(:last-child) {
    border-bottom: 1px dashed $border-light;
    .dark & { border-color: rgba(255,255,255,0.04); }
  }
}

.reply-avatar { flex-shrink: 0; }
.reply-body { flex: 1; min-width: 0; }

.reply-meta {
  font-size: $font-size-sm;
  margin-bottom: 2px;

  .reply-author {
    font-weight: 600;
    color: $text-primary;
    .dark & { color: #e5e7eb; }
  }

  .reply-to {
    color: $text-secondary;
    margin: 0 4px;
  }

  .reply-time {
    color: $text-placeholder;
    font-size: $font-size-xs;
    margin-left: $spacing-sm;
  }
}

.reply-content {
  font-size: $font-size-sm;
  color: $text-regular;
  line-height: 1.6;
  margin-bottom: 4px;
  .dark & { color: #d1d5db; }
}

.reply-actions {
  display: flex;
  gap: $spacing-md;
  .action-btn {
    font-size: $font-size-xs;
    color: $text-secondary;
    cursor: pointer;
    &:hover { color: $primary; }
    &.delete:hover { color: $danger; }
  }
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: $spacing-lg;
}
</style>
