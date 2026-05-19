<template>
  <div class="skeleton-card card">
    <div class="skeleton-cover skeleton"></div>
    <div class="skeleton-body">
      <div class="skeleton skeleton-tag"></div>
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-line"></div>
      <div class="skeleton skeleton-line short"></div>
      <div class="skeleton-footer">
        <div class="skeleton skeleton-avatar"></div>
        <div class="skeleton skeleton-name"></div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.skeleton-card {
  overflow: hidden;
}

.skeleton-cover {
  aspect-ratio: 16 / 9;
}

.skeleton-body {
  padding: $spacing-lg;
}

.skeleton-tag {
  width: 60px;
  height: 22px;
  border-radius: 20px;
  margin-bottom: $spacing-sm;
}

.skeleton-title {
  height: 22px;
  width: 80%;
  margin-bottom: $spacing-sm;
}

.skeleton-line {
  height: 14px;
  width: 100%;
  margin-bottom: 8px;
  &.short { width: 60%; }
}

.skeleton-footer {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  margin-top: $spacing-md;
}

.skeleton-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
}

.skeleton-name {
  width: 80px;
  height: 14px;
}
</style>
