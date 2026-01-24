declare namespace Chat {
  /** 会话类型 */
  type SessionType = 'agent' | 'group';

  /** 会话实体 */
  interface Session extends BasePrimaryUidEntity {
    /** 会话标识 */
    slug: string;
    /** 标题 */
    title: string | null;
    /** 描述 */
    description: string | null;
    /** 头像 */
    avatar: string | null;
    /** 背景颜色 */
    backgroundColor: string | null;
    /** 会话类型 */
    type: SessionType;
    /** 用户ID */
    userId: string;
    /** 聊天ID */
    chatId: string | null;
    /** 客户端ID */
    clientId: string | null;
    /** 是否置顶 */
    pinned: boolean;
  }

  namespace ai {
    namespace session {
      namespace create {
        interface Request {
          /** 会话标识 */
          slug?: string;
          /** 标题 */
          title?: string;
          /** 描述 */
          description?: string;
          /** 头像 */
          avatar?: string;
          /** 背景颜色 */
          backgroundColor?: string;
          /** 会话类型 */
          type?: SessionType;
          /** 聊天ID */
          chatId?: string;
          /** 客户端ID */
          clientId?: string;
          /** 是否置顶 */
          pinned?: boolean;
        }

        interface Response extends ResultData<Session> {}
      }

      namespace update {
        interface Request {
          /** 标题 */
          title?: string;
          /** 描述 */
          description?: string;
          /** 头像 */
          avatar?: string;
          /** 背景颜色 */
          backgroundColor?: string;
          /** 会话类型 */
          type?: SessionType;
          /** 聊天ID */
          chatId?: string;
          /** 客户端ID */
          clientId?: string;
          /** 是否置顶 */
          pinned?: boolean;
        }

        interface Response extends ResultData<Session> {}
      }

      namespace list {
        interface Request {
          /** 页码 */
          page?: number;
          /** 每页数量 */
          pageSize?: number;
          /** 聊天ID */
          chatId?: string;
          /** 客户端ID */
          clientId?: string;
          /** 是否置顶（'true' | 'false'） */
          pinned?: string;
        }

        interface Response extends ResultData<PageResult<Session>> {}
      }

      namespace detail {
        interface Request {
          /** 会话ID（路径参数） */
          id: string;
        }

        interface Response extends ResultData<Session> {}
      }

      namespace remove {
        interface Request {
          /** 会话ID（路径参数） */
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
