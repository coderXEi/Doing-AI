declare namespace Document {
  /** 通用响应包装 */
  interface ResultData<T = any> {
    /** 状态码 */
    code: number;
    /** 提示信息 */
    msg?: string;
    /** 响应数据 */
    data?: T;
  }

  /** 时间范围查询参数 */
  interface DateParams {
    /** 开始时间 */
    beginTime: string;
    /** 结束时间 */
    endTime: string;
  }

  /** 分页查询参数 */
  interface PagingDto {
    /** 当前页码 */
    pageNum?: number | string;
    /** 每页数量 */
    pageSize?: number | string;
    /** 时间范围 */
    params?: DateParams;
    /** 排序字段 */
    orderByColumn?: string;
    /** 排序规则 */
    isAsc?: string;
  }

  /** 基础审计字段 */
  interface BaseEntity {
    /** 删除标志：0正常，1删除 */
    delFlag: string;
    /** 状态：0正常，1停用 */
    status: string;
    /** 访问者 */
    accessBy: string;
    /** 访问时间 */
    accessTime: string | null;
    /** 创建者 */
    createBy: string;
    /** 创建时间 */
    createTime: string | null;
    /** 更新者 */
    updateBy: string;
    /** 更新时间 */
    updateTime: string | null;
    /** 备注 */
    remark: string | null;
  }

  /** 带UUID主键的实体 */
  interface BasePrimaryUidEntity extends BaseEntity {
    /** 全局唯一ID */
    id: string;
  }

  /** 文档类型 */
  type DocumentType = 'file' | 'folder';

  /** 文档实体 */
  interface DocumentEntity extends BasePrimaryUidEntity {
    /** 文档标题 */
    title: string;
    /** 文档类型 */
    type: DocumentType;
    /** 所有者ID */
    ownerId: number;
    /** 父文档ID */
    parentId: number | null;
    /** 子文档ID列表 */
    children: number[] | null;
    /** 文档图标 */
    icon: string | null;
    /** 根空间ID */
    rootSpaceId: number | null;
    /** 排序 */
    sortOrder: number;
    /** 版本号 */
    version: number;
    /** 版本历史ID列表 */
    versionHistoryIds: number[] | null;
    /** 最后查看时间 */
    lastViewed: string | null;
  }

  /** TypeORM 更新结果 */
  interface UpdateResult {
    /** 影响行数 */
    affected?: number;
    /** 原始返回 */
    raw?: any;
    /** 生成字段 */
    generatedMaps?: Array<Record<string, any>>;
  }

  /** TypeORM 删除结果 */
  interface DeleteResult {
    /** 影响行数 */
    affected?: number;
    /** 原始返回 */
    raw?: any;
  }

  namespace feature {
    namespace list {
      interface Request extends PagingDto {}

      interface Response extends ResultData<{
        /** 文档列表 */
        list: DocumentEntity[];
        /** 总数 */
        total: number;
      }> {}
    }

    namespace listByOwner {
      interface Request {}

      interface Response extends ResultData<DocumentEntity[]> {}
    }

    namespace trash {
      interface Request {}

      interface Response extends ResultData<DocumentEntity[]> {}
    }

    namespace detail {
      interface Request {
        /** 文档ID（路径参数） */
        documentId: string;
      }

      interface Response extends ResultData<DocumentEntity> {}
    }

    namespace create {
      interface Request {
        /** 文档标题 */
        title: string;
        /** 文档类型 */
        type?: DocumentType;
        /** 父文档ID */
        parentId?: number;
        /** 文档图标 */
        icon?: string;
        /** 根空间ID */
        rootSpaceId?: number;
        /** 排序 */
        sortOrder?: number;
      }

      interface Response extends ResultData<DocumentEntity> {}
    }

    namespace update {
      interface Request {
        /** 文档ID */
        id: string;
        /** 文档标题 */
        title?: string;
        /** 文档类型 */
        type?: DocumentType;
        /** 父文档ID */
        parentId?: number;
        /** 文档图标 */
        icon?: string;
        /** 根空间ID */
        rootSpaceId?: number;
        /** 排序 */
        sortOrder?: number;
      }

      interface Response extends ResultData<DocumentEntity | null> {}
    }

    namespace updateById {
      interface Request {
        /** 文档ID（路径参数） */
        documentId: string;
        /** 文档标题 */
        title?: string;
        /** 文档类型 */
        type?: DocumentType;
        /** 父文档ID */
        parentId?: number;
        /** 文档图标 */
        icon?: string;
        /** 根空间ID */
        rootSpaceId?: number;
        /** 排序 */
        sortOrder?: number;
      }

      interface Response extends ResultData<DocumentEntity | null> {}
    }

    namespace publish {
      interface Request {
        /** 文档ID */
        id: string;
      }

      interface Response extends ResultData<{
        /** 文档ID */
        id: string;
        /** 新版本号 */
        version: number;
        /** 发布时间 */
        publishedAt: string;
      }> {}
    }

    namespace restore {
      interface Request {
        /** 文档ID */
        id: string;
      }

      interface Response extends ResultData<UpdateResult> {}
    }

    namespace remove {
      interface Request {
        /** 文档ID（路径参数） */
        documentId: string;
      }

      interface Response extends ResultData<UpdateResult> {}
    }

    namespace permanentRemove {
      interface Request {
        /** 文档ID（路径参数） */
        documentId: string;
      }

      interface Response extends ResultData<DeleteResult> {}
    }

    namespace saveContent {
      interface Request {
        /** 文档ID */
        id: string;
        /** 文档JSON内容（BlockNote格式） */
        jsonContent?: any;
      }

      interface Response extends ResultData<{
        /** 文档ID */
        id: string;
        /** 文档块ID */
        blockId: number;
        /** 字符数 */
        characterCount: number;
        /** 单词数 */
        wordCount: number;
        /** 保存时间 */
        savedAt: string;
      }> {}
    }

    namespace graph {
      interface Request {}

      interface Response extends ResultData<any> {}
    }
  }
}
