import request from './request'

// 关注用户
export const followUser = (userId: number) => {
  return request({
    url: `/follow/${userId}`,
    method: 'post'
  })
}

// 取消关注
export const unfollowUser = (userId: number) => {
  return request({
    url: `/follow/${userId}`,
    method: 'delete'
  })
}
