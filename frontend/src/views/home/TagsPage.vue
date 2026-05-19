<template>
  <div class="tags-page">
    <!-- Page Header -->
    <section class="page-hero">
      <div class="hero-content">
        <h1 class="hero-title">标签</h1>
        <p class="hero-subtitle">按标签浏览内容。点击任意标签探索相关文章。</p>
        <div class="hero-stats" v-if="!loading && tags.length > 0">
          <span class="stat-badge">{{ tags.length }} 个标签</span>
          <span class="stat-badge">{{ totalArticles }} 篇文章</span>
        </div>
      </div>
      <div class="hero-decoration">
        <div class="hero-shape shape-1"></div>
        <div class="hero-shape shape-2"></div>
        <div class="hero-shape shape-3"></div>
      </div>
    </section>

    <!-- Skeleton Loading -->
    <div v-if="loading" class="tag-cloud-container">
      <div class="tag-cloud">
        <span v-for="n in 24" :key="n" class="tag-item skeleton">
          <span class="skeleton-text" :style="{ width: `${40 + Math.floor(Math.random() * 60)}px` }">&nbsp;</span>
        </span>
      </div>
    </div>

    <!-- Tag Cloud -->
    <div v-else-if="tags.length > 0" class="tag-cloud-container">
      <transition-group name="tag-fade" appear>
        <button
          v-for="(tag, index) in sortedTags"
          :key="tag.id"
          class="tag-item"
          :class="{ active: activeTagId === String(tag.id) }"
          :style="{
            '--tag-color': tag.color || '#409EFF',
            fontSize: getTagFontSize(tag.article_count),
            fontWeight: getTagWeight(tag.article_count),
            padding: getTagPadding(tag.article_count),
            transitionDelay: `${index * 30}ms`
          }"
          @click="goToTag(tag.id)"
        >
          <span class="tag-dot" :style="{ background: tag.color || '#409EFF' }"></span>
          {{ tag.name }}
          <sup class="tag-sup">{{ tag.article_count || 0 }}</sup>
        </button>
      </transition-group>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <el-icon :size="56" color="#ccc"><PriceTag /></el-icon>
      <h3>暂无标签</h3>
      <p>文章发布后，标签将显示在此处。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getTags } from '@/api/tag'

const router = useRouter()
const tags = ref([])
const loading = ref(false)
const activeTagId = ref('')

// Sort tags by article count descending
const sortedTags = computed(() => {
  return [...tags.value].sort((a, b) => (b.article_count || 0) - (a.article_count || 0))
})

const totalArticles = computed(() => {
  return tags.value.reduce((sum, t) => sum + (t.article_count || 0), 0)
})

// Scale helpers based on article_count relative to max
const maxCount = computed(() => {
  return Math.max(...tags.value.map(t => t.article_count || 0), 1)
})

function getScale(count) {
  return (count || 0) / maxCount.value
}

function getTagFontSize(count) {
  const s = getScale(count)
  if (s > 0.85) return '1.25rem'
  if (s > 0.6) return '1.1rem'
  if (s > 0.4) return '0.95rem'
  if (s > 0.2) return '0.85rem'
  return '0.78rem'
}

function getTagWeight(count) {
  const s = getScale(count)
  if (s > 0.7) return '700'
  if (s > 0.4) return '600'
  return '500'
}

function getTagPadding(count) {
  const s = getScale(count)
  if (s > 0.7) return '8px 20px'
  if (s > 0.4) return '7px 16px'
  return '5px 12px'
}

function goToTag(id) {
  activeTagId.value = String(id)
  router.push({ name: 'Home', query: { tagId: id } })
}

async function fetchTags() {
  loading.value = true
  try {
    const res = await getTags()
    const data = res.data || res
    tags.value = Array.isArray(data) ? data : []
  } catch (err) {
    console.error('Failed to fetch tags:', err)
    tags.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTags()
})
</script>

<style lang="scss" scoped>
.tags-page {
  max-width: $max-width;
  margin: 0 auto;
  padding: 0 $spacing-lg;
  padding-bottom: $spacing-2xl;
}

// ==================== PAGE HERO ====================
.page-hero {
  position: relative;
  margin: $spacing-lg 0 $spacing-2xl;
  padding: 48px;
  border-radius: $radius-lg;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  overflow: hidden;

  .dark & {
    background: linear-gradient(135deg, #4a1942 0%, #7c2d3f 50%, #8b1e3f 100%);
  }
}

.hero-content {
  position: relative;
  z-index: 2;
}

.hero-title {
  font-size: 2.2rem;
  font-weight: 800;
  color: #fff;
  margin: 0 0 $spacing-sm;
  letter-spacing: -0.5px;
}

.hero-subtitle {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.85);
  margin: 0 0 $spacing-lg;
  line-height: 1.6;
}

.hero-stats {
  display: flex;
  gap: $spacing-md;
}

.stat-badge {
  padding: 6px 18px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 600;
}

.hero-decoration {
  position: absolute;
  top: 0;
  right: 0;
  width: 45%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.hero-shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);

  &.shape-1 {
    width: 220px;
    height: 220px;
    top: -50px;
    right: -30px;
  }

  &.shape-2 {
    width: 150px;
    height: 150px;
    bottom: -20px;
    right: 80px;
  }

  &.shape-3 {
    width: 80px;
    height: 80px;
    top: 50%;
    right: 200px;
  }
}

// ==================== TAG CLOUD ====================
.tag-cloud-container {
  display: flex;
  justify-content: center;
  padding: $spacing-lg 0;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-sm;
  justify-content: center;
  align-items: center;
  max-width: 900px;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid $border-color;
  border-radius: 24px;
  background: #fff;
  color: $text-regular;
  cursor: pointer;
  transition: all $transition-base;
  white-space: nowrap;
  position: relative;

  .dark & {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  &:hover {
    border-color: var(--tag-color);
    color: #fff;
    background: var(--tag-color);
    transform: translateY(-3px);
    box-shadow: 0 6px 20px color-mix(in srgb, var(--tag-color) 35%, transparent);

    .tag-dot {
      background: #fff;
    }

    .tag-sup {
      color: rgba(255, 255, 255, 0.8);
    }
  }

  &.active {
    background: var(--tag-color);
    border-color: var(--tag-color);
    color: #fff;
    box-shadow: 0 4px 16px color-mix(in srgb, var(--tag-color) 40%, transparent);

    .tag-dot {
      background: #fff;
    }

    .tag-sup {
      color: rgba(255, 255, 255, 0.8);
    }
  }

  // Skeleton overrides
  &.skeleton {
    pointer-events: none;
    border-color: transparent;
    background: transparent !important;
  }
}

.tag-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  transition: background $transition-fast;
}

.tag-sup {
  font-size: 0.65em;
  color: $text-secondary;
  transition: color $transition-fast;

  .dark & {
    color: #64748b;
  }
}

// ==================== SKELETON ====================
.skeleton-text {
  display: inline-block;
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;

  .dark & {
    background: linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%);
    background-size: 200% 100%;
  }
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

// ==================== EMPTY STATE ====================
.empty-state {
  text-align: center;
  padding: 72px $spacing-lg;

  h3 {
    font-size: 1.1rem;
    color: $text-regular;
    margin: $spacing-md 0 $spacing-sm;

    .dark & {
      color: #94a3b8;
    }
  }

  p {
    color: $text-secondary;
    font-size: 0.9rem;

    .dark & {
      color: #64748b;
    }
  }
}

// ==================== TRANSITIONS ====================
.tag-fade-enter-active {
  transition: all 0.35s ease;
}

.tag-fade-leave-active {
  transition: all 0.2s ease;
}

.tag-fade-enter-from {
  opacity: 0;
  transform: scale(0.85) translateY(8px);
}

.tag-fade-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.tag-fade-move {
  transition: transform 0.35s ease;
}

// ==================== RESPONSIVE ====================
@media (max-width: 768px) {
  .tags-page {
    padding: 0 $spacing-md;
    padding-bottom: $spacing-xl;
  }

  .page-hero {
    padding: 28px 20px;
    margin: $spacing-md 0 $spacing-xl;
  }

  .hero-title {
    font-size: 1.5rem;
  }

  .hero-decoration {
    display: none;
  }

  .hero-stats {
    flex-wrap: wrap;
  }

  .tag-cloud {
    gap: 8px;
  }
}
</style>
