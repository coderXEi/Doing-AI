import { AccessGrantedVia } from './access.types';

/**
 * Token 环境风险等级
 *
 * IP/UA 变化不再直接判定 Token 失效，只作为风险信号。
 * - none: 环境一致
 * - low: 仅 IP 变化（移动网络、NAT 出口切换等）
 * - medium: UA 变化，或 IP 与 UA 同时变化
 * - high: 预留的高风险信号
 * - critical: 凭据本身不可信（例如设备密钥不匹配）
 */
export type TokenRiskLevel = 'none' | 'low' | 'medium' | 'high' | 'critical';

/**
 * Token 风险原因
 */
export type TokenRiskReason =
  | 'ip_changed'
  | 'ua_changed'
  | 'device_key_missing'
  | 'device_key_mismatch';

/**
 * Token 风险评估结果
 */
export interface TokenRisk {
  /** 风险等级 */
  level: TokenRiskLevel;
  /** 触发风险的原因 */
  reasons: TokenRiskReason[];
}

/**
 * Redis 中存储的 Token 数据
 */
export interface StoredTokenData {
  /** 用户 ID */
  userId: string | null;
  /** 文档 ID */
  documentId: string;
  /**
   * 旧版指纹字段（sha256(UA|IP)）
   * @deprecated 仅用于兼容历史 Token，不再参与放行/拒绝判定
   */
  fingerprint?: string;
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
  /** 最近一次成功访问时间（ISO 字符串） */
  lastSeenAt?: string;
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
  reason?: 'not_found' | 'expired' | 'invalid' | 'unavailable';
  /** 环境风险评估结果（Token 有效或凭据不可信时返回） */
  risk?: TokenRisk;
}

/**
 * Token 配置
 */
export interface TokenConfig {
  /** Token 有效期（秒） */
  ttl: number;
  /** 密码最大尝试次数 */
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
