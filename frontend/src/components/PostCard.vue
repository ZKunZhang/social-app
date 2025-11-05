<template>
  <el-card class="post-card" shadow="hover">
    <!-- 用户信息 -->
    <div class="post-header">
      <div class="user-info" @click="goToProfile">
        <el-avatar :src="post.avatar_url || defaultAvatar" :size="40" />
        <div class="user-details">
          <div class="username">{{ post.username }}</div>
          <div class="post-time">{{ formatTime(post.created_at) }}</div>
        </div>
      </div>

      <!-- 删除按钮（仅自己的帖子） -->
      <el-dropdown v-if="isOwner" trigger="click">
        <el-icon class="more-icon"><MoreFilled /></el-icon>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleDelete">
              <el-icon><Delete /></el-icon>
              删除
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 帖子内容 -->
    <div class="post-content">
      <p>{{ post.content }}</p>

      <!-- 图片展示 -->
      <div v-if="post.images && post.images.length > 0" class="post-images">
        <el-image
          v-for="(img, index) in post.images"
          :key="index"
          :src="getImageUrl(img)"
          :preview-src-list="post.images.map(i => getImageUrl(i))"
          :initial-index="index"
          fit="cover"
          class="post-image"
        />
      </div>

      <!-- 转发的原帖 -->
      <div v-if="post.is_repost && post.original_content" class="repost-content">
        <div class="repost-header">
          <el-icon><Share /></el-icon>
          <span>@{{ post.original_username }}</span>
        </div>
        <p>{{ post.original_content }}</p>
        <div v-if="post.original_images && post.original_images.length > 0" class="post-images">
          <el-image
            v-for="(img, index) in post.original_images"
            :key="index"
            :src="getImageUrl(img)"
            :preview-src-list="post.original_images.map(i => getImageUrl(i))"
            :initial-index="index"
            fit="cover"
            class="post-image small"
          />
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="post-actions">
      <el-button text @click="handleRepost">
        <el-icon><Share /></el-icon>
        转发
      </el-button>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessageBox, ElMessage } from 'element-plus'
import { deletePost } from '../api/post'

const props = defineProps({
  post: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['delete', 'repost'])

const router = useRouter()
const userStore = useUserStore()

const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const isOwner = computed(() => {
  return userStore.user?.id === props.post.user_id
})

const getImageUrl = (url: string) => {
  if (url.startsWith('http')) {
    return url
  }
  return import.meta.env.VITE_API_BASE_URL?.replace('/api', '') + url
}

const formatTime = (time: string) => {
  const now = new Date()
  const postTime = new Date(time)
  const diff = Math.floor((now.getTime() - postTime.getTime()) / 1000)

  if (diff < 60) {
    return '刚刚'
  } else if (diff < 3600) {
    return `${Math.floor(diff / 60)}分钟前`
  } else if (diff < 86400) {
    return `${Math.floor(diff / 3600)}小时前`
  } else if (diff < 604800) {
    return `${Math.floor(diff / 86400)}天前`
  } else {
    return postTime.toLocaleDateString()
  }
}

const goToProfile = () => {
  router.push(`/users/${props.post.user_id}`)
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除这条帖子吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deletePost(props.post.id)
    ElMessage.success('删除成功')
    emit('delete', props.post.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleRepost = () => {
  emit('repost', props.post)
}
</script>

<style scoped>
.post-card {
  margin-bottom: 16px;
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.user-info:hover .username {
  color: #409eff;
}

.user-details {
  margin-left: 12px;
}

.username {
  font-weight: 500;
  font-size: 14px;
  color: #333;
  transition: color 0.3s;
}

.post-time {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}

.more-icon {
  cursor: pointer;
  font-size: 20px;
  color: #999;
}

.more-icon:hover {
  color: #333;
}

.post-content p {
  margin: 0 0 12px 0;
  line-height: 1.6;
  color: #333;
  word-break: break-word;
}

.post-images {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}

.post-images:has(.post-image:nth-child(1):nth-last-child(1)) {
  grid-template-columns: 1fr;
}

.post-images:has(.post-image:nth-child(1):nth-last-child(2)),
.post-images:has(.post-image:nth-child(1):nth-last-child(4)) {
  grid-template-columns: repeat(2, 1fr);
}

.post-images:has(.post-image:nth-child(1):nth-last-child(3)),
.post-images:has(.post-image:nth-child(1):nth-last-child(n+5)) {
  grid-template-columns: repeat(3, 1fr);
}

.post-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  cursor: pointer;
}

.post-image.small {
  height: 120px;
}

.repost-content {
  margin-top: 12px;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 8px;
  border-left: 3px solid #409eff;
}

.repost-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  color: #409eff;
  font-size: 14px;
}

.repost-content p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.post-actions {
  display: flex;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
  margin-top: 12px;
}
</style>
