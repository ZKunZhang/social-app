<template>
  <el-card class="post-create-card">
    <el-form @submit.prevent="handleSubmit">
      <el-form-item>
        <el-input
          v-model="content"
          type="textarea"
          :rows="4"
          placeholder="分享新鲜事..."
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <!-- 图片预览 -->
      <div v-if="imageList.length > 0" class="image-preview-list">
        <div
          v-for="(img, index) in imageList"
          :key="index"
          class="image-preview-item"
        >
          <el-image :src="img" fit="cover" class="preview-image" />
          <el-icon class="delete-icon" @click="removeImage(index)">
            <CircleClose />
          </el-icon>
        </div>
      </div>

      <el-form-item>
        <div class="action-bar">
          <el-upload
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            :before-upload="beforeUpload"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            accept="image/jpeg,image/jpg,image/png,image/gif"
            :disabled="imageList.length >= 9"
          >
            <el-button
              :icon="Picture"
              :disabled="imageList.length >= 9"
              text
            >
              图片 ({{ imageList.length }}/9)
            </el-button>
          </el-upload>

          <el-button
            type="primary"
            :loading="loading"
            :disabled="!content.trim()"
            @click="handleSubmit"
          >
            发布
          </el-button>
        </div>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { createPost } from '../api/post'

const emit = defineEmits(['published'])

const content = ref('')
const imageList = ref<string[]>([])
const loading = ref(false)

const uploadUrl = computed(() => {
  return (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api') + '/posts/upload'
})

const uploadHeaders = computed(() => {
  const token = localStorage.getItem('token')
  return {
    Authorization: `Bearer ${token}`
  }
})

const beforeUpload = (file: File) => {
  const isImage = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'].includes(file.type)
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传 JPG/PNG/GIF 格式的图片')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }
  return true
}

const handleUploadSuccess = (response: any) => {
  if (response.success) {
    imageList.value.push(response.url)
    ElMessage.success('图片上传成功')
  }
}

const handleUploadError = () => {
  ElMessage.error('图片上传失败')
}

const removeImage = (index: number) => {
  imageList.value.splice(index, 1)
}

const handleSubmit = async () => {
  if (!content.value.trim()) {
    ElMessage.warning('请输入内容')
    return
  }

  loading.value = true
  try {
    const response: any = await createPost({
      content: content.value,
      images: imageList.value
    })

    if (response.success) {
      ElMessage.success('发布成功')
      content.value = ''
      imageList.value = []
      emit('published', response.post)
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '发布失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.post-create-card {
  margin-bottom: 16px;
}

.image-preview-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.image-preview-item {
  position: relative;
  width: 100%;
  height: 120px;
}

.preview-image {
  width: 100%;
  height: 100%;
  border-radius: 8px;
}

.delete-icon {
  position: absolute;
  top: 4px;
  right: 4px;
  font-size: 20px;
  color: #fff;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 0.3s;
}

.delete-icon:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
</style>
