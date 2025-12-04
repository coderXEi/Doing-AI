export function apiTempalte(options) {
  const { BusinessName, moduleName, functionName, businessName, primaryKey } = options;
  return `
    import request from '@/utils/request'
    // Query ${functionName} list
    export function list${BusinessName}(query) {
    return request({
        url: '/${moduleName}/${businessName}/list',
        method: 'get',
        params: query
    })
    }
    // Query ${functionName} detail
    export function get${BusinessName}(${primaryKey}) {
    return request({
        url: '/${moduleName}/${businessName}/' + ${primaryKey},
        method: 'get'
    })
    }
    
    // Create ${functionName}
    export function add${BusinessName}(data) {
    return request({
        url: '/${moduleName}/${businessName}',
        method: 'post',
        data: data
    })
    }

    // Update ${functionName}
    export function update${BusinessName}(data) {
    return request({
        url: '/${moduleName}/${businessName}',
        method: 'put',
        data: data
    })
    }

    // Delete ${functionName}
    export function del${BusinessName}(${primaryKey}) {
    return request({
        url: '/${moduleName}/${businessName}/' + ${primaryKey},
        method: 'delete'
    })
    }

    `;
}
