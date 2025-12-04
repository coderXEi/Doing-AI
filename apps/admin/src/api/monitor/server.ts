import request from '@/utils/request'

// Retrieve runtime server metrics
export function getServer() {
  return request({
    url: '/monitor/server',
    method: 'get'
  })
}