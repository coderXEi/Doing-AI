/**
 * 模块说明：Token 相关类型定义�? */

import { AccessGrantedVia } from './access.types';

/**
 * Redis 中存储的 Token 数据
 */
export interface StoredTokenData {
  /** 用户 ID */
  userId: string | null;
  /** 文档 ID */
  documentId: string;
  /** �����ָ�� */
  fingerprint: string;
  /** 授权方式 */
  grantedVia: AccessGrantedVia;
  /** 创建时间（ISO 字符串） */
  createdAt: string;
  /** 过期时间（ISO 字符串） */
  expiresAt: string;
  /** 请求来源 IP */
  ip: string;
  /** User-Agent */
  userAgent: string;
}

/**
 * Token 校验结果
 */
export interface TokenVerifyResult {
  /** 是否有效 */
  valid: boolean;
  /** Token 数据 */
  data?: StoredTokenData;
  /** 失败原因 */
  reason?: 'not_found' | 'expired' | 'invalid';
}

/**
 * Token 配置
 */
export interface TokenConfig {
  /** Token 有效期（秒） */
  ttl: number;
  /** 密码最大尝试次�?*/
  maxAttempts: number;
  /** 尝试计数重置秒数 */
  attemptsTtl: number;
}

/**
 * 默认 Token 配置
 */
export const DEFAULT_TOKEN_CONFIG: TokenConfig = {
  ttl: 604800,
  maxAttempts: 5,
  attemptsTtl: 900,
};
