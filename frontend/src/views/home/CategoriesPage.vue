<template>
  <div class="categories-page">
    <!-- Page Header -->
    <section class="page-hero">
      <div class="hero-content">
        <h1 class="hero-title">文章分类</h1>
        <p class="hero-subtitle">按分类浏览文章。发现您感兴趣的内容。</p>
      </div>
      <div class="hero-decoration">
        <div class="hero-shape shape-1"></div>
        <div class="hero-shape shape-2"></div>
      </div>
    </section>

    <!-- Skeleton Loading State -->
    <div v-if="loading" class="categories-grid">
      <div v-for="n in 8" :key="n" class="category-card skeleton">
        <div class="card-accent skeleton-block"></div>
        <div class="card-content">
          <div class="skeleton-text" style="width: 60%; height: 18px; margin-bottom: 12px;">&nbsp;</div>
          <div class="skeleton-text" style="width: 90%; height: 13px; margin-bottom: 6px;">&nbsp;</div>
          <div class="skeleton-text" style="width: 70%; height: 13px; margin-bottom: 16px;">&nbsp;</div>
          <div class="skeleton-text small" style="width: 40%;">&nbsp;</div>
        </div>
      </div>
    </div>

    <!-- Categories Grid -->
    <div v-else-if="categories.length > 0" class="categories-grid">
      <transition-group name="card-fade" appear>
        <div
          v-for="(cat, index) in categories"
          :key="cat.id"
          class="category-card"
          :style="{
            '--accent-color': cat.color || '#409EFF',
            transitionDelay: `${index * 50}ms`
          }"
          @click="goToCategory(cat.id)"
        >
          <div class="card-accent" :style="{ background: cat.color || '#409EFF' }"></div>
          <div class="card-content">
            <div class="card-icon-wrapper" :style="{ background: hexToRgba(cat.color || '#409EFF', 0.12) }">
              <el-icon :size="22" :color="cat.color || '#409EFF'">
                <component :is="getCategoryIcon(index)" />
              </el-icon>
            </div>
            <h3 class="card-name">{{ cat.name }}</h3>
            <p class="card-desc">{{ cat.description || '探索此分类下的文章' }}</p>
            <div class="card-footer">
              <span class="card-count" :style="{ color: cat.color || '#409EFF' }">
                {{ cat.article_count || 0 }} 篇文章
              </span>
              <span class="card-arrow" :style="{ color: cat.color || '#409EFF' }">
                <el-icon><ArrowRight /></el-icon>
              </span>
            </div>
          </div>
        </div>
      </transition-group>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <el-icon :size="56" color="#ccc"><FolderOpened /></el-icon>
      <h3>暂无分类</h3>
      <p>请稍后回来查看新的分类。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCategories } from '@/api/category'

const router = useRouter()
const categories = ref([])
const loading = ref(false)

// Icon pool for category cards
const iconPool = [
  'Reading',
  'Notebook',
  'Monitor',
  'Picture',
  'Promotion',
  'TrendCharts',
  'Coffee',
  'Compass',
  'MagicStick',
  'Star',
  'Connection',
  'Cpu',
  'Sunny',
  'Sunrise',
  'Bicycle',
  'Van'
]

function getCategoryIcon(index) {
  return iconPool[index % iconPool.length]
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function goToCategory(id) {
  router.push({ name: 'Home', query: { categoryId: id } })
}

async function fetchCategories() {
  loading.value = true
  try {
    const res = await getCategories()
    const data = res.data || res
    categories.value = Array.isArray(data) ? data : []
  } catch (err) {
    console.error('Failed to fetch categories:', err)
    categories.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCategories()
})
</script>

<style lang="scss" scoped>
.categories-page {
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;

  .dark & {
    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%);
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
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  line-height: 1.6;
}

.hero-decoration {
  position: absolute;
  top: 0;
  right: 0;
  width: 40%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.hero-shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);

  &.shape-1 {
    width: 200px;
    height: 200px;
    top: -40px;
    right: -20px;
  }

  &.shape-2 {
    width: 140px;
    height: 140px;
    bottom: -30px;
    right: 100px;
  }
}

// ==================== CATEGORIES GRID ====================
.categories-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $spacing-xl;
}

.category-card {
  position: relative;
  background: #fff;
  border-radius: $radius-md;
  overflow: hidden;
  cursor: pointer;
  box-shadow: $shadow-sm;
  transition: all $transition-base;

  .dark & {
    background: #1e293b;
  }

  &:hover {
    transform: translateY(-6px);
    box-shadow: $shadow-lg;

    .card-arrow {
      transform: translateX(4px);
    }

    .card-icon-wrapper {
      transform: scale(1.08);
    }
  }
}

.card-accent {
  height: 4px;
  width: 100%;
}

.card-content {
  padding: $spacing-xl $spacing-lg $spacing-lg;
}

.card-icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: $radius-sm;
  margin-bottom: $spacing-md;
  transition: transform $transition-base;
}

.card-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: $text-primary;
  margin: 0 0 $spacing-sm;

  .dark & {
    color: #e5e7eb;
  }
}

.card-desc {
  font-size: 0.85rem;
  color: $text-secondary;
  line-height: 1.5;
  margin: 0 0 $spacing-lg;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  .dark & {
    color: #64748b;
  }
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-count {
  font-size: 0.82rem;
  font-weight: 600;
}

.card-arrow {
  display: flex;
  align-items: center;
  transition: transform $transition-fast;
}

// ==================== SKELETON ====================
.skeleton-block {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;

  .dark & {
    background: linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%);
    background-size: 200% 100%;
  }
}

.skeleton-text {
  display: inline-block;
  border-radius: 4px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;

  .dark & {
    background: linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%);
    background-size: 200% 100%;
  }

  &.small {
    height: 11px;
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
.card-fade-enter-active {
  transition: all 0.4s ease;
}

.card-fade-leave-active {
  transition: all 0.2s ease;
}

.card-fade-enter-from {
  opacity: 0;
  transform: translateY(16px);
}

.card-fade-leave-to {
  opacity: 0;
}

.card-fade-move {
  transition: transform 0.4s ease;
}

// ==================== RESPONSIVE ====================
@media (max-width: 1200px) {
  .categories-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .page-hero {
    padding: 36px 28px;
  }

  .hero-title {
    font-size: 1.8rem;
  }
}

@media (max-width: 640px) {
  .categories-page {
    padding: 0 $spacing-md;
    padding-bottom: $spacing-xl;
  }

  .categories-grid {
    grid-template-columns: 1fr;
    gap: $spacing-md;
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
}
</style>
