import request from './request'

// 获取统计信息
export const getAdminStats = () => {
  return request({
    url: '/admin/stats',
    method: 'get'
  })
}

// 获取所有用户列表
export const getAdminUsers = (params: any) => {
  return request({
    url: '/admin/users',
    method: 'get',
    params
  })
}

// 删除用户
export const deleteAdminUser = (userId: number) => {
  return request({
    url: `/admin/users/${userId}`,
    method: 'delete'
  })
}

// 获取所有帖子列表
export const getAdminPosts = (params: any) => {
  return request({
    url: '/admin/posts',
    method: 'get',
    params
  })
}

// 删除帖子
export const deleteAdminPost = (postId: number) => {
  return request({
    url: `/admin/posts/${postId}`,
    method: 'delete'
  })
}
