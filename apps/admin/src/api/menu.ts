import request from '@/utils/request'

// Fetch dynamic menu routes
export const getRouters = () => {
  return request({
    url: '/getRouters',
    method: 'get'
  })
}