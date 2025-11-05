<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from './stores/user'

const router = useRouter()
const userStore = useUserStore()

const showNavbar = computed(() => {
  return userStore.isAuthenticated
})

const isAdmin = computed(() => {
  return userStore.user?.role === 'admin'
})

const handleLogout = () => {
  userStore.logout()
}
</script>

<template>
  <div id="app">
    <!-- 导航栏 -->
    <el-header v-if="showNavbar" class="navbar" height="60px">
      <div class="navbar-content">
        <div class="navbar-brand" @click="router.push('/')">
          <el-icon :size="24"><ChatDotRound /></el-icon>
          <span>社交应用</span>
        </div>

        <el-menu
          mode="horizontal"
          :default-active="$route.path"
          :router="true"
          class="navbar-menu"
        >
          <el-menu-item index="/">
            <el-icon><HomeFilled /></el-icon>
            首页
          </el-menu-item>

          <el-menu-item index="/users">
            <el-icon><UserFilled /></el-icon>
            发现
          </el-menu-item>

          <el-menu-item v-if="isAdmin" index="/admin">
            <el-icon><Tools /></el-icon>
            管理后台
          </el-menu-item>

          <el-sub-menu index="profile">
            <template #title>
              <el-avatar :src="userStore.user?.avatar_url" :size="32" />
            </template>
            <el-menu-item index="/profile">
              <el-icon><Setting /></el-icon>
              个人设置
            </el-menu-item>
            <el-menu-item :index="`/users/${userStore.user?.id}`">
              <el-icon><User /></el-icon>
              我的主页
            </el-menu-item>
            <el-menu-item @click="handleLogout">
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </div>
    </el-header>

    <!-- 主内容区 -->
    <RouterView />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.navbar {
  background-color: #fff;
  border-bottom: 1px solid #e0e0e0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 20px;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
  cursor: pointer;
  user-select: none;
}

.navbar-brand:hover {
  opacity: 0.8;
}

.navbar-menu {
  border: none;
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.el-menu--horizontal {
  border-bottom: none;
}
</style>
