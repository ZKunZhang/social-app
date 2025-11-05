import request from './request'

// 获取当前用户信息
export const getCurrentUser = () => {
  return request({
    url: '/users/me',
    method: 'get'
  })
}

// 更新用户信息
export const updateUser = (data: any) => {
  return request({
    url: '/users/me',
    method: 'put',
    data
  })
}

// 获取用户列表
export const getUsers = (params: any) => {
  return request({
    url: '/users',
    method: 'get',
    params
  })
}

// 获取指定用户信息
export const getUserById = (userId: number) => {
  return request({
    url: `/users/${userId}`,
    method: 'get'
  })
}

// 获取关注列表
export const getFollowing = (userId: number, params: any) => {
  return request({
    url: `/users/${userId}/following`,
    method: 'get',
    params
  })
}

// 获取粉丝列表
export const getFollowers = (userId: number, params: any) => {
  return request({
    url: `/users/${userId}/followers`,
    method: 'get',
    params
  })
}

// 获取互相关注列表
export const getMutualFollows = (userId: number, params: any) => {
  return request({
    url: `/users/${userId}/mutual-follows`,
    method: 'get',
    params
  })
}

// 获取用户帖子列表
export const getUserPosts = (userId: number, params: any) => {
  return request({
    url: `/users/${userId}/posts`,
    method: 'get',
    params
  })
}
