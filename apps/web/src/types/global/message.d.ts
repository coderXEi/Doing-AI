declare namespace Chat {
  /** 消息实体 */
  interface Message extends BasePrimaryUidEntity {
    /** 角色 */
    role: string;
    /** 内容 */
    content: string | null;
    /** 推理过程 */
    reasoning: Record<string, any> | null;
    /** 搜索信息 */
    search: Record<string, any> | null;
    /** 元数据 */
    metadata: Record<string, any> | null;
    /** 模型 */
    model: string | null;
    /** 提供商 */
    provider: string | null;
    /** 是否收藏 */
    favorite: boolean;
    /** 错误信息 */
    error: Record<string, any> | null;
    /** 工具调用 */
    tools: Record<string, any> | null;
    /** 追踪ID */
    traceId: string | null;
    /** 观察ID */
    observationId: string | null;
    /** 客户端ID */
    clientId: string | null;
    /** 用户ID */
    userId: string;
    /** 会话ID */
    sessionId: string | null;
    /** 父消息ID */
    parentId: string | null;
    /** 配额消息ID */
    quotaId: string | null;
    /** 代理ID */
    agentId: string | null;
    /** 聊天ID */
    chatId: string | null;
    /** 目标ID */
    targetId: string | null;
  }

  namespace ai {
    namespace message {
      namespace create {
        interface Request {
          /** 角色 */
          role: string;
          /** 内容 */
          content?: string;
          /** 推理过程 */
          reasoning?: any;
          /** 搜索信息 */
          search?: any;
          /** 模型 */
          model?: string;
          /** 提供商 */
          provider?: string;
          /** 是否收藏 */
          favorite?: boolean;
          /** 错误信息 */
          error?: any;
          /** 工具调用 */
          tools?: any;
          /** 追踪ID */
          traceId?: string;
          /** 观察ID */
          observationId?: string;
          /** 客户端ID */
          clientId?: string;
          /** 会话ID */
          sessionId?: string;
          /** 父消息ID */
          parentId?: string;
          /** 配额消息ID */
          quotaId?: string;
          /** 代理ID */
          agentId?: string;
          /** 聊天ID */
          chatId?: string;
          /** 目标ID */
          targetId?: string;
          /** 元数据 */
          metadata?: any;
        }

        interface Response extends ResultData<Message> {}
      }

      namespace list {
        interface Request {
          /** 页码 */
          page?: number;
          /** 每页数量 */
          pageSize?: number;
          /** 会话ID */
          sessionId?: string;
          /** 聊天ID */
          chatId?: string;
        }

        interface Response extends ResultData<PageResult<Message>> {}
      }

      namespace listBySession {
        interface Request {
          /** 会话ID（路径参数） */
          sessionId: string;
        }

        interface Response extends ResultData<Message[]> {}
      }

      namespace detail {
        interface Request {
          /** 消息ID（路径参数） */
          id: string;
        }

        interface Response extends ResultData<Message> {}
      }

      namespace toggleFavorite {
        interface Request {
          /** 消息ID（路径参数） */
          id: string;
          /** 收藏状态 */
          favorite: boolean;
        }

        interface Response extends ResultData<Message> {}
      }

      namespace remove {
        interface Request {
          /** 消息ID（路径参数） */
          id: string;
        }

        interface Response extends ResultData<{
          /** 是否成功 */
          success: boolean;
        }> {}
      }
    }
  }
}
