declare namespace Marketplace {
  /** 通用响应包装 */
  interface ResultData<T = any> {
    /** 状态码 */
    code: number;
    /** 提示信息 */
    msg?: string;
    /** 响应数据 */
    data?: T;
  }

  /** 扩展类型 */
  type ExtensionType = 'plugin' | 'mcp' | 'agent';

  /** 扩展实体 */
  interface ExtensionMarketplace {
    /** 扩展ID */
    id: string;
    /** 扩展名称 */
    name: string;
    /** 显示名称 */
    displayName?: string;
    /** 扩展描述 */
    description?: string;
    /** 分类 */
    category?: string;
    /** 扩展类型 */
    type?: ExtensionType;
    /** 版本 */
    version: string;
    /** 作者 */
    author?: string;
    /** 作者链接 */
    authorUrl?: string;
    /** 主页链接 */
    homepageUrl?: string;
    /** 仓库链接 */
    repositoryUrl?: string;
    /** 许可证 */
    license?: string;
    /** 系统提示词 */
    systemPrompt?: string;
    /** 技能（旧字段） */
    skill?: string;
    /** 技能列表（新字段） */
    skills?: string[];
    /** 来源 */
    source?: string;
    /** 扩展配置（旧字段） */
    extensionConfig?: Record<string, any>;
    /** Few Shot 示例 */
    fewShots?: Record<string, any>;
    /** 模型名称 */
    model?: string;
    /** 模型参数 */
    params?: Record<string, any>;
    /** 提供商 */
    provider?: string;
    /** 系统角色 */
    systemRole?: string;
    /** 开场白 */
    openingMessage?: string;
    /** 开场问题 */
    openingQuestions?: string[];
    /** 标签 */
    tags?: string[];
    /** 使用次数 */
    usageCount?: number;
    /** 下载次数（兼容字段） */
    downloadCount?: number;
    /** 评分 */
    rating: number;
    /** 评分数量 */
    ratingCount: number;
    /** 状态 */
    status?: string;
    /** 是否精选 */
    featured: boolean;
    /** 是否官方 */
    official: boolean;
    /** 是否验证 */
    verified: boolean;
    /** 扩展配置 */
    config?: Record<string, any>;
    /** 发布时间 */
    publishedAt?: string;
    /** 已安装用户 */
    installedUserIds?: string[];
    /** 创建时间 */
    createdAt: string;
    /** 更新时间 */
    updatedAt: string;
  }

  /** 扩展安装记录 */
  interface ExtensionInstallation {
    /** 记录ID */
    id: string;
    /** 用户ID */
    userId: number;
    /** 扩展ID */
    pluginId: string;
    /** 扩展ID（兼容字段） */
    extensionId?: string;
    /** 版本 */
    version?: string;
    /** 状态 */
    status: string;
    /** 配置 */
    settings?: Record<string, any>;
    /** 创建时间 */
    createdAt: string;
    /** 更新时间 */
    updatedAt: string;
    /** 最近使用时间 */
    lastUsedAt?: string;
  }

  /** 扩展查询参数 */
  interface ExtensionQueryParams {
    /** 页码 */
    page?: number;
    /** 每页数量 */
    limit?: number;
    /** 分类 */
    category?: string;
    /** 状态 */
    status?: string;
    /** 扩展类型 */
    type?: ExtensionType;
    /** 是否精选 */
    featured?: boolean;
    /** 是否官方 */
    official?: boolean;
    /** 搜索关键词 */
    search?: string;
    /** 排序字段 */
    sortBy?: string;
    /** 排序方向 */
    sortOrder?: 'ASC' | 'DESC';
  }

  /** 扩展列表响应 */
  interface ExtensionListResponse {
    /** 扩展列表 */
    items: ExtensionMarketplace[];
    /** 总数 */
    total: number;
    /** 当前页 */
    page: number;
    /** 每页数量 */
    limit: number;
  }

  /** 创建扩展参数 */
  interface CreateExtensionData {
    /** 扩展名称 */
    name: string;
    /** 显示名称 */
    displayName?: string;
    /** 扩展描述 */
    description?: string;
    /** 分类 */
    category?: string;
    /** 扩展类型 */
    type?: ExtensionType;
    /** 版本 */
    version?: string;
    /** 作者 */
    author?: string;
    /** 作者链接 */
    authorUrl?: string;
    /** 主页链接 */
    homepageUrl?: string;
    /** 仓库链接 */
    repositoryUrl?: string;
    /** 许可证 */
    license?: string;
    /** 系统提示词 */
    systemPrompt?: string;
    /** 技能列表 */
    skills?: string[];
    /** 来源 */
    source?: string;
    /** 扩展配置 */
    config?: Record<string, any>;
    /** 扩展配置（旧DTO兼容） */
    pluginConfig?: Record<string, any>;
    /** 扩展配置（前端旧字段兼容） */
    extensionConfig?: Record<string, any>;
    /** Few Shot 示例 */
    fewShots?: Record<string, any>;
    /** 模型名称 */
    model?: string;
    /** 模型参数 */
    params?: Record<string, any>;
    /** 提供商 */
    provider?: string;
    /** 系统角色 */
    systemRole?: string;
    /** 开场白 */
    openingMessage?: string;
    /** 开场问题 */
    openingQuestions?: string[];
    /** 标签 */
    tags?: string[];
    /** 是否精选 */
    featured?: boolean;
    /** 是否官方 */
    official?: boolean;
    /** 是否验证 */
    verified?: boolean;
    /** 发布时间 */
    publishedAt?: string;
  }

  /** 更新扩展参数 */
  interface UpdateExtensionData extends Partial<CreateExtensionData> {
    /** 下载次数 */
    downloadCount?: number;
    /** 评分 */
    rating?: number;
    /** 评分数量 */
    ratingCount?: number;
    /** 状态 */
    status?: string;
  }
}
