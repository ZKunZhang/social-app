<template>
  <div class="users-view">
    <el-container>
      <el-main>
        <div class="content-wrapper">
          <el-card>
            <template #header>
              <div class="header">
                <h2>发现用户</h2>
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索用户名或邮箱"
                  clearable
                  style="width: 300px"
                  @input="handleSearch"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>
            </template>

            <div v-if="loading && users.length === 0" class="loading-wrapper">
              <el-skeleton :rows="5" animated />
            </div>

            <div v-else-if="users.length === 0" class="empty-wrapper">
              <el-empty description="没有找到用户" />
            </div>

            <div v-else class="users-grid">
              <user-card
                v-for="user in users"
                :key="user.id"
                :user="user"
                :follow-status="user.followStatus || 'none'"
                @status-change="(newStatus) => handleStatusChange(user.id, newStatus)"
              />
            </div>

            <div v-if="total > limit" class="pagination">
              <el-pagination
                v-model:current-page="page"
                v-model:page-size="limit"
                :page-sizes="[12, 24, 48]"
                :total="total"
                layout="total, sizes, prev, pager, next"
                @size-change="handleSizeChange"
                @current-change="handlePageChange"
              />
            </div>
          </el-card>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import UserCard from '../components/UserCard.vue'
import { getUsers } from '../api/user'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()

const users = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const limit = ref(12)
const total = ref(0)
const searchKeyword = ref('')
let searchTimer: any = null

onMounted(() => {
  loadUsers()
})

const loadUsers = async () => {
  loading.value = true
  try {
    const response: any = await getUsers({
      page: page.value,
      limit: limit.value,
      search: searchKeyword.value
    })

    if (response.success) {
      users.value = response.users.filter((user: any) => user.id !== userStore.user?.id)
      total.value = response.total
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(() => {
    page.value = 1
    loadUsers()
  }, 500)
}

const handlePageChange = () => {
  loadUsers()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleSizeChange = () => {
  page.value = 1
  loadUsers()
}

const handleStatusChange = (userId: number, newStatus: string) => {
  // 更新本地用户列表中的关注状态
  const user = users.value.find(u => u.id === userId)
  if (user) {
    user.followStatus = newStatus
  }
}
</script>

<style scoped>
.users-view {
  background-color: #f5f7fa;
  min-height: 100vh;
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h2 {
  margin: 0;
}

.loading-wrapper,
.empty-wrapper {
  padding: 40px 0;
}

.users-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}
</style>
