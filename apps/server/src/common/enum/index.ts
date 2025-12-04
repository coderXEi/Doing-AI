/**
 * Cache key prefixes enumeration
 */
export enum CacheEnum {
  /**
   * Login user redis key
   */
  LOGIN_TOKEN_KEY = 'login_tokens:',

  /**
   * Captcha redis key
   */
  CAPTCHA_CODE_KEY = 'captcha_codes:',

  /**
   * System config cache key
   */
  SYS_CONFIG_KEY = 'sys_config:',

  /**
   * Dictionary cache key
   */
  SYS_DICT_KEY = 'sys_dict:',

  /**
   * Duplicate submission prevention redis key
   */
  REPEAT_SUBMIT_KEY = 'repeat_submit:',

  /**
   * Rate limiting redis key
   */
  RATE_LIMIT_KEY = 'rate_limit:',

  /**
   * Password error count redis key
   */
  PWD_ERR_CNT_KEY = 'pwd_err_cnt:',

  /**
   * GZ type redis key
   */
  GZ_TYPE = 'gz_type:',
  /**
   * WeChat code storage
   */
  MA_CODE = 'ma_code:',

  /**
   * User cache key
   */
  SYS_USER_KEY = 'user:',

  /**
   * Department cache key
   */
  SYS_DEPT_KEY = 'sys_dept:',
}

/**
 * Data scope filter rules enumeration
 */
export enum DataScopeEnum {
  /**
   * All data access
   */
  DATA_SCOPE_ALL = '1',

  /**
   * Custom data access
   */
  DATA_SCOPE_CUSTOM = '2',

  /**
   * Department data access
   */
  DATA_SCOPE_DEPT = '3',

  /**
   * Department and child departments data access
   */
  DATA_SCOPE_DEPT_AND_CHILD = '4',

  /**
   * Only personal data access
   */
  DATA_SCOPE_SELF = '5',
}

/**
 * Deletion flag: 0 = exists, 1 = deleted
 */
export enum DelFlagEnum {
  /**
   * Normal (exists)
   */
  NORMAL = '0',
  /**
   * Deleted
   */
  DELETE = '1',
}

/**
 * Status flag: 0 = active, 1 = disabled
 */
export enum StatusEnum {
  /**
   * Active
   */
  NORMAL = '0',
  /**
   * Disabled
   */
  STOP = '1',
}

/**
 * Gender: 0 = male, 1 = female
 */
export enum SexEnum {
  /**
   * Male
   */
  MAN = '0',
  /**
   * Female
   */
  WOMAN = '1',
}

/**
 * Sort order enumeration
 */
export enum SortRuleEnum {
  ASCENDING = 'ascending',
  DESCENDING = 'descending',
}

/**
 * Char type field enumeration
 */
export enum CharEnum {
  ENABLE = '0',
  DISABLE = '1',
}
