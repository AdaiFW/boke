<template>
  <div class="article-editor-page">
    <div class="editor-header">
      <div class="editor-header-left">
        <el-button text @click="handleCancel" class="cancel-btn">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回</span>
        </el-button>
        <h1 class="editor-title">{{ isEditMode ? '编辑文章' : '新建文章' }}</h1>
      </div>
      <div class="editor-header-right">
        <el-switch
          v-model="statusDraft"
          active-text="草稿"
          inactive-text="已发布"
          inline-prompt
          :active-value="true"
          :inactive-value="false"
          active-color="#909399"
          inactive-color="#409EFF"
          class="status-switch"
        />
        <el-button
          :disabled="saving"
          @click="handleSaveDraft"
          class="btn-draft"
        >
          <el-icon><Document /></el-icon>
          保存草稿
        </el-button>
        <el-button
          type="primary"
          :loading="saving"
          :disabled="!canPublish"
          @click="handlePublish"
        >
          <el-icon><UploadFilled /></el-icon>
          {{ saving ? '发布中...' : '发布' }}
        </el-button>
      </div>
    </div>

    <div class="editor-body">
      <div class="editor-main">
        <div class="form-section">
          <div class="form-group form-group--title">
            <input
              v-model="form.title"
              type="text"
              placeholder="请输入文章标题..."
              maxlength="200"
              class="title-input"
              :class="{ 'is-error': errors.title }"
              @input="clearError('title')"
            />
            <span class="title-char-count" v-if="form.title">{{ form.title.length }}/200</span>
            <p v-if="errors.title" class="field-error">{{ errors.title }}</p>
          </div>

          <div class="form-row">
            <div class="form-group form-group--cover flex-1">
              <label class="form-label">封面图片</label>
              <div class="cover-input-group">
                <el-input
                  v-model="form.cover_image"
                  placeholder="输入图片地址或上传..."
                  clearable
                  class="cover-url-input"
                >
                  <template #prefix>
                    <el-icon><Link /></el-icon>
                  </template>
                </el-input>
                <button type="button" class="cover-upload-btn cover-upload-btn-desk" @click="triggerCoverUpload">
                  <el-icon><Upload /></el-icon>
                </button>
                <button type="button" class="cover-upload-btn cover-upload-btn-mob" @click="triggerCoverUpload">
                  <el-icon><Upload /></el-icon> 上传
                </button>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  @change="handleCoverUpload"
                  ref="coverFileInputRef"
                />
              </div>
              <div v-if="form.cover_image" class="cover-preview">
                <img :src="form.cover_image" alt="Cover preview" />
                <el-button
                  class="cover-preview-remove"
                  type="danger"
                  size="small"
                  circle
                  @click="form.cover_image = ''"
                >
                  <el-icon><Close /></el-icon>
                </el-button>
              </div>
            </div>
          </div>

          <div class="form-group form-group--summary">
            <label class="form-label">摘要</label>
            <el-input
              v-model="form.summary"
              type="textarea"
              :rows="2"
              placeholder="文章简要摘要..."
              maxlength="300"
              show-word-limit
              resize="none"
            />
          </div>

          <div class="form-row form-row--three">
            <div class="form-group flex-1">
              <label class="form-label">分类</label>
              <el-select
                v-model="form.category_id"
                placeholder="选择分类"
                clearable
                class="full-width"
                :class="{ 'is-error': errors.category_id }"
                @change="clearError('category_id')"
              >
                <el-option
                  v-for="cat in categoryOptions"
                  :key="cat.id"
                  :label="cat.name"
                  :value="cat.id"
                />
              </el-select>
              <p v-if="errors.category_id" class="field-error">{{ errors.category_id }}</p>
            </div>
            <div class="form-group flex-2">
              <label class="form-label">标签</label>
              <el-select
                v-model="form.tags"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="添加标签..."
                class="full-width"
              >
                <el-option
                  v-for="tag in tagOptions"
                  :key="tag.id"
                  :label="tag.name"
                  :value="tag.id"
                />
              </el-select>
            </div>
          </div>
        </div>

        <div class="editor-toolbar">
          <div class="toolbar-group">
            <el-tooltip content="Bold (Ctrl+B)" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('**', '**', 'bold text')"
                title="Bold"
              >
                <strong>B</strong>
              </button>
            </el-tooltip>
            <el-tooltip content="Italic (Ctrl+I)" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn toolbar-btn--italic"
                @click="insertMarkdown('*', '*', 'italic text')"
                title="Italic"
              >
                <em>I</em>
              </button>
            </el-tooltip>
            <el-tooltip content="Strikethrough" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn toolbar-btn--strike"
                @click="insertMarkdown('~~', '~~', 'strikethrough')"
                title="Strikethrough"
              >
                <s>S</s>
              </button>
            </el-tooltip>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <el-tooltip content="Heading 2" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('\n## ', '', 'heading')"
                title="Heading 2"
              >
                H2
              </button>
            </el-tooltip>
            <el-tooltip content="Heading 3" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('\n### ', '', 'heading')"
                title="Heading 3"
              >
                H3
              </button>
            </el-tooltip>
            <el-tooltip content="Heading 4" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('\n#### ', '', 'heading')"
                title="Heading 4"
              >
                H4
              </button>
            </el-tooltip>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <el-tooltip content="Link" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn toolbar-btn--link"
                @click="insertLinkDialog"
                title="Insert Link"
              >
                <el-icon><Link /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip content="Image" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn toolbar-btn--image"
                @click="triggerImageUpload"
                title="Upload Image"
              >
                <el-icon><PictureFilled /></el-icon>
              </button>
            </el-tooltip>
            <input
              type="file"
              accept="image/*"
              hidden
              ref="contentImageInputRef"
              @change="handleContentImageUpload"
            />
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <el-tooltip content="Code Block" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn toolbar-btn--code"
                @click="insertMarkdown('\n```\n', '\n```', 'code')"
                title="Code Block"
              >
                <el-icon><Operation /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip content="Inline Code" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('`', '`', 'code')"
                title="Inline Code"
              >
                <el-icon><Tickets /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip content="Blockquote" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn toolbar-btn--quote"
                @click="insertMarkdown('\n> ', '', 'quote')"
                title="Blockquote"
              >
                <el-icon><ChatLineSquare /></el-icon>
              </button>
            </el-tooltip>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <el-tooltip content="Unordered List" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('\n- ', '', 'list item')"
                title="Unordered List"
              >
                <el-icon><List /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip content="Ordered List" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('\n1. ', '', 'list item')"
                title="Ordered List"
              >
                <el-icon><Checked /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip content="Horizontal Rule" placement="bottom" :show-after="400">
              <button
                type="button"
                class="toolbar-btn"
                @click="insertMarkdown('\n\n---\n\n', '', '')"
                title="Horizontal Rule"
              >
                <el-icon><Minus /></el-icon>
              </button>
            </el-tooltip>
          </div>
          <div class="toolbar-spacer"></div>
          <div class="toolbar-group toolbar-group--right">
            <span class="word-count">{{ wordCount }} words</span>
            <span class="char-count">{{ charCount }} chars</span>
          </div>
        </div>

        <div class="editor-panes">
          <div class="editor-pane editor-pane--edit">
            <div class="pane-header">
              <el-icon><EditPen /></el-icon>
              <span>Markdown</span>
            </div>
            <textarea
              ref="editorTextareaRef"
              v-model="form.content"
              class="editor-textarea"
              placeholder="Write your article content in Markdown...&#10;&#10;## Getting Started&#10;&#10;Your content here..."
              spellcheck="false"
              @keydown="handleEditorKeydown"
              @scroll="syncScroll"
            ></textarea>
          </div>
          <div class="editor-pane editor-pane--preview">
            <div class="pane-header">
              <el-icon><View /></el-icon>
              <span>预览</span>
            </div>
            <div
              ref="previewPaneRef"
              class="editor-preview"
              v-html="renderedHTML"
              @scroll="syncScrollFromPreview"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <div class="editor-footer">
      <el-button @click="handleCancel" :disabled="saving">取消</el-button>
      <div class="footer-right">
        <el-button
          :disabled="saving"
          @click="handleSaveDraft"
        >
          <el-icon><Document /></el-icon>
          保存草稿
        </el-button>
        <el-button
          type="primary"
          :loading="saving"
          :disabled="!canPublish"
          @click="handlePublish"
        >
          <el-icon><UploadFilled /></el-icon>
          {{ saving ? '发布中...' : '发布' }}
        </el-button>
      </div>
    </div>

    <el-dialog
      v-model="showLinkDialog"
      title="Insert Link"
      width="420px"
      :close-on-click-modal="false"
    >
      <el-form label-position="top">
        <el-form-item label="Link Text">
          <el-input v-model="linkDialog.text" placeholder="Enter link text..." />
        </el-form-item>
        <el-form-item label="URL">
          <el-input v-model="linkDialog.url" placeholder="https://..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showLinkDialog = false">Cancel</el-button>
        <el-button type="primary" @click="confirmInsertLink">Insert</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showLeaveDialog"
      title="Unsaved Changes"
      width="420px"
      :close-on-click-modal="false"
    >
      <p>You have unsaved changes. Are you sure you want to leave this page?</p>
      <template #footer>
        <el-button @click="showLeaveDialog = false">Stay</el-button>
        <el-button type="danger" @click="confirmLeave">Leave</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft,
  EditPen,
  Document,
  UploadFilled,
  Upload,
  Link,
  PictureFilled,
  Operation,
  Tickets,
  ChatLineSquare,
  List,
  Checked,
  Minus,
  View,
  Close,
} from '@element-plus/icons-vue'
import { marked } from 'marked'
import { createArticle, updateArticle, getArticleDetail } from '@/api/article'
import { getCategories } from '@/api/category'
import { getTags } from '@/api/tag'
import { uploadImage } from '@/api/upload'
import { useAppStore } from '@/store/app'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

marked.setOptions({ breaks: true, gfm: true })

const isEditMode = computed(() => !!route.params.id)
const saving = ref(false)
const hasUnsavedChanges = ref(false)
const showLeaveDialog = ref(false)
const pendingNavigation = ref(null)

const editorTextareaRef = ref(null)
const previewPaneRef = ref(null)
const coverFileInputRef = ref(null)
const contentImageInputRef = ref(null)

const showLinkDialog = ref(false)
const linkDialog = reactive({ text: '', url: '' })

const form = reactive({
  title: '',
  content: '',
  summary: '',
  cover_image: '',
  category_id: null,
  tags: [],
  status: 'published',
})

const initialForm = ref('')

const errors = reactive({
  title: '',
  category_id: '',
})

const categoryOptions = ref([])
const tagOptions = ref([])

async function fetchCategoriesAndTags() {
  try {
    const [catRes, tagRes] = await Promise.all([
      getCategories(),
      getTags()
    ])
    categoryOptions.value = catRes.data || []
    tagOptions.value = (tagRes.data || []).map(t => ({ id: t.id, name: t.name }))
  } catch (e) {
    console.error('Failed to load categories/tags:', e)
  }
}

const statusDraft = computed({
  get: () => form.status === 'draft',
  set: (val) => {
    form.status = val ? 'draft' : 'published'
  },
})

const canPublish = computed(() => {
  return form.title.trim().length > 0 && form.content.trim().length > 0
})

const wordCount = computed(() => {
  if (!form.content) return 0
  const text = form.content.replace(/[#*`~\[\]()!_\-|>]/g, ' ')
  const words = text.trim().split(/\s+/).filter(Boolean)
  return words.length
})

const charCount = computed(() => {
  return form.content ? form.content.length : 0
})

const renderedHTML = computed(() => {
  if (!form.content) return '<p style="color: #909399; font-style: italic;">预览内容将在此显示...</p>'
  try {
    return marked.parse(form.content)
  } catch (err) {
    console.error('Markdown parsing error:', err)
    return '<p style="color: #f56c6c;">Markdown 渲染出错</p>'
  }
})

function clearError(field) {
  errors[field] = ''
}

function validateForm() {
  let valid = true
  if (!form.title.trim()) {
    errors.title = '请输入文章标题'
    valid = false
  }
  if (!form.content.trim()) {
    ElMessage.warning('请输入文章内容')
    valid = false
  }
  if (!form.category_id) {
    errors.category_id = '请选择文章分类'
    valid = false
  }
  return valid
}

function getFormData() {
  return {
    title: form.title.trim(),
    content: form.content,
    summary: form.summary.trim(),
    cover_image: form.cover_image.trim(),
    category_id: form.category_id,
    tags: form.tags,
    status: form.status,
  }
}

async function fetchArticle() {
  try {
    appStore.loading = true
    const id = route.params.id
    const response = await getArticleDetail(id)
    const article = response.data
    form.title = article.title || ''
    form.content = article.content || ''
    form.summary = article.summary || ''
    form.cover_image = article.cover_image || ''
    form.category_id = article.category?.id || null
    form.tags = article.tags ? article.tags.map((t) => t.id) : []
    form.status = article.status || 'published'
    initialForm.value = JSON.stringify(getFormData())
  } catch (err) {
    console.error('Failed to fetch article for editing:', err)
    ElMessage.error(err.response?.data?.message || 'Failed to load article')
    router.push({ name: 'ArticleDetail', params: { id: route.params.id } })
  } finally {
    appStore.loading = false
  }
}

function triggerCoverUpload() {
  if (coverFileInputRef.value) {
    coverFileInputRef.value.value = ''
    coverFileInputRef.value.click()
  }
}

async function handleCoverUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('Please select a valid image file (JPEG, PNG, GIF, WebP, SVG)')
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('Image size must be less than 10MB')
    return
  }
  try {
    const response = await uploadImage(file)
    form.cover_image = response.data.url
    ElMessage.success('封面图上传成功')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '图片上传失败')
  } finally {
    if (event.target) {
      event.target.value = ''
    }
  }
}

function triggerImageUpload() {
  if (contentImageInputRef.value) {
    contentImageInputRef.value.click()
  }
}

async function handleContentImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('请选择有效的图片文件 (JPEG, PNG, GIF, WebP, SVG)')
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 10MB')
    return
  }
  try {
    const response = await uploadImage(file)
    const url = response.data.url
    const altText = file.name.replace(/\.[^.]+$/, '')
    insertMarkdown(`![${altText}](`, `)`, url)
    ElMessage.success('图片已插入')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '图片上传失败')
  } finally {
    if (event.target) {
      event.target.value = ''
    }
  }
}

function focusEditor() {
  nextTick(() => {
    if (editorTextareaRef.value) {
      editorTextareaRef.value.focus()
    }
  })
}

function insertMarkdown(prefix, suffix, placeholder) {
  const textarea = editorTextareaRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = form.content.substring(start, end)
  const hasSelection = start !== end

  if (hasSelection) {
    const newText = prefix + selectedText + suffix
    form.content = form.content.substring(0, start) + newText + form.content.substring(end)
    const newCursorPos = start + newText.length
    nextTick(() => {
      textarea.focus()
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    })
  } else {
    const insertText = prefix + placeholder + suffix
    form.content = form.content.substring(0, start) + insertText + form.content.substring(end)
    const cursorOffset = prefix.length + placeholder.length + suffix.length
    const selectStart = start + prefix.length
    const selectEnd = start + prefix.length + placeholder.length
    nextTick(() => {
      textarea.focus()
      if (placeholder) {
        textarea.setSelectionRange(selectStart, selectEnd)
      } else {
        const pos = start + cursorOffset
        textarea.setSelectionRange(pos, pos)
      }
    })
  }
  hasUnsavedChanges.value = true
}

function insertLinkDialog() {
  const textarea = editorTextareaRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = form.content.substring(start, end)
  linkDialog.text = selectedText || ''
  linkDialog.url = ''
  showLinkDialog.value = true
}

function confirmInsertLink() {
  if (!linkDialog.text.trim() || !linkDialog.url.trim()) {
    ElMessage.warning('Please fill in both link text and URL')
    return
  }
  const markdown = `[${linkDialog.text.trim()}](${linkDialog.url.trim()})`
  const textarea = editorTextareaRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  form.content = form.content.substring(0, start) + markdown + form.content.substring(end)
  nextTick(() => {
    textarea.focus()
    const pos = start + markdown.length
    textarea.setSelectionRange(pos, pos)
  })
  showLinkDialog.value = false
  hasUnsavedChanges.value = true
}

function handleEditorKeydown(event) {
  if (event.ctrlKey || event.metaKey) {
    switch (event.key.toLowerCase()) {
      case 'b':
        event.preventDefault()
        insertMarkdown('**', '**', 'bold text')
        break
      case 'i':
        event.preventDefault()
        insertMarkdown('*', '*', 'italic text')
        break
      case 'k':
        event.preventDefault()
        insertLinkDialog()
        break
      case '`':
        event.preventDefault()
        insertMarkdown('`', '`', 'code')
        break
      default:
        break
    }
  } else if (event.key === 'Tab') {
    event.preventDefault()
    insertMarkdown('  ', '', '')
  }
}

let isSyncingScroll = false

function syncScroll() {
  if (isSyncingScroll) return
  isSyncingScroll = true
  const textarea = editorTextareaRef.value
  const preview = previewPaneRef.value
  if (!textarea || !preview) {
    isSyncingScroll = false
    return
  }
  const ratio = textarea.scrollTop / (textarea.scrollHeight - textarea.clientHeight)
  if (isFinite(ratio)) {
    preview.scrollTop = ratio * (preview.scrollHeight - preview.clientHeight)
  }
  isSyncingScroll = false
}

function syncScrollFromPreview() {
  if (isSyncingScroll) return
  isSyncingScroll = true
  const textarea = editorTextareaRef.value
  const preview = previewPaneRef.value
  if (!textarea || !preview) {
    isSyncingScroll = false
    return
  }
  const ratio = preview.scrollTop / (preview.scrollHeight - preview.clientHeight)
  if (isFinite(ratio)) {
    textarea.scrollTop = ratio * (textarea.scrollHeight - textarea.clientHeight)
  }
  isSyncingScroll = false
}

async function handleSaveDraft() {
  if (saving.value) return
  form.status = 'draft'
  await submitArticle(true)
}

async function handlePublish() {
  if (saving.value) return
  if (!validateForm()) return
  form.status = 'published'
  await submitArticle(false)
}

async function submitArticle(isDraft) {
  saving.value = true
  const data = getFormData()
  try {
    let response
    if (isEditMode.value) {
      response = await updateArticle(route.params.id, data)
    } else {
      response = await createArticle(data)
    }
    hasUnsavedChanges.value = false
    const articleId = response.data?.id || route.params.id
    ElMessage.success(isDraft ? 'Draft saved' : 'Article published successfully')
    router.push({ name: 'ArticleDetail', params: { id: articleId } })
  } catch (err) {
    console.error('Failed to save article:', err)
    ElMessage.error(err.response?.data?.message || 'Failed to save article')
  } finally {
    saving.value = false
  }
}

function handleCancel() {
  if (hasUnsavedChanges.value) {
    showLeaveDialog.value = true
    pendingNavigation.value = null
  } else {
    goBack()
  }
}

function confirmLeave() {
  hasUnsavedChanges.value = false
  showLeaveDialog.value = false
  if (pendingNavigation.value) {
    pendingNavigation.value()
    pendingNavigation.value = null
  } else {
    goBack()
  }
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

function checkUnsavedChanges() {
  const current = JSON.stringify(getFormData())
  return current !== initialForm.value
}

watch(
  () => ({ ...form }),
  () => {
    hasUnsavedChanges.value = checkUnsavedChanges()
  },
  { deep: true }
)

onBeforeRouteLeave((to, from, next) => {
  if (hasUnsavedChanges.value) {
    showLeaveDialog.value = true
    pendingNavigation.value = () => next()
  } else {
    next()
  }
})

const beforeUnloadHandler = (event) => {
  if (hasUnsavedChanges.value) {
    event.preventDefault()
    event.returnValue = ''
  }
}

onMounted(async () => {
  await fetchCategoriesAndTags()
  if (isEditMode.value) {
    fetchArticle()
  } else {
    initialForm.value = JSON.stringify(getFormData())
  }
  window.addEventListener('beforeunload', beforeUnloadHandler)
  nextTick(() => {
    if (editorTextareaRef.value) {
      editorTextareaRef.value.focus()
    }
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', beforeUnloadHandler)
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

.article-editor-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - #{$header-height});
  max-width: $max-width;
  margin: 0 auto;
  background: #ffffff;
}

.editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  border-bottom: 1px solid $border-light;
  background: #ffffff;
  flex-shrink: 0;
  z-index: 10;

  &-left {
    display: flex;
    align-items: center;
    gap: 12px;

    .cancel-btn {
      flex-shrink: 0;
      color: $text-secondary;
      font-size: 14px;

      &:hover {
        color: $primary;
      }

      .el-icon {
        margin-right: 4px;
      }
    }

    .editor-title {
      font-size: 18px;
      font-weight: 650;
      color: $text-primary;
      margin: 0;
      white-space: nowrap;
    }
  }

  &-right {
    display: flex;
    align-items: center;
    gap: 12px;

    .status-switch {
      margin-right: 4px;
    }

    .btn-draft {
      color: $text-secondary;

      &:hover {
        color: $text-primary;
        border-color: $border-color;
      }
    }
  }
}

.editor-body {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.editor-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.form-section {
  padding: 20px 24px 0;
  flex-shrink: 0;

  .form-group {
    margin-bottom: 16px;

    &--title {
      margin-bottom: 14px;
    }

    &--cover {
      margin-bottom: 14px;
    }

    &--summary {
      margin-bottom: 14px;
    }
  }

  .form-label {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: $text-regular;
    margin-bottom: 6px;
  }

  .form-group--title {
    position: relative;
  }

  .title-input {
    display: block;
    width: 100%;
    font-size: 36px;
    font-weight: 700;
    color: $text-primary;
    height: auto;
    line-height: 1.4;
    border: none;
    border-bottom: 3px solid $border-light;
    border-radius: 0;
    padding: 12px 80px 12px 0;
    margin: 0;
    outline: none;
    background: transparent;
    font-family: inherit;
    transition: border-color $transition-fast;
    box-sizing: border-box;

    &::placeholder {
      color: #c0c4cc;
      font-weight: 400;
      font-size: 28px;
    }

    &:focus {
      border-bottom-color: $primary;
    }

    &.is-error {
      border-bottom-color: var(--el-color-danger, #F56C6C);
    }
  }

  .title-char-count {
    position: absolute;
    right: 0;
    bottom: 16px;
    font-size: $font-size-xs;
    color: $text-placeholder;
  }

  .field-error {
    font-size: 12px;
    color: var(--el-color-danger);
    margin: 6px 0 0 8px;
  }

  .cover-input-group {
    display: flex;
    align-items: center;
    gap: 8px;

    .cover-url-input {
      flex: 1;
    }

    .cover-upload-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      height: 32px;
      border: 1px solid $border-color;
      border-radius: $radius-sm;
      cursor: pointer;
      color: $text-secondary;
      transition: all $transition-fast;
      background: #ffffff;
      flex-shrink: 0;

      &:hover {
        color: $primary;
        border-color: $primary;
        background: var(--el-color-primary-light-9, #ecf5ff);
      }

      .el-icon {
        font-size: 16px;
      }
    }

    .cover-upload-btn-desk {
      width: 40px;
      padding: 0;
    }

    .cover-upload-btn-mob {
      display: none;
      padding: 0 12px;
      font-size: 13px;
    }
  }

  .cover-preview {
    position: relative;
    margin-top: 10px;
    display: inline-block;
    border-radius: $radius-sm;
    overflow: hidden;
    border: 1px solid $border-light;

    img {
      display: block;
      max-height: 120px;
      max-width: 300px;
      object-fit: cover;
    }

    .cover-preview-remove {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 24px;
      height: 24px;
      padding: 0;
      font-size: 12px;
    }
  }

  .form-row {
    display: flex;
    gap: 16px;

    &--three {
      .flex-1 {
        flex: 1;
      }

      .flex-2 {
        flex: 2;
      }
    }
  }

  .full-width {
    width: 100%;
  }
}

.flex-1 {
  flex: 1;
}

.flex-2 {
  flex: 2;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  padding: 8px 24px;
  border-top: 1px solid $border-light;
  border-bottom: 1px solid $border-light;
  background: lighten($bg-color, 2%);
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 4px;

  .toolbar-group {
    display: flex;
    align-items: center;
    gap: 2px;

    &--right {
      white-space: nowrap;
    }
  }

  .toolbar-divider {
    width: 1px;
    height: 20px;
    background: $border-light;
    margin: 0 6px;
  }

  .toolbar-spacer {
    flex: 1;
  }

  .toolbar-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
    color: $text-regular;
    font-size: 13px;
    transition: all $transition-fast;
    padding: 0;
    font-family: inherit;

    &:hover {
      background: #ffffff;
      border-color: $border-color;
      color: $primary;
    }

    &:active {
      background: darken(#ffffff, 5%);
    }

    .el-icon {
      font-size: 15px;
    }

    strong {
      font-weight: 700;
      font-size: 13px;
    }

    em {
      font-style: italic;
      font-size: 12px;
    }

    s {
      text-decoration: line-through;
      font-size: 12px;
    }

    &--italic {
      font-family: 'Georgia', 'Times New Roman', serif;
    }

    &--strike,
    &--link,
    &--image,
    &--code,
    &--quote {
      font-weight: 500;
    }
  }

  .word-count,
  .char-count {
    font-size: 12px;
    color: $text-secondary;
    font-weight: 500;
  }

  .word-count {
    margin-right: 10px;
  }
}

.editor-panes {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  min-height: 0;

  .editor-pane {
    display: flex;
    flex-direction: column;
    overflow: hidden;

    &--edit {
      border-right: 1px solid $border-light;
    }

    .pane-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 16px;
      font-size: 12px;
      font-weight: 600;
      color: $text-secondary;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      background: lighten($bg-color, 2%);
      border-bottom: 1px solid $border-light;
      flex-shrink: 0;

      .el-icon {
        font-size: 13px;
      }
    }

    .editor-textarea {
      flex: 1;
      width: 100%;
      border: none;
      outline: none;
      resize: none;
      padding: 20px;
      font-family: 'Fira Code', 'Cascadia Code', 'JetBrains Mono', 'Consolas', 'Monaco', monospace;
      font-size: 14px;
      line-height: 1.75;
      color: $text-primary;
      background: #ffffff;
      tab-size: 2;
      overflow-y: auto;

      &::placeholder {
        color: #c0c4cc;
        font-family: 'Fira Code', 'Cascadia Code', 'JetBrains Mono', 'Consolas', 'Monaco', monospace;
        line-height: 1.75;
      }
    }

    .editor-preview {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      background: #ffffff;
      word-break: break-word;

      :deep(h1) {
        font-size: 28px;
        font-weight: 700;
        color: $text-primary;
        margin: 24px 0 14px;
        line-height: 1.3;
        padding-bottom: 8px;
        border-bottom: 1px solid $border-light;
      }

      :deep(h2) {
        font-size: 22px;
        font-weight: 650;
        color: $text-primary;
        margin: 22px 0 12px;
        line-height: 1.3;
      }

      :deep(h3) {
        font-size: 18px;
        font-weight: 600;
        color: $text-primary;
        margin: 18px 0 10px;
        line-height: 1.3;
      }

      :deep(h4) {
        font-size: 16px;
        font-weight: 600;
        color: $text-primary;
        margin: 14px 0 8px;
        line-height: 1.3;
      }

      :deep(h5),
      :deep(h6) {
        font-size: 14px;
        font-weight: 600;
        color: $text-primary;
        margin: 12px 0 6px;
        line-height: 1.3;
      }

      :deep(p) {
        margin: 0 0 14px;
        color: $text-regular;
        line-height: 1.8;
      }

      :deep(a) {
        color: $primary;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }

      :deep(strong) {
        font-weight: 650;
      }

      :deep(blockquote) {
        margin: 14px 0;
        padding: 12px 18px;
        border-left: 4px solid $primary;
        background: var(--el-color-primary-light-9, #ecf5ff);
        border-radius: 0 $radius-sm $radius-sm 0;
        color: $text-regular;

        p {
          margin: 0;
          color: inherit;
        }
      }

      :deep(ul),
      :deep(ol) {
        margin: 10px 0;
        padding-left: 22px;

        li {
          margin-bottom: 4px;
          color: $text-regular;
          line-height: 1.7;
        }

        ul,
        ol {
          margin: 4px 0;
        }
      }

      :deep(code) {
        background: #f0f0f0;
        color: #e83e8c;
        padding: 2px 6px;
        border-radius: 4px;
        font-size: 0.88em;
        font-family: 'Fira Code', 'Cascadia Code', 'JetBrains Mono', 'Consolas', 'Monaco', monospace;
      }

      :deep(pre) {
        background: #282c34;
        color: #abb2bf;
        padding: 18px 20px;
        border-radius: $radius-md;
        overflow-x: auto;
        margin: 14px 0;
        line-height: 1.6;
        font-size: 13px;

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
        margin: 14px auto;
      }

      :deep(table) {
        width: 100%;
        border-collapse: collapse;
        margin: 14px 0;
        font-size: 13px;

        th,
        td {
          padding: 8px 12px;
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
      }

      :deep(hr) {
        border: none;
        border-top: 2px solid $border-light;
        margin: 24px 0;
      }
    }
  }
}

.editor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  border-top: 1px solid $border-light;
  background: #ffffff;
  flex-shrink: 0;
  z-index: 10;

  .footer-right {
    display: flex;
    gap: 10px;
  }
}

.dark & {
  .article-editor-page {
    background: #1a1a2e;

    .editor-header {
      background: #1a1a2e;
      border-color: #374151;

      &-left {
        .cancel-btn {
          color: #9ca3af;

          &:hover {
            color: $primary-light;
          }
        }

        .editor-title {
          color: #e5e7eb;
        }
      }
    }

    .form-section {
      .form-label {
        color: #d1d5db;
      }

      .title-input {
        color: #e5e7eb;
        border-bottom-color: #374151;

        &::placeholder {
          color: #6b7280;
        }
      }

      .cover-input-group {
        .cover-upload-btn {
          background: #1f2937;
          border-color: #374151;
          color: #9ca3af;

          &:hover {
            color: $primary-light;
            border-color: $primary;
            background: #1a3a5c;
          }
        }
      }

      .cover-preview {
        border-color: #374151;
      }
    }

    .editor-toolbar {
      background: #1f2937;
      border-color: #374151;

      .toolbar-divider {
        background: #374151;
      }

      .toolbar-btn {
        color: #d1d5db;

        &:hover {
          background: #2d3748;
          border-color: #4b5563;
          color: $primary-light;
        }
      }

      .word-count,
      .char-count {
        color: #9ca3af;
      }
    }

    .editor-panes {
      .editor-pane {
        &--edit {
          border-color: #374151;
        }

        .pane-header {
          background: #1f2937;
          border-color: #374151;
          color: #9ca3af;
        }

        .editor-textarea {
          background: #1a1a2e;
          color: #e5e7eb;

          &::placeholder {
            color: #6b7280;
          }
        }

        .editor-preview {
          background: #1a1a2e;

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

          :deep(p),
          :deep(li) {
            color: #d1d5db;
          }

          :deep(blockquote) {
            background: #1a3a5c;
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
          }

          :deep(hr) {
            border-color: #374151;
          }
        }
      }
    }

    .editor-footer {
      background: #1a1a2e;
      border-color: #374151;
    }
  }
}

@media (max-width: 900px) {
  .editor-header {
    padding: 10px 16px;

    &-left {
      .editor-title {
        font-size: 16px;
      }
    }

    &-right {
      gap: 8px;

      .btn-draft {
        display: none;
      }
    }
  }

  .form-section {
    padding: 16px 16px 0;

    .form-row--three {
      flex-direction: column;
      gap: 12px;
    }

    .cover-input-group {
      .cover-upload-btn-desk {
        display: none;
      }

      .cover-upload-btn-mob {
        display: flex;
      }
    }

    .title-input {
      font-size: 26px;
      padding: 8px 60px 8px 0;

      &::placeholder {
        font-size: 20px;
      }
    }
  }

  .editor-toolbar {
    padding: 8px 12px;
    gap: 2px;

    .toolbar-divider {
      margin: 0 3px;
    }

    .toolbar-spacer {
      display: none;
    }

    .toolbar-group--right {
      display: none;
    }
  }

  .editor-panes {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 1fr;

    .editor-pane--edit {
      border-right: none;
      border-bottom: 2px solid $border-light;

      .dark & {
        border-color: #374151;
      }
    }

    .editor-pane {
      .editor-textarea,
      .editor-preview {
        padding: 14px;
        font-size: 13px;
      }

      .editor-preview {
        :deep(h1) {
          font-size: 22px;
        }

        :deep(h2) {
          font-size: 18px;
        }

        :deep(h3) {
          font-size: 16px;
        }

        :deep(pre) {
          padding: 14px;
          font-size: 12px;
        }
      }
    }
  }

  .editor-footer {
    padding: 10px 16px;
  }
}
</style>
