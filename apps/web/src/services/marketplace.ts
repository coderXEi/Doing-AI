import { request } from '@/utils/request';

export type ApiResponse<T = any> = Marketplace.ResultData<T>;
export type ExtensionMarketplace = Marketplace.ExtensionMarketplace;
export type ExtensionInstallation = Marketplace.ExtensionInstallation;
export type ExtensionQueryParams = Marketplace.ExtensionQueryParams;
export type ExtensionListResponse = Marketplace.ExtensionListResponse;
export type CreateExtensionData = Marketplace.CreateExtensionData;
export type UpdateExtensionData = Marketplace.UpdateExtensionData;
export type ExtensionType = Marketplace.ExtensionType;

/**
 * 扩展类型映射（后端可配置的值）
 */
export const ExtensionTypeMap = {
  extension: 'plugin',
  mcp: 'mcp',
  agent: 'agent',
} as const satisfies Record<string, ExtensionType>;

/**
 * 扩展市场API服务
 */
export class ExtensionMarketplaceService {
  private static readonly basePath = '/ai/marketplace';

  /**
   * 获取扩展列表
   */
  static async getExtensions(
    params?: ExtensionQueryParams,
  ): Promise<ApiResponse<ExtensionListResponse>> {
    return request.get(this.basePath, { params });
  }

  /**
   * 获取扩展详情
   */
  static async getExtension(id: string): Promise<ApiResponse<ExtensionMarketplace>> {
    return request.get(`${this.basePath}/${id}`);
  }

  /**
   * 创建扩展
   */
  static async createExtension(
    data: CreateExtensionData,
  ): Promise<ApiResponse<ExtensionMarketplace>> {
    return request.post(this.basePath, data);
  }

  /**
   * 更新扩展
   */
  static async updateExtension(
    id: string,
    data: UpdateExtensionData,
  ): Promise<ApiResponse<ExtensionMarketplace>> {
    return request.put(`${this.basePath}/${id}`, data);
  }

  /**
   * 删除扩展
   */
  static async deleteExtension(id: string): Promise<ApiResponse<void>> {
    return request.delete(`${this.basePath}/${id}`);
  }

  /**
   * 记录扩展下载
   */
  static async recordDownload(id: string): Promise<ApiResponse<ExtensionMarketplace>> {
    return request.post(`${this.basePath}/${id}/download`);
  }

  /**
   * 获取分类列表
   */
  static async getCategories(): Promise<ApiResponse<string[]>> {
    return request.get(`${this.basePath}/categories/list`);
  }

  /**
   * 获取精选扩展
   */
  static async getFeaturedExtensions(limit?: number): Promise<ApiResponse<ExtensionMarketplace[]>> {
    return request.get(`${this.basePath}/featured/list`, { params: { limit } });
  }

  /**
   * 获取热门扩展
   */
  static async getPopularExtensions(limit?: number): Promise<ApiResponse<ExtensionMarketplace[]>> {
    return request.get(`${this.basePath}/popular/list`, { params: { limit } });
  }

  /**
   * 安装扩展
   */
  static async installExtension(id: string): Promise<ApiResponse<ExtensionInstallation>> {
    return request.post(`${this.basePath}/${id}/install`);
  }

  /**
   * 卸载扩展
   */
  static async uninstallExtension(id: string): Promise<ApiResponse<ExtensionInstallation>> {
    return request.delete(`${this.basePath}/${id}/install`);
  }

  /**
   * 获取已安装扩展
   */
  static async getInstalledExtensions(
    params?: ExtensionQueryParams,
  ): Promise<ApiResponse<ExtensionListResponse>> {
    return request.get(`${this.basePath}/installed`, { params });
  }
}
