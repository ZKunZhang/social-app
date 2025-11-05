import request from './request'

// 用户注册
export const register = (data: any) => {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

// 用户登录
export const login = (data: any) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}
