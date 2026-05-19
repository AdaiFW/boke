import request from '@/utils/request'

export function login(data) {
  return request.post('/users/login', data)
}

export function register(data) {
  return request.post('/users/register', data)
}

export function getProfile() {
  return request.get('/users/profile')
}

export function updateProfile(data) {
  return request.put('/users/profile', data)
}

export function getMyArticles(params) {
  return request.get('/users/articles', { params })
}

export function getMyComments(params) {
  return request.get('/users/comments', { params })
}
