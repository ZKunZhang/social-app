<template>
  <div class="follow-button-wrapper">
    {{currentStatus}}
    <el-button
      v-if="currentStatus === 'none'"
      type="primary"
      :loading="loading"
      @click.stop="handleFollow"
    >
      关注
    </el-button>

    <el-button
      v-else-if="currentStatus === 'following'"
      type="info"
      :loading="loading"
      @click.stop="handleUnfollow"
    >
      已关注
    </el-button>

    <el-button
      v-else-if="currentStatus === 'followed_by'"
      type="primary"
      :loading="loading"
      @click.stop="handleFollow"
    >
      回关
    </el-button>

    <el-button
      v-else-if="currentStatus === 'mutual'"
      type="success"
      :loading="loading"
      @click.stop="handleUnfollow"
    >
      互相关注
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { followUser, unfollowUser } from '../api/follow'
import { useUserStore } from '../stores/user'

const props = defineProps({
  userId: {
    type: Number,
    required: true
  },
  initialStatus: {
    type: String,
    default: 'none' // none, following, followed_by, mutual
  }
})

const emit = defineEmits(['statusChange'])

const userStore = useUserStore()
const currentStatus = ref(props.initialStatus)
const loading = ref(false)

watch(() => props.initialStatus, (newVal) => {
  currentStatus.value = newVal
})

const handleFollow = async () => {
  // 检查是否是自己
  if (userStore.user?.id === props.userId) {
    ElMessage.warning('不能关注自己')
    return
  }

  loading.value = true
  try {
    await followUser(props.userId)

    // 更新状态
    if (currentStatus.value === 'followed_by') {
      currentStatus.value = 'mutual'
      ElMessage.success('关注成功，现在你们互相关注了')
    } else {
      currentStatus.value = 'following'
      ElMessage.success('关注成功')
    }

    emit('statusChange', currentStatus.value)
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '关注失败')
  } finally {
    loading.value = false
  }
}

const handleUnfollow = async () => {
  try {
    await ElMessageBox.confirm('确定要取消关注吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    loading.value = true
    await unfollowUser(props.userId)

    // 更新状态
    if (currentStatus.value === 'mutual') {
      currentStatus.value = 'followed_by'
      ElMessage.success('取消关注成功，对方仍然关注你')
    } else {
      currentStatus.value = 'none'
      ElMessage.success('取消关注成功')
    }

    emit('statusChange', currentStatus.value)
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '取消关注失败')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.follow-button-wrapper {
  width: 100%;
}

.follow-button-wrapper .el-button {
  width: 100%;
}
</style>
