<template>
  <el-card class="user-card" shadow="hover" @click="goToProfile">
    <div class="user-card-header">
      <el-avatar :src="user.avatar_url || defaultAvatar" :size="60" />
    </div>

    <div class="user-card-body">
      <h3 class="username">{{ user.username }}</h3>
      <p class="user-bio">{{ user.bio || '这个人很懒，什么都没写...' }}</p>
    </div>

    <div class="user-card-footer" @click.stop>
      <follow-button
        :user-id="user.id"
        :initial-status="followStatus"
        @status-change="handleStatusChange"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import FollowButton from './FollowButton.vue'

const props = defineProps({
  user: {
    type: Object,
    required: true
  },
  followStatus: {
    type: String,
    default: 'none'
  }
})

const emit = defineEmits(['statusChange'])

const router = useRouter()
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const goToProfile = () => {
  router.push(`/users/${props.user.id}`)
}

const handleStatusChange = (newStatus: string) => {
  emit('statusChange', newStatus)
}
</script>

<style scoped>
.user-card {
  cursor: pointer;
  transition: transform 0.3s;
}

.user-card:hover {
  transform: translateY(-4px);
}

.user-card-header {
  text-align: center;
  padding: 16px 0;
}

.user-card-body {
  text-align: center;
  padding: 12px 0;
  min-height: 80px;
}

.username {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.user-bio {
  margin: 0;
  font-size: 13px;
  color: #999;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.user-card-footer {
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}
</style>
