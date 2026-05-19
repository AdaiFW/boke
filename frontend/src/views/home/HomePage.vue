<template>
  <div class="home-page">
    <!-- Hero Banner -->
    <section class="hero-banner">
      <div class="hero-content">
        <h1 class="hero-title">发现精彩内容</h1>
        <p class="hero-subtitle">探索来自全球开发者的文章、教程与洞见</p>
        <div class="hero-search">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索文章..."
            size="large"
            :prefix-icon="Search"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
            class="hero-search-input"
          />
        </div>
      </div>
      <div class="hero-decoration">
        <div class="hero-shape shape-1"></div>
        <div class="hero-shape shape-2"></div>
        <div class="hero-shape shape-3"></div>
      </div>
    </section>

    <!-- Hot Articles Row -->
    <section v-if="hotArticles.length > 0" class="hot-section">
      <div class="section-header">
        <h2 class="section-title">
          <el-icon color="$primary"><TrendCharts /></el-icon>
          热门推荐
        </h2>
      </div>
      <div class="hot-scroll-wrapper">
        <div class="hot-scroll">
          <div
            v-for="(article, index) in hotArticles"
            :key="article.id"
            class="hot-card"
            :style="{ animationDelay: `${index * 50}ms` }"
            @click="$router.push(`/article/${article.id}`)"
          >
            <div class="hot-card-badge">
              <span class="hot-rank">#{{ index + 1 }}</span>
            </div>
            <div class="hot-card-cover" v-if="article.cover_image">
              <img :src="article.cover_image" :alt="article.title" loading="lazy" />
            </div>
            <div class="hot-card-body">
              <span
                v-if="article.category_name"
                class="hot-category"
                :style="{ background: article.category_color || '#409EFF' }"
              >
                {{ article.category_name }}
              </span>
              <h3 class="hot-card-title">{{ article.title }}</h3>
              <div class="hot-card-stats">
                <span><el-icon><View /></el-icon> {{ formatCount(article.view_count) }}</span>
                <span><el-icon><Star /></el-icon> {{ formatCount(article.like_count) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Skeleton for Hot Articles -->
    <section v-if="hotLoading" class="hot-section">
      <div class="section-header">
        <h2 class="section-title skeleton-text" style="width: 180px;">&nbsp;</h2>
      </div>
      <div class="hot-scroll-wrapper">
        <div class="hot-scroll">
          <div v-for="n in 4" :key="n" class="hot-card skeleton">
            <div class="hot-card-cover skeleton-block"></div>
            <div class="hot-card-body">
              <span class="skeleton-text" style="width: 60px;">&nbsp;</span>
              <h3 class="skeleton-text" style="width: 90%;">&nbsp;</h3>
              <div class="skeleton-text" style="width: 40%;">&nbsp;</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Category Filter Tabs -->
    <section class="filter-section">
      <div class="category-tabs-wrapper">
        <div class="category-tabs">
          <button
            class="category-tab"
            :class="{ active: activeCategory === '' }"
            @click="selectCategory('')"
          >
            <el-icon><Grid /></el-icon>
            <span>全部</span>
          </button>
          <button
            v-for="cat in categories"
            :key="cat.id"
            class="category-tab"
            :class="{ active: activeCategory === String(cat.id) }"
            :style="{ '--cat-color': cat.color || '#409EFF' }"
            @click="selectCategory(String(cat.id))"
          >
            <span class="cat-dot" :style="{ background: cat.color || '#409EFF' }"></span>
            <span>{{ cat.name }}</span>
          </button>
        </div>
      </div>

      <div class="filter-actions">
        <div class="sort-toggle">
          <button
            class="sort-btn"
            :class="{ active: currentSort === 'latest' }"
            @click="setSort('latest')"
          >
            <el-icon><Timer /></el-icon>
            最新
          </button>
          <button
            class="sort-btn"
            :class="{ active: currentSort === 'hot' }"
            @click="setSort('hot')"
          >
            <el-icon><TrendCharts /></el-icon>
            最热
          </button>
        </div>
        <el-tag
          v-if="activeTagName"
          closable
          size="large"
          type="info"
          @close="clearTagFilter"
          class="active-filter-tag"
        >
          #{{ activeTagName }}
        </el-tag>
      </div>
    </section>

    <!-- Article Grid -->
    <section class="article-section">
      <!-- Skeleton Loading -->
      <div v-if="loading" class="article-grid">
        <div v-for="n in 6" :key="n" class="skeleton-card">
          <div class="skeleton-cover skeleton-block"></div>
          <div class="skeleton-body">
            <div class="skeleton-meta">
              <span class="skeleton-text small" style="width: 50px;">&nbsp;</span>
              <span class="skeleton-text small" style="width: 40px;">&nbsp;</span>
            </div>
            <div class="skeleton-text" style="width: 90%; margin-bottom: 8px;">&nbsp;</div>
            <div class="skeleton-text" style="width: 100%; margin-bottom: 4px;">&nbsp;</div>
            <div class="skeleton-text" style="width: 60%; margin-bottom: 16px;">&nbsp;</div>
            <div class="skeleton-footer">
              <div class="skeleton-text small" style="width: 40%;">&nbsp;</div>
              <div class="skeleton-text small" style="width: 30%;">&nbsp;</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Article Cards -->
      <div v-else-if="articles.length > 0" class="article-grid">
        <transition-group name="card-fade" appear>
          <ArticleCard
            v-for="(article, index) in articles"
            :key="article.id"
            :article="article"
            :style="{ transitionDelay: `${index * 40}ms` }"
          />
        </transition-group>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <el-icon :size="64" color="#ccc"><Document /></el-icon>
        <h3>暂无文章</h3>
        <p>请调整搜索条件或筛选器查找您需要的内容。</p>
        <el-button type="primary" @click="resetFilters">重置筛选</el-button>
      </div>

      <!-- Pagination -->
      <div v-if="total > 0" class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          :pager-count="5"
          background
          layout="prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </section>

    <!-- Tag Cloud Section -->
    <section v-if="tags.length > 0" class="tag-section">
      <div class="section-header">
        <h2 class="section-title">
          <el-icon color="$primary"><Collection /></el-icon>
          标签探索
        </h2>
      </div>
      <div class="tag-cloud">
        <button
          v-for="tag in tags"
          :key="tag.id"
          class="tag-badge"
          :class="{ active: activeTag === String(tag.id) }"
          :style="{
            '--tag-color': tag.color || '#409EFF',
            fontSize: getTagSize(tag.article_count)
          }"
          @click="selectTag(String(tag.id))"
        >
          {{ tag.name }}
          <span class="tag-count">{{ tag.article_count }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { getArticles, getHotArticles } from '@/api/article'
import { getCategories } from '@/api/category'
import { getTags } from '@/api/tag'
import ArticleCard from '@/components/article/ArticleCard.vue'

const router = useRouter()
const route = useRoute()

// State
const articles = ref([])
const hotArticles = ref([])
const categories = ref([])
const tags = ref([])
const loading = ref(false)
const hotLoading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(9)

const searchKeyword = ref('')
const activeCategory = ref('')
const activeTag = ref('')
const activeTagName = ref('')
const currentSort = ref('latest')

// Format large numbers
function formatCount(num) {
  if (!num) return '0'
  if (num >= 10000) return (num / 1000).toFixed(1) + 'k'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k'
  return String(num)
}

// Get font size for tag cloud based on article count
function getTagSize(count) {
  const max = Math.max(...tags.value.map(t => t.article_count || 0), 1)
  const ratio = (count || 0) / max
  if (ratio > 0.8) return '1.1rem'
  if (ratio > 0.5) return '0.95rem'
  if (ratio > 0.2) return '0.85rem'
  return '0.78rem'
}

// Sync URL query params to state
function syncFromQuery() {
  const q = route.query
  searchKeyword.value = q.keyword || ''
  activeCategory.value = q.categoryId || ''
  activeTag.value = q.tagId || ''
  currentSort.value = q.sort === 'hot' ? 'hot' : 'latest'
  currentPage.value = Number(q.page) || 1
}

// Push state to URL
function pushQuery() {
  const query = {}
  if (searchKeyword.value) query.keyword = searchKeyword.value
  if (activeCategory.value) query.categoryId = activeCategory.value
  if (activeTag.value) query.tagId = activeTag.value
  if (currentSort.value !== 'latest') query.sort = currentSort.value
  if (currentPage.value > 1) query.page = currentPage.value

  router.push({ query })
}

// Fetch articles
async function fetchArticles() {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      sort: currentSort.value
    }
    if (searchKeyword.value) params.keyword = searchKeyword.value
    if (activeCategory.value) params.categoryId = activeCategory.value
    if (activeTag.value) params.tagId = activeTag.value

    const res = await getArticles(params)
    const data = res.data || res
    articles.value = data.list || data.records || data.data || []
    total.value = data.total || 0
  } catch (err) {
    console.error('Failed to fetch articles:', err)
    articles.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// Fetch hot articles
async function fetchHotArticles() {
  hotLoading.value = true
  try {
    const res = await getHotArticles()
    const data = res.data || res
    hotArticles.value = Array.isArray(data) ? data.slice(0, 6) : []
  } catch (err) {
    console.error('Failed to fetch hot articles:', err)
    hotArticles.value = []
  } finally {
    hotLoading.value = false
  }
}

// Fetch categories
async function fetchCategories() {
  try {
    const res = await getCategories()
    const data = res.data || res
    categories.value = Array.isArray(data) ? data : []
  } catch (err) {
    console.error('Failed to fetch categories:', err)
    categories.value = []
  }
}

// Fetch tags
async function fetchTags() {
  try {
    const res = await getTags()
    const data = res.data || res
    tags.value = Array.isArray(data) ? data : []
  } catch (err) {
    console.error('Failed to fetch tags:', err)
    tags.value = []
  }
}

// Update tag name display
function updateTagName() {
  if (activeTag.value) {
    const tag = tags.value.find(t => String(t.id) === activeTag.value)
    activeTagName.value = tag ? tag.name : ''
  } else {
    activeTagName.value = ''
  }
}

// Handlers
function handleSearch() {
  currentPage.value = 1
  pushQuery()
}

function selectCategory(id) {
  activeCategory.value = id
  currentPage.value = 1
  pushQuery()
}

function selectTag(id) {
  if (activeTag.value === id) {
    activeTag.value = ''
  } else {
    activeTag.value = id
  }
  currentPage.value = 1
  updateTagName()
  pushQuery()
}

function clearTagFilter() {
  activeTag.value = ''
  activeTagName.value = ''
  currentPage.value = 1
  pushQuery()
}

function setSort(sort) {
  currentSort.value = sort
  currentPage.value = 1
  pushQuery()
}

function handlePageChange(page) {
  currentPage.value = page
  pushQuery()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function resetFilters() {
  searchKeyword.value = ''
  activeCategory.value = ''
  activeTag.value = ''
  activeTagName.value = ''
  currentSort.value = 'latest'
  currentPage.value = 1
  router.push({ query: {} })
}

// Watch route query changes
watch(
  () => route.query,
  () => {
    syncFromQuery()
    updateTagName()
    fetchArticles()
  },
  { immediate: false }
)

onMounted(async () => {
  syncFromQuery()
  await Promise.all([
    fetchArticles(),
    fetchHotArticles(),
    fetchCategories(),
    fetchTags()
  ])
  updateTagName()
})
</script>

<style lang="scss" scoped>
.home-page {
  max-width: $max-width;
  margin: 0 auto;
  padding: 0 $spacing-lg;
  padding-bottom: $spacing-2xl;
}

// ==================== HERO BANNER ====================
.hero-banner {
  position: relative;
  margin: $spacing-lg 0 $spacing-2xl;
  padding: 56px 48px;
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
  max-width: 600px;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #fff;
  margin: 0 0 $spacing-md;
  line-height: 1.2;
  letter-spacing: -0.5px;
}

.hero-subtitle {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.85);
  margin: 0 0 $spacing-xl;
  line-height: 1.6;
}

.hero-search {
  max-width: 480px;

  :deep(.el-input__wrapper) {
    border-radius: $radius-md;
    padding: 6px 16px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
    border: none;
    background: #fff;

    .dark & {
      background: #1e293b;
    }
  }

  :deep(.el-input__inner) {
    color: $text-primary;
    font-size: 1rem;

    .dark & {
      color: #e5e7eb;
    }

    &::placeholder {
      color: $text-secondary;

      .dark & {
        color: #64748b;
      }
    }
  }

  :deep(.el-input__prefix) {
    color: $text-secondary;
  }
}

.hero-decoration {
  position: absolute;
  top: 0;
  right: 0;
  width: 50%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.hero-shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);

  &.shape-1 {
    width: 280px;
    height: 280px;
    top: -60px;
    right: -40px;
  }

  &.shape-2 {
    width: 180px;
    height: 180px;
    bottom: -30px;
    right: 120px;
  }

  &.shape-3 {
    width: 100px;
    height: 100px;
    top: 40%;
    right: 280px;
  }
}

// ==================== SECTION HEADERS ====================
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $spacing-lg;
}

.section-title {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  font-size: 1.25rem;
  font-weight: 700;
  color: $text-primary;
  margin: 0;

  .dark & {
    color: #e5e7eb;
  }
}

// ==================== HOT ARTICLES ====================
.hot-section {
  margin-bottom: $spacing-2xl;
}

.hot-scroll-wrapper {
  margin: 0 calc(-1 * $spacing-lg);
  padding: 0 $spacing-lg;
  overflow: hidden;
}

.hot-scroll {
  display: flex;
  gap: $spacing-lg;
  overflow-x: auto;
  scroll-behavior: smooth;
  scroll-snap-type: x mandatory;
  padding-bottom: $spacing-sm;

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: $border-color;
    border-radius: 3px;

    .dark & {
      background: #334155;
    }
  }
}

.hot-card {
  position: relative;
  flex: 0 0 280px;
  scroll-snap-align: start;
  background: #fff;
  border-radius: $radius-md;
  overflow: hidden;
  cursor: pointer;
  box-shadow: $shadow-sm;
  transition: all $transition-base;
  animation: cardSlideUp 0.5s ease both;

  .dark & {
    background: #1e293b;
  }

  &:hover {
    transform: translateY(-6px);
    box-shadow: $shadow-lg;

    .hot-card-cover img {
      transform: scale(1.08);
    }
  }
}

.hot-card-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
}

.hot-rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 24px;
  padding: 0 8px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
}

.hot-card-cover {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #f0f2f5;

  .dark & {
    background: #0f172a;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
  }
}

.hot-card-body {
  padding: $spacing-md;
}

.hot-category {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 20px;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 500;
  margin-bottom: $spacing-sm;
}

.hot-card-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: $text-primary;
  margin: 0 0 $spacing-sm;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  .dark & {
    color: #e5e7eb;
  }
}

.hot-card-stats {
  display: flex;
  gap: $spacing-md;
  color: $text-secondary;
  font-size: 0.78rem;

  span {
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

// ==================== FILTER SECTION ====================
.filter-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $spacing-lg;
  margin-bottom: $spacing-xl;
  flex-wrap: wrap;
}

.category-tabs-wrapper {
  flex: 1;
  overflow: hidden;
}

.category-tabs {
  display: flex;
  gap: $spacing-sm;
  overflow-x: auto;
  scroll-behavior: smooth;
  padding-bottom: 4px;

  &::-webkit-scrollbar {
    height: 0;
  }
}

.category-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 8px 18px;
  border: 1px solid $border-color;
  border-radius: 24px;
  background: #fff;
  color: $text-regular;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all $transition-fast;
  white-space: nowrap;

  .dark & {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  &:hover {
    border-color: $primary-light;
    color: $primary;
    background: rgba($primary, 0.04);

    .dark & {
      border-color: $primary;
      background: rgba($primary, 0.1);
    }
  }

  &.active {
    background: $primary;
    border-color: $primary;
    color: #fff;

    &:hover {
      background: $primary-dark;
      border-color: $primary-dark;
      color: #fff;
    }
  }
}

.cat-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  flex-shrink: 0;
}

.sort-toggle {
  display: flex;
  background: #fff;
  border-radius: $radius-sm;
  padding: 3px;
  border: 1px solid $border-color;

  .dark & {
    background: #1e293b;
    border-color: #334155;
  }
}

.sort-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: $text-regular;
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition: all $transition-fast;
  white-space: nowrap;

  .dark & {
    color: #94a3b8;
  }

  &.active {
    background: $primary;
    color: #fff;
    box-shadow: $shadow-sm;
  }

  &:hover:not(.active) {
    color: $primary;

    .dark & {
      color: $primary-light;
    }
  }
}

.active-filter-tag {
  cursor: pointer;
}

// ==================== ARTICLE GRID ====================
.article-section {
  margin-bottom: $spacing-2xl;
}

.article-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-xl;
}

// ==================== SKELETON CARDS ====================
.skeleton-card {
  background: #fff;
  border-radius: $radius-md;
  overflow: hidden;
  box-shadow: $shadow-sm;

  .dark & {
    background: #1e293b;
  }
}

.skeleton-cover {
  aspect-ratio: 16 / 9;
}

.skeleton-body {
  padding: $spacing-lg;
}

.skeleton-meta {
  display: flex;
  gap: $spacing-sm;
  margin-bottom: 12px;
}

.skeleton-footer {
  display: flex;
  justify-content: space-between;
}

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
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  margin-bottom: 6px;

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

@keyframes cardSlideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// ==================== EMPTY STATE ====================
.empty-state {
  text-align: center;
  padding: $spacing-2xl $spacing-lg;
  color: $text-secondary;

  .dark & {
    color: #64748b;
  }

  h3 {
    font-size: 1.1rem;
    color: $text-regular;
    margin: $spacing-md 0 $spacing-sm;

    .dark & {
      color: #94a3b8;
    }
  }

  p {
    margin: 0 0 $spacing-lg;
    font-size: 0.9rem;
  }
}

// ==================== PAGINATION ====================
.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: $spacing-2xl;
}

// ==================== TAG CLOUD ====================
.tag-section {
  padding-top: $spacing-xl;
  border-top: 1px solid $border-light;

  .dark & {
    border-top-color: #1e293b;
  }
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-sm;
  justify-content: center;
}

.tag-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 16px;
  border: 1px solid $border-color;
  border-radius: 20px;
  background: #fff;
  color: $text-regular;
  font-weight: 500;
  cursor: pointer;
  transition: all $transition-fast;
  white-space: nowrap;

  .dark & {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  &:hover {
    border-color: var(--tag-color);
    color: var(--tag-color);
    background: color-mix(in srgb, var(--tag-color) 8%, #fff);
    transform: translateY(-2px);
    box-shadow: $shadow-sm;

    .dark & {
      background: color-mix(in srgb, var(--tag-color) 15%, #1e293b);
    }
  }

  &.active {
    background: var(--tag-color);
    border-color: var(--tag-color);
    color: #fff;

    &:hover {
      background: var(--tag-color);
      color: #fff;
      opacity: 0.9;
    }
  }
}

.tag-count {
  font-size: 0.7rem;
  opacity: 0.7;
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
@media (max-width: 1024px) {
  .article-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .hero-banner {
    padding: 40px 32px;
  }

  .hero-title {
    font-size: 2rem;
  }

  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-actions {
    justify-content: space-between;
  }
}

@media (max-width: 768px) {
  .home-page {
    padding: 0 $spacing-md;
    padding-bottom: $spacing-xl;
  }

  .article-grid {
    grid-template-columns: 1fr;
  }

  .hero-banner {
    padding: 32px 24px;
    margin: $spacing-md 0 $spacing-xl;
  }

  .hero-title {
    font-size: 1.6rem;
  }

  .hero-subtitle {
    font-size: 0.95rem;
  }

  .hero-search {
    max-width: 100%;
  }

  .hero-decoration {
    display: none;
  }

  .hot-card {
    flex: 0 0 240px;
  }

  .filter-actions {
    flex-wrap: wrap;
  }

  .sort-toggle {
    flex: 1;
  }

  .sort-btn {
    flex: 1;
    justify-content: center;
  }
}
</style>
