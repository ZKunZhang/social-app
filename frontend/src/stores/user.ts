import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, register as registerApi } from '../api/auth'
import { getCurrentUser } from '../api/user'
import { ElMessage } from 'element-plus'
import router from '../router'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const isAuthenticated = ref(!!token.value)

  // 登录
  const login = async (credentials: any) => {
    try {
      const response: any = await loginApi(credentials)
      if (response.success) {
        token.value = response.token
        user.value = response.user
        isAuthenticated.value = true

        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(response.user))

        ElMessage.success('登录成功')
        router.push('/')
      }
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  // 注册
  const register = async (userData: any) => {
    try {
      const response: any = await registerApi(userData)
      if (response.success) {
        token.value = response.token
        user.value = response.user
        isAuthenticated.value = true

        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(response.user))

        ElMessage.success('注册成功')
        router.push('/')
      }
    } catch (error) {
      console.error('Register error:', error)
      throw error
    }
  }

  // 登出
  const logout = () => {
    token.value = ''
    user.value = null
    isAuthenticated.value = false

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    ElMessage.success('已退出登录')
    router.push('/login')
  }

  // 获取当前用户信息
  const fetchCurrentUser = async () => {
    try {
      const response: any = await getCurrentUser()
      if (response.success) {
        user.value = response.user
        localStorage.setItem('user', JSON.stringify(response.user))
      }
    } catch (error) {
      console.error('Fetch current user error:', error)
    }
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout,
    fetchCurrentUser
  }
})
