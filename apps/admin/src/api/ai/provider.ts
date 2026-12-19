import request from '@/utils/request'

const providerPath = (provider) => `/ai/provider/${encodeURIComponent(provider)}`

export function listProviders(query) {
  return request({
    url: '/ai/provider',
    method: 'get',
    params: query
  })
}

export function getProvider(provider) {
  return request({
    url: providerPath(provider),
    method: 'get'
  })
}

export function addProvider(data) {
  return request({
    url: '/ai/provider',
    method: 'post',
    data
  })
}

export function updateProvider(provider, data) {
  return request({
    url: providerPath(provider),
    method: 'put',
    data
  })
}

export function delProvider(provider) {
  return request({
    url: providerPath(provider),
    method: 'delete'
  })
}

export function toggleProvider(provider, isEnabled) {
  return request({
    url: `${providerPath(provider)}/toggle`,
    method: 'patch',
    data: { isEnabled }
  })
}

export function bootstrapBuiltinProviders() {
  return request({
    url: '/ai/provider/bootstrap-builtin',
    method: 'post'
  })
}

export function listProviderModels(provider) {
  return request({
    url: `${providerPath(provider)}/models`,
    method: 'get'
  })
}

export function addProviderModel(provider, data) {
  return request({
    url: `${providerPath(provider)}/models`,
    method: 'post',
    data
  })
}

export function delProviderModel(provider, modelId) {
  return request({
    url: `${providerPath(provider)}/models/${encodeURIComponent(modelId)}`,
    method: 'delete'
  })
}

export function syncProviderModels(provider) {
  return request({
    url: `${providerPath(provider)}/models/sync`,
    method: 'post',
    data: {}
  })
}

export function listUsage(query) {
  return request({
    url: '/ai/usage',
    method: 'get',
    params: query
  })
}
