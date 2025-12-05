/**
 * Login user redis key expiration time
 * 24h
 */
export const LOGIN_TOKEN_EXPIRESIN = 1000 * 60 * 60 * 24;

/**
 * User type
 * 00 system user, 10 custom user
 *
 * 20 client user
 */
// eslint-disable-next-line no-restricted-syntax
export const enum SYS_USER_TYPE {
  SYS = '00',
  CUSTOM = '10',
  CLIENT = '20',
}
