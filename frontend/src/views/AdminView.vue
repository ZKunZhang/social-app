<template>
  <div class="admin-view">
    <el-container>
      <el-main>
        <div class="content-wrapper">
          <h1>管理员控制台</h1>

          <!-- 统计信息 -->
          <el-row :gutter="20" class="stats-row">
            <el-col :span="6">
              <el-card class="stat-card">
                <el-statistic title="总用户数" :value="stats.totalUsers">
                  <template #prefix>
                    <el-icon><User /></el-icon>
                  </template>
                </el-statistic>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card">
                <el-statistic title="总帖子数" :value="stats.totalPosts">
                  <template #prefix>
                    <el-icon><Document /></el-icon>
                  </template>
                </el-statistic>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card">
                <el-statistic title="关注关系数" :value="stats.totalFollows">
                  <template #prefix>
                    <el-icon><Connection /></el-icon>
                  </template>
                </el-statistic>
              </el-card>
            </el-col>
          </el-row>

          <!-- 标签页 -->
          <el-tabs v-model="activeTab" class="admin-tabs">
            <!-- 用户管理 -->
            <el-tab-pane label="用户管理" name="users">
              <div class="tab-header">
                <el-input
                  v-model="usersSearch"
                  placeholder="搜索用户"
                  clearable
                  style="width: 300px"
                  @input="handleUsersSearch"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>

              <el-table
                :data="users"
                style="width: 100%"
                v-loading="usersLoading"
              >
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column label="用户名" width="150">
                  <template #default="{ row }">
                    <div class="user-info">
                      <el-avatar :src="row.avatar_url" :size="32" />
                      <span>{{ row.username }}</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="email" label="邮箱" />
                <el-table-column label="角色" width="100">
                  <template #default="{ row }">
                    <el-tag v-if="row.role === 'admin'" type="danger">管理员</el-tag>
                    <el-tag v-else>普通用户</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="注册时间" width="180">
                  <template #default="{ row }">
                    {{ formatDate(row.created_at) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button
                      v-if="row.role !== 'admin'"
                      type="danger"
                      size="small"
                      @click="handleDeleteUser(row)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="pagination">
                <el-pagination
                  v-model:current-page="usersPage"
                  v-model:page-size="usersLimit"
                  :total="usersTotal"
                  layout="total, prev, pager, next"
                  @current-change="loadUsers"
                />
              </div>
            </el-tab-pane>

            <!-- 帖子管理 -->
            <el-tab-pane label="帖子管理" name="posts">
              <el-table
                :data="posts"
                style="width: 100%"
                v-loading="postsLoading"
              >
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column label="用户" width="150">
                  <template #default="{ row }">
                    <div class="user-info">
                      <el-avatar :src="row.avatar_url" :size="32" />
                      <span>{{ row.username }}</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="内容" min-width="300">
                  <template #default="{ row }">
                    <div class="post-content">
                      {{ row.content }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="发布时间" width="180">
                  <template #default="{ row }">
                    {{ formatDate(row.created_at) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button
                      type="danger"
                      size="small"
                      @click="handleDeletePost(row)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="pagination">
                <el-pagination
                  v-model:current-page="postsPage"
                  v-model:page-size="postsLimit"
                  :total="postsTotal"
                  layout="total, prev, pager, next"
                  @current-change="loadPosts"
                />
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getAdminStats,
  getAdminUsers,
  deleteAdminUser,
  getAdminPosts,
  deleteAdminPost
} from '../api/admin'

const activeTab = ref('users')

// 统计信息
const stats = ref({
  totalUsers: 0,
  totalPosts: 0,
  totalFollows: 0
})

// 用户列表
const users = ref<any[]>([])
const usersLoading = ref(false)
const usersPage = ref(1)
const usersLimit = ref(20)
const usersTotal = ref(0)
const usersSearch = ref('')
let usersSearchTimer: any = null

// 帖子列表
const posts = ref<any[]>([])
const postsLoading = ref(false)
const postsPage = ref(1)
const postsLimit = ref(20)
const postsTotal = ref(0)

onMounted(() => {
  loadStats()
  loadUsers()
  loadPosts()
})

const loadStats = async () => {
  try {
    const response: any = await getAdminStats()
    if (response.success) {
      stats.value = response.stats
    }
  } catch (error) {
    console.error('Load stats error:', error)
  }
}

const loadUsers = async () => {
  usersLoading.value = true
  try {
    const response: any = await getAdminUsers({
      page: usersPage.value,
      limit: usersLimit.value,
      search: usersSearch.value
    })

    if (response.success) {
      users.value = response.users
      usersTotal.value = response.total
    }
  } catch (error: any) {
    ElMessage.error('加载用户列表失败')
  } finally {
    usersLoading.value = false
  }
}

const handleUsersSearch = () => {
  if (usersSearchTimer) {
    clearTimeout(usersSearchTimer)
  }

  usersSearchTimer = setTimeout(() => {
    usersPage.value = 1
    loadUsers()
  }, 500)
}

const handleDeleteUser = async (user: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.username}" 吗？此操作将删除该用户的所有数据，包括帖子和关注关系。`,
      '警告',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteAdminUser(user.id)
    ElMessage.success('删除成功')
    loadUsers()
    loadStats()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const loadPosts = async () => {
  postsLoading.value = true
  try {
    const response: any = await getAdminPosts({
      page: postsPage.value,
      limit: postsLimit.value
    })

    if (response.success) {
      posts.value = response.posts
      postsTotal.value = response.total
    }
  } catch (error: any) {
    ElMessage.error('加载帖子列表失败')
  } finally {
    postsLoading.value = false
  }
}

const handleDeletePost = async (post: any) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条帖子吗？',
      '提示',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteAdminPost(post.id)
    ElMessage.success('删除成功')
    loadPosts()
    loadStats()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}
</script>

<style scoped>
.admin-view {
  background-color: #f5f7fa;
  min-height: 100vh;
}

.content-wrapper {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.content-wrapper h1 {
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
}

.admin-tabs {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}

.tab-header {
  margin-bottom: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.post-content {
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
