<template>
  <footer class="footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <span class="footer-logo">B</span>
        <span>BlogSystem</span>
      </div>
      <p class="footer-text">基于 Vue3 + Express + MySQL 构建的现代化全栈博客平台</p>
      <div class="footer-links">
        <router-link to="/">首页</router-link>
        <router-link to="/categories">分类</router-link>
        <router-link to="/tags">标签</router-link>
      </div>
      <p class="footer-copy"> 2026 BlogSystem. MIT 许可证.</p>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.footer {
  background: #fff;
  border-top: 1px solid $border-light;
  padding: $spacing-2xl 0;
  margin-top: auto;
  .dark & { background: #0f172a; border-color: rgba(255,255,255,0.06); }
}

.footer-inner {
  text-align: center;
}

.footer-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;
  font-size: $font-size-lg;
  font-weight: 700;
  color: $text-primary;
  margin-bottom: $spacing-sm;
  .dark & { color: #e5e7eb; }
}

.footer-logo {
  width: 30px;
  height: 30px;
  background: linear-gradient(135deg, $primary, #6b73ff);
  color: #fff;
  border-radius: $radius-sm;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.footer-text {
  color: $text-secondary;
  margin-bottom: $spacing-md;
  .dark & { color: #6b7280; }
}

.footer-links {
  display: flex;
  gap: $spacing-lg;
  justify-content: center;
  margin-bottom: $spacing-md;
  a { color: $text-regular; font-size: $font-size-sm; .dark & { color: #9ca3af; } }
}

.footer-copy {
  color: $text-placeholder;
  font-size: $font-size-xs;
  .dark & { color: #4b5563; }
}
</style>
