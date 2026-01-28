import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from 'src/module/common/redis/redis.service';
import { CacheEnum } from 'src/common/enum/index';
import { LOGIN_TOKEN_EXPIRESIN } from 'src/common/constant/index';
import { GenerateUUID } from 'src/common/utils/index';
import { UserService } from '../user/user.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SysDeptEntity } from '../dept/entities/dept.entity';

/**
 * BetterAuth hooks 的服务层 - 处理自定义的 token 和 Redis 逻辑
 * 在 BetterAuth 的 hooks 中调用此服务的方法
 */
@Injectable()
export class AuthHooksService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
    private readonly userService: UserService,
    @InjectRepository(SysDeptEntity)
    private readonly sysDeptRepo: Repository<SysDeptEntity>,
  ) {}

  /**
   * 处理用户登录后的自定义逻辑
   * @param userId 用户 ID
   * @param clientInfo 客户端信息
   */
  async handleAuthSuccess(userId: string, clientInfo?: any) {
    try {
      const uuid = GenerateUUID();
      const token = this.jwtService.sign({ uuid, userId });

      // 获取用户完整信息（包含角色、部门等）
      const userInfo = await this.userService.getUserinfo(userId);

      // 获取用户权限
      const permissions = await this.userService.getUserPermissions(userId);

      // 获取部门信息
      const deptData = await this.sysDeptRepo.findOne({
        where: {
          deptId: userInfo.deptId,
        },
        select: ['deptName'],
      });

      // 设置部门名称
      userInfo['deptName'] = deptData?.deptName || '';
      const roles = userInfo.roles.map((item: any) => item.roleKey);

      // 构建完整的用户信息对象
      const redisUserInfo = {
        browser: clientInfo?.headers?.['user-agent'] || '',
        ipaddr: clientInfo?.ip || '',
        loginLocation: '',
        loginTime: new Date(),
        os: clientInfo?.headers?.['user-agent'] || '',
        permissions,
        roles,
        token: uuid,
        user: userInfo,
        userId,
        userName: userInfo.userName,
        deptId: userInfo.deptId,
      };

      // 保存到 Redis
      await this.redisService.set(
        `${CacheEnum.LOGIN_TOKEN_KEY}${uuid}`,
        redisUserInfo,
        LOGIN_TOKEN_EXPIRESIN,
      );

      return {
        uuid,
        token,
        userInfo: redisUserInfo,
      };
    } catch (error) {
      console.error('Failed to handle auth success:', error);
      throw error;
    }
  }
}
