<template>
  <div class="article-card card" @click="$router.push(`/article/${article.id}`)">
    <div class="card-cover" v-if="article.cover_image">
      <img :src="article.cover_image" :alt="article.title" loading="lazy" />
    </div>
    <div class="card-body">
      <div class="card-meta">
        <span class="category-tag" v-if="article.category_name" :style="{ background: article.category_color || '#409EFF' }">
          {{ article.category_name }}
        </span>
        <span class="time">{{ formatDate(article.published_at || article.created_at) }}</span>
      </div>
      <h3 class="card-title">{{ article.title }}</h3>
      <p class="card-summary">{{ article.summary || 'No summary...' }}</p>
      <div class="card-footer">
        <div class="author">
          <el-avatar :size="26" :src="article.author_avatar">
            {{ article.author_name?.charAt(0) }}
          </el-avatar>
          <span>{{ article.author_name }}</span>
        </div>
        <div class="stats">
          <span><el-icon><View /></el-icon> {{ article.view_count || 0 }}</span>
          <span><el-icon><ChatDotRound /></el-icon> {{ article.comment_count || 0 }}</span>
          <span><el-icon><Star /></el-icon> {{ article.like_count || 0 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  article: { type: Object, required: true }
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const mins = Math.floor(diff / (1000 * 60))
      return mins <= 1 ? 'Just now' : `${mins}m ago`
    }
    return `${hours}h ago`
  }
  if (days < 7) return `${days}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
</script>

<style lang="scss" scoped>
.article-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.card-cover {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #f0f2f5;
  .dark & { background: #1e293b; }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s ease;
  }

  .article-card:hover & img {
    transform: scale(1.06);
  }
}

.card-body {
  padding: $spacing-lg;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  margin-bottom: $spacing-sm;
}

.category-tag {
  padding: 2px 10px;
  border-radius: 20px;
  color: #fff;
  font-size: $font-size-xs;
  font-weight: 500;
}

.time {
  color: $text-secondary;
  font-size: $font-size-xs;
}

.card-title {
  font-size: $font-size-lg;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-sm;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  .dark & { color: #e5e7eb; }
}

.card-summary {
  color: $text-secondary;
  font-size: $font-size-sm;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
  margin-bottom: $spacing-md;
  .dark & { color: #9ca3af; }
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.author {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  font-size: $font-size-sm;
  color: $text-regular;
  .dark & { color: #9ca3af; }
}

.stats {
  display: flex;
  gap: $spacing-md;
  color: $text-secondary;
  font-size: $font-size-xs;

  span {
    display: flex;
    align-items: center;
    gap: 3px;
  }
}
</style>
