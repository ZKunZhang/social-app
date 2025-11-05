import request from './request'

// 创建帖子
export const createPost = (data: any) => {
  return request({
    url: '/posts',
    method: 'post',
    data
  })
}

// 获取帖子流
export const getFeed = (params: any) => {
  return request({
    url: '/posts/feed',
    method: 'get',
    params
  })
}

// 获取单个帖子详情
export const getPostById = (postId: number) => {
  return request({
    url: `/posts/${postId}`,
    method: 'get'
  })
}

// 删除帖子
export const deletePost = (postId: number) => {
  return request({
    url: `/posts/${postId}`,
    method: 'delete'
  })
}

// 转发帖子
export const repostPost = (postId: number, data: any) => {
  return request({
    url: `/posts/${postId}/repost`,
    method: 'post',
    data
  })
}

// 上传图片
export const uploadImage = (file: File) => {
  const formData = new FormData()
  formData.append('image', file)

  return request({
    url: '/posts/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
