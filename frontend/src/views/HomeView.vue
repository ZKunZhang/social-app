<template>
  <div class="home-view">
    <el-container>
      <el-main>
        <div class="content-wrapper">
          <!-- 发帖组件 -->
          <post-create @published="handlePublished" />

          <!-- 帖子流 -->
          <div v-if="loading && posts.length === 0" class="loading-wrapper">
            <el-skeleton :rows="5" animated />
          </div>

          <div v-else-if="posts.length === 0" class="empty-wrapper">
            <el-empty description="暂无帖子">
              <template #extra>
                <p>快去关注一些用户吧</p>
                <el-button type="primary" @click="$router.push('/users')">
                  发现用户
                </el-button>
              </template>
            </el-empty>
          </div>

          <div v-else>
            <post-card
              v-for="post in posts"
              :key="post.id"
              :post="post"
              @delete="handleDelete"
              @repost="handleRepost"
            />

            <!-- 加载更多 -->
            <div v-if="hasMore" class="load-more">
              <el-button
                :loading="loadingMore"
                @click="loadMore"
              >
                加载更多
              </el-button>
            </div>

            <div v-else class="no-more">
              没有更多了
            </div>
          </div>
        </div>
      </el-main>
    </el-container>

    <!-- 转发对话框 -->
    <el-dialog v-model="repostDialogVisible" title="转发" width="500px">
      <el-input
        v-model="repostContent"
        type="textarea"
        :rows="3"
        placeholder="说点什么..."
        maxlength="200"
        show-word-limit
      />

      <template #footer>
        <el-button @click="repostDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="reposting"
          @click="submitRepost"
        >
          转发
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import PostCreate from '../components/PostCreate.vue'
import PostCard from '../components/PostCard.vue'
import { getFeed } from '../api/post'
import { repostPost } from '../api/post'

const posts = ref<any[]>([])
const loading = ref(false)
const loadingMore = ref(false)
const page = ref(1)
const limit = ref(10)
const total = ref(0)
const hasMore = ref(true)

// 转发相关
const repostDialogVisible = ref(false)
const repostContent = ref('')
const reposting = ref(false)
const currentRepostPost = ref<any>(null)

onMounted(() => {
  loadPosts()
})

const loadPosts = async () => {
  loading.value = true
  try {
    const response: any = await getFeed({
      page: page.value,
      limit: limit.value
    })

    if (response.success) {
      posts.value = response.posts
      total.value = response.total
      hasMore.value = posts.value.length < total.value
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const loadMore = async () => {
  loadingMore.value = true
  page.value++

  try {
    const response: any = await getFeed({
      page: page.value,
      limit: limit.value
    })

    if (response.success) {
      posts.value.push(...response.posts)
      hasMore.value = posts.value.length < response.total
    }
  } catch (error: any) {
    ElMessage.error('加载失败')
    page.value--
  } finally {
    loadingMore.value = false
  }
}

const handlePublished = (post: any) => {
  posts.value.unshift(post)
  total.value++
}

const handleDelete = (postId: number) => {
  const index = posts.value.findIndex(p => p.id === postId)
  if (index !== -1) {
    posts.value.splice(index, 1)
    total.value--
  }
}

const handleRepost = (post: any) => {
  currentRepostPost.value = post
  repostContent.value = ''
  repostDialogVisible.value = true
}

const submitRepost = async () => {
  if (!currentRepostPost.value) return

  reposting.value = true
  try {
    const response: any = await repostPost(currentRepostPost.value.id, {
      content: repostContent.value
    })

    if (response.success) {
      ElMessage.success('转发成功')
      posts.value.unshift(response.post)
      total.value++
      repostDialogVisible.value = false
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '转发失败')
  } finally {
    reposting.value = false
  }
}
</script>

<style scoped>
.home-view {
  background-color: #f5f7fa;
  min-height: 100vh;
}

.content-wrapper {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.loading-wrapper,
.empty-wrapper {
  padding: 40px 0;
}

.load-more {
  text-align: center;
  padding: 20px 0;
}

.no-more {
  text-align: center;
  padding: 20px 0;
  color: #999;
  font-size: 14px;
}
</style>
