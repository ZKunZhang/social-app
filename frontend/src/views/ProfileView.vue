<template>
  <div class="profile-view">
    <el-container>
      <el-main>
        <div class="content-wrapper">
          <el-card>
            <template #header>
              <h2>个人设置</h2>
            </template>

            <el-form
              ref="formRef"
              :model="form"
              :rules="rules"
              label-width="100px"
              v-loading="loading"
            >
              <el-form-item label="头像">
                <div class="avatar-uploader">
                  <el-avatar :src="form.avatar_url || defaultAvatar" :size="80" />
                  <el-upload
                    :action="uploadUrl"
                    :headers="uploadHeaders"
                    :show-file-list="false"
                    :before-upload="beforeUpload"
                    :on-success="handleAvatarSuccess"
                    accept="image/jpeg,image/jpg,image/png"
                  >
                    <el-button type="primary" size="small" style="margin-left: 16px">
                      上传头像
                    </el-button>
                  </el-upload>
                </div>
              </el-form-item>

              <el-form-item label="用户名" prop="username">
                <el-input v-model="form.username" maxlength="50" show-word-limit />
              </el-form-item>

              <el-form-item label="邮箱">
                <el-input v-model="form.email" disabled />
                <span class="tip">邮箱</span>
              </el-form-item>

              <el-form-item label="个人简介" prop="bio">
                <el-input
                  v-model="form.bio"
                  type="textarea"
                  :rows="4"
                  maxlength="200"
                  show-word-limit
                  placeholder="个人简介"
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" :loading="saving" @click="handleSave">
                  保存
                </el-button>
                <el-button @click="handleReset">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '../stores/user'
import { updateUser } from '../api/user'

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)
const saving = ref(false)

const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const form = ref({
  username: '',
  email: '',
  avatar_url: '',
  bio: ''
})

const originalForm = ref({...form.value})

const uploadUrl = computed(() => {
  return (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api') + '/posts/upload'
})

const uploadHeaders = computed(() => {
  const token = localStorage.getItem('token')
  return {
    Authorization: `Bearer ${token}`
  }
})

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 50, message: '用户名长度在3-50个字符', trigger: 'blur' }
  ],
  bio: [
    { max: 200, message: '个人简介长度不超过200个字符', trigger: 'blur' }
  ]
}

onMounted(() => {
  loadUserInfo()
})

const loadUserInfo = () => {
  loading.value = true
  if (userStore.user) {
    form.value = {
      username: userStore.user.username || '',
      email: userStore.user.email || '',
      avatar_url: userStore.user.avatar_url || '',
      bio: userStore.user.bio || ''
    }
    originalForm.value = {...form.value}
  }
  loading.value = false
}

const beforeUpload = (file: File) => {
  const isImage = ['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('请上传JPG/PNG图片')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不超过2MB')
    return false
  }
  return true
}

const handleAvatarSuccess = (response: any) => {
  if (response.success) {
    form.value.avatar_url = response.url
    ElMessage.success('上传成功')
  }
}

const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        const response: any = await updateUser({
          username: form.value.username,
          avatar_url: form.value.avatar_url,
          bio: form.value.bio
        })

        if (response.success) {
          ElMessage.success('保存成功')
          // 更新 store - 获取当前用户信息
          await userStore.fetchCurrentUser()
          originalForm.value = {...form.value}
        }
      } catch (error: any) {
        ElMessage.error(error.response?.data?.message || '保存失败')
      } finally {
        saving.value = false
      }
    }
  })
}

const handleReset = () => {
  form.value = {...originalForm.value}
}
</script>

<style scoped>
.profile-view {
  background-color: #f5f7fa;
  min-height: 100vh;
}

.content-wrapper {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.content-wrapper h2 {
  margin: 0;
}

.avatar-uploader {
  display: flex;
  align-items: center;
}

.tip {
  font-size: 12px;
  color: #999;
  margin-left: 8px;
}
</style>
