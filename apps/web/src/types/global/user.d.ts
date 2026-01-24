declare namespace User {
  /** 通用响应包装 */
  interface ResultData<T = any> {
    /** 状态码 */
    code: number;
    /** 提示信息 */
    msg?: string;
    /** 响应数据 */
    data?: T;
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

  /** 部门信息 */
  interface SysDeptEntity extends BaseEntity {
    /** 部门ID */
    deptId: number;
    /** 父部门ID */
    parentId: number;
    /** 祖级列表 */
    ancestors: string;
    /** 部门名称 */
    deptName: string;
    /** 显示顺序 */
    orderNum: number;
    /** 负责人 */
    leader: string;
    /** 联系电话 */
    phone: string;
    /** 邮箱 */
    email: string;
  }

  /** 角色信息 */
  interface SysRoleEntity extends BaseEntity {
    /** 角色ID */
    roleId: number;
    /** 角色名称 */
    roleName: string;
    /** 显示顺序 */
    roleSort: number;
    /** 权限字符串 */
    roleKey: string;
    /** 数据范围 */
    dataScope: string;
    /** 菜单树选择项是否关联显示 */
    menuCheckStrictly: boolean;
    /** 部门树选择项是否关联显示 */
    deptCheckStrictly: boolean;
  }

  /** 岗位信息 */
  interface SysPostEntity extends BaseEntity {
    /** 岗位ID */
    postId: number;
    /** 岗位编码 */
    postCode: string;
    /** 岗位名称 */
    postName: string;
    /** 显示顺序 */
    postSort: number;
  }

  /** 用户信息 */
  interface UserEntity extends BaseEntity {
    /** 用户ID */
    id: number;
    /** 部门ID */
    deptId: number;
    /** 用户账号 */
    userName: string;
    /** 邮箱是否验证 */
    emailVerified: boolean;
    /** 用户昵称 */
    nickName: string;
    /** 用户类型 */
    userType: string;
    /** 邮箱 */
    email: string;
    /** 手机号码 */
    phonenumber: string;
    /** 性别 */
    sex: string;
    /** 头像地址 */
    avatar: string;
    /** 最后登录IP */
    loginIp: string;
    /** 最后登录时间 */
    loginDate: string | null;
    /** 部门名称（登录时注入） */
    deptName?: string;
  }

  /** 用户信息（包含部门/角色/岗位） */
  interface UserProfile extends UserEntity {
    /** 部门信息 */
    dept: SysDeptEntity | null;
    /** 角色列表 */
    roles: SysRoleEntity[];
    /** 岗位列表 */
    posts: SysPostEntity[];
  }

  namespace main {
    namespace login {
      interface Request {
        /** 账号 */
        userName: string;
        /** 密码 */
        password: string;
        /** 验证码（启用时必填） */
        code?: string;
        /** 验证码UUID（启用时必填） */
        uuid?: string;
        /** 是否跳过验证码校验 */
        captchaDisabled?: boolean;
      }

      interface Response extends ResultData<{
        /** 登录令牌 */
        token: string;
      }> {}
    }

    namespace logout {
      interface Request {}

      interface Response extends ResultData<null> {}
    }

    namespace register {
      interface Request {
        /** 账号 */
        userName: string;
        /** 密码 */
        password: string;
        /** 验证码（启用时必填） */
        code?: string;
        /** 验证码UUID（启用时必填） */
        uuid?: string;
        /** 是否跳过验证码校验 */
        captchaDisabled?: boolean;
      }

      interface Response extends ResultData<null> {}
    }

    namespace registerUser {
      interface Request {}

      interface Response extends ResultData<boolean> {}
    }

    namespace captchaImage {
      interface Request {}

      interface Response extends ResultData<{
        /** 是否启用验证码 */
        captchaEnabled: boolean;
        /** 图片base64 */
        img: string;
        /** 验证码UUID */
        uuid: string;
      }> {}
    }

    namespace getInfo {
      interface Request {}

      interface Response {
        /** 状态码 */
        code: number;
        /** 提示信息 */
        msg: string;
        /** 权限列表 */
        permissions: string[];
        /** 角色标识列表 */
        roles: string[];
        /** 用户信息 */
        user: UserProfile;
      }
    }

    namespace getRouters {
      interface Request {}

      interface RouterMeta {
        /** 标题 */
        title?: string;
        /** 图标 */
        icon?: string;
        /** 是否缓存 */
        noCache?: boolean;
        /** 外链地址 */
        link?: string;
        /** 菜单名称（内链场景） */
        name?: string;
        /** 原始链接（内链场景） */
        path?: string;
      }

      interface RouterItem {
        /** 是否隐藏 */
        hidden?: boolean;
        /** 路由名称 */
        name?: string;
        /** 路由地址 */
        path: string;
        /** 组件路径 */
        component?: string;
        /** 路由参数 */
        query?: string;
        /** 元信息 */
        meta?: RouterMeta | null;
        /** 是否始终显示父级 */
        alwaysShow?: boolean;
        /** 重定向 */
        redirect?: string;
        /** 子路由 */
        children?: RouterItem[];
      }

      interface Response extends ResultData<RouterItem[]> {}
    }
  }
}
