import { request } from '@/utils/request';

// 通用响应类型
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// 插件市场相关类型定义
export interface PluginMarketplace {
  id: string;
  name: string;
  displayName?: string;
  description?: string;
  category?: string;
  type?: 'plugin' | 'mcp' | 'agent';
  version: string;
  author?: string;
  authorUrl?: string;
  homepageUrl?: string;
  repositoryUrl?: string;
  license?: string;
  tags?: string[];
  downloadCount: number;
  rating: number;
  ratingCount: number;
  status: string;
  featured: boolean;
  official: boolean;
  verified: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PluginInstallation {
  id: string;
  userId: number;
  pluginId: string;
  version?: string;
  status: string;
  settings?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
}

export interface PluginQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  featured?: boolean;
  official?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PluginListResponse {
  items: PluginMarketplace[];
  total: number;
  page: number;
  limit: number;
}

export interface CreatePluginData {
  name: string;
  displayName?: string;
  description?: string;
  category?: string;
  type?: 'plugin' | 'mcp' | 'agent';
  version?: string;
  author?: string;
  authorUrl?: string;
  homepageUrl?: string;
  repositoryUrl?: string;
  license?: string;
  tags?: string[];
  featured?: boolean;
  official?: boolean;
  verified?: boolean;
  publishedAt?: string;
}

export interface UpdatePluginData extends Partial<CreatePluginData> {
  downloadCount?: number;
  rating?: number;
  ratingCount?: number;
  status?: string;
}

/**
 * 插件市场API服务
 */
export class PluginMarketplaceService {
  private static readonly basePath = '/ai/marketplace';

  /**
   * 获取插件列表
   */
  static async getPlugins(params?: PluginQueryParams): Promise<ApiResponse<PluginListResponse>> {
    return request.get(this.basePath, { params });
  }

  /**
   * 获取插件详情
   */
  static async getPlugin(id: string): Promise<ApiResponse<PluginMarketplace>> {
    return request.get(`${this.basePath}/${id}`);
  }

  /**
   * 创建插件
   */
  static async createPlugin(data: CreatePluginData): Promise<ApiResponse<PluginMarketplace>> {
    return request.post(this.basePath, data);
  }

  /**
   * 更新插件
   */
  static async updatePlugin(
    id: string,
    data: UpdatePluginData,
  ): Promise<ApiResponse<PluginMarketplace>> {
    return request.put(`${this.basePath}/${id}`, data);
  }

  /**
   * 删除插件
   */
  static async deletePlugin(id: string): Promise<ApiResponse<void>> {
    return request.delete(`${this.basePath}/${id}`);
  }

  /**
   * 记录插件下载
   */
  static async recordDownload(id: string): Promise<ApiResponse<PluginMarketplace>> {
    return request.post(`${this.basePath}/${id}/download`);
  }

  /**
   * 获取分类列表
   */
  static async getCategories(): Promise<ApiResponse<string[]>> {
    return request.get(`${this.basePath}/categories/list`);
  }

  /**
   * 获取精选插件
   */
  static async getFeaturedPlugins(limit?: number): Promise<ApiResponse<PluginMarketplace[]>> {
    return request.get(`${this.basePath}/featured/list`, { params: { limit } });
  }

  /**
   * 获取热门插件
   */
  static async getPopularPlugins(limit?: number): Promise<ApiResponse<PluginMarketplace[]>> {
    return request.get(`${this.basePath}/popular/list`, { params: { limit } });
  }

  /**
   * 安装插件
   */
  static async installPlugin(id: string): Promise<ApiResponse<PluginInstallation>> {
    return request.post(`${this.basePath}/${id}/install`);
  }

  /**
   * 卸载插件
   */
  static async uninstallPlugin(id: string): Promise<ApiResponse<PluginInstallation>> {
    return request.delete(`${this.basePath}/${id}/install`);
  }

  /**
   * 获取已安装插件
   */
  static async getInstalledPlugins(
    params?: PluginQueryParams,
  ): Promise<ApiResponse<PluginListResponse>> {
    return request.get(`${this.basePath}/installed`, { params });
  }
}
