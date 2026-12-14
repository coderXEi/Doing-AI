/**
 * 模块说明：文档访问验证核心类型定义。
 */

/**
 * 文档访问状态码
 */
export enum AccessCode {
  /** 允许访问 */
  GRANTED = 'GRANTED',
  /** 需要密码验证 */
  PASSWORD_REQUIRED = 'PASSWORD_REQUIRED',
  /** 密码错误 */
  PASSWORD_INCORRECT = 'PASSWORD_INCORRECT',
  /** 需要登录 */
  LOGIN_REQUIRED = 'LOGIN_REQUIRED',
  /** 需要空间成员身份（预留） */
  MEMBERSHIP_REQUIRED = 'MEMBERSHIP_REQUIRED',
  /** 文档不存在 */
  NOT_FOUND = 'NOT_FOUND',
  /** 分享已关闭 */
  SHARE_DISABLED = 'SHARE_DISABLED',
  /** Token 已过期 */
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  /** Token 有效，但设备环境变化，需要重新验证 */
  REVERIFY_REQUIRED = 'REVERIFY_REQUIRED',
  /** Token 凭据不可信（例如设备密钥不匹配） */
  TOKEN_REJECTED = 'TOKEN_REJECTED',
  /** 请求频率超限 */
  RATE_LIMITED = 'RATE_LIMITED',
  /** 服务端错误 */
  SERVER_ERROR = 'SERVER_ERROR',
}

/**
 * 验证通过方式
 */
export enum AccessGrantedVia {
  /** 文档创建者 */
  OWNER = 'OWNER',
  /** 空间成员（预留） */
  SPACE_MEMBER = 'SPACE_MEMBER',
  /** 文档协作者（预留） */
  COLLABORATOR = 'COLLABORATOR',
  /** 密码验证通过 */
  PASSWORD = 'PASSWORD',
  /** Cookie Token 验证通过 */
  TOKEN = 'TOKEN',
  /** 公开访问 */
  PUBLIC = 'PUBLIC',
}

/**
 * 访问验证上下文
 */
export interface AccessContext {
  /** 文档 ID */
  documentId: string;
  /** 登录用户 ID（未登录为 undefined） */
  userId?: string;
  /** Cookie 中携带的 Token */
  cookieToken?: string;
  /** 用户提交的访问密码 */
  password?: string;
  /** 请求来源 IP */
  ip: string;
  /** User-Agent 信息 */
  userAgent: string;
}

/**
 * 文档作者信息
 */
export interface AccessDocumentAuthor {
  /** 作者 ID */
  id: string;
  /** 作者名称 */
  name: string;
  /** 作者头像 */
  avatar?: string;
}

/**
 * 访问通过后返回的文档数据
 */
export interface AccessDocumentData {
  /** 文档 ID */
  id: string;
  /** 文档标题 */
  title: string;
  /** 文档内容 */
  content: any;
  /** 文档图标 */
  icon?: string;
  /** 文档封面图 */
  coverImage?: string;
  /** 更新时间（ISO 字符串） */
  updatedAt: string;
  /** 作者信息 */
  author: AccessDocumentAuthor;
}

/**
 * 访问验证返回的附加元信息
 */
export interface AccessMeta {
  /** 文档标题 */
  documentTitle?: string;
  /** 文档图标 */
  documentIcon?: string;
  /** 密码提示 */
  passwordHint?: string;
  /** 剩余尝试次数 */
  remainingAttempts?: number;
  /** 锁定剩余秒数（达到尝试上限后返回） */
  retryAfterSeconds?: number;
  /** 环境风险原因（IP/UA 变化等） */
  riskReasons?: string[];
}

/**
 * 访问验证统一返回结构
 */
export interface AccessVerifyResponse {
  /** 是否可访问 */
  accessible: boolean;
  /** 状态码 */
  code: AccessCode;
  /** 文案提示 */
  message: string;
  /** 验证通过方式 */
  grantedVia?: AccessGrantedVia;
  /** 文档数据 */
  document?: AccessDocumentData;
  /** 附加元信息 */
  meta?: AccessMeta;
}

/**
 * 访问验证内部返回结构
 */
export interface AccessVerifyInternalResponse extends AccessVerifyResponse {
  /** 内部 Token（Controller 设置 Cookie 后不返回前端） */
  _token?: string;
}
