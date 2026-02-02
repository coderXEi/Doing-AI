declare namespace Chat {
  /** 通用响应包装 */
  interface ResultData<T = any> {
    /** 状态码 */
    code: number;
    /** 提示信息 */
    msg?: string;
    /** 响应数据 */
    data?: T;
  }

  /** 分页响应数据 */
  interface PageResult<T> {
    /** 列表数据 */
    items: T[];
    /** 总数 */
    total: number;
    /** 当前页码 */
    page: number;
    /** 每页数量 */
    pageSize: number;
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

  /** 聊天来源 */
  type ChatSource = 'builtin' | 'custom' | 'agent';

  /** 对话场景 */
  type ChatScene = 'casual' | 'productive';

  /** 响应速度 */
  type ChatResponseSpeed = 'slow' | 'medium' | 'fast';

  /** 响应顺序 */
  type ChatResponseOrder = 'sequential' | 'natural';

  /** 聊天配置 */
  interface ChatGroupConfig {
    /** 是否允许私聊 */
    allowDM?: boolean;
    /** 是否启用监管 */
    enableSupervisor?: boolean;
    /** 连续回复最大次数 */
    maxResponseInRow?: number;
    /** 编排模型 */
    orchestratorModel?: string;
    /** 编排提供商 */
    orchestratorProvider?: string;
    /** 回复顺序 */
    responseOrder?: ChatResponseOrder;
    /** 响应速度 */
    responseSpeed?: ChatResponseSpeed;
    /** 是否展示私聊 */
    revealDM?: boolean;
    /** 场景 */
    scene: ChatScene;
    /** 系统提示词 */
    systemPrompt?: string;
    /** 是否默认聊天 */
    isDefault?: boolean;
    /** 头像 */
    avatar?: string;
  }

  /** 聊天配置（请求输入） */
  interface ChatConfigInput {
    /** 系统提示词 */
    systemPrompt?: string;
    /** 头像 */
    avatar?: string;
    /** 场景 */
    scene?: ChatScene;
    /** 响应速度 */
    responseSpeed?: ChatResponseSpeed;
    /** 其他扩展字段 */
    [key: string]: any;
  }

  /** 聊天实体 */
  interface ChatGroup extends BasePrimaryUidEntity {
    /** 标题 */
    title: string | null;
    /** 描述 */
    description: string | null;
    /** 配置 */
    config: ChatGroupConfig | null;
    /** 来源 */
    source: ChatSource;
    /** 客户端ID */
    clientId: string | null;
    /** 用户ID */
    userId: string;
    /** 是否置顶 */
    pinned: boolean;
  }

  namespace ai {
    namespace chat {
      namespace create {
        interface Request {
          /** 标题 */
          title?: string;
          /** 描述 */
          description?: string;
          /** 配置 */
          config?: ChatConfigInput;
          /** 客户端ID */
          clientId?: string;
        }

        interface Response extends ResultData<ChatGroup> {}
      }

      namespace update {
        interface Request {
          /** 标题 */
          title?: string;
          /** 描述 */
          description?: string;
          /** 配置 */
          config?: ChatConfigInput;
          /** 客户端ID */
          clientId?: string;
        }

        interface Response extends ResultData<ChatGroup> {}
      }

      namespace list {
        interface Request {
          /** 页码 */
          page?: number;
          /** 每页数量 */
          pageSize?: number;
        }

        interface Response extends ResultData<PageResult<ChatGroup>> {}
      }

      namespace detail {
        interface Request {
          /** 聊天ID（路径参数） */
          id: string;
        }

        interface Response extends ResultData<ChatGroup> {}
      }

      namespace remove {
        interface Request {
          /** 聊天ID（路径参数） */
          id: string;
        }

        interface Response extends ResultData<{
          /** 是否成功 */
          success: boolean;
        }> {}
      }

      namespace getDefault {
        interface Request {}

        interface Response extends ResultData<ChatGroup> {}
      }

      namespace initDefault {
        interface Request {}

        interface Response extends ResultData<ChatGroup> {}
      }
    }
  }
}
