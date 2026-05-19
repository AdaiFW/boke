import request from '@/utils/request'

export function getComments(articleId, params) {
  return request.get(`/comments/article/${articleId}`, { params })
}

export function createComment(articleId, data) {
  return request.post(`/comments/article/${articleId}`, data)
}

export function deleteComment(id) {
  return request.delete(`/comments/${id}`)
}

export function likeComment(id) {
  return request.post(`/comments/${id}/like`)
}
