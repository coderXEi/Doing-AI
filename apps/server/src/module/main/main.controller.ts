import { Controller, Get, Post, Body, HttpCode, Req, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { MainService } from './main.service';
import { RegisterDto, LoginDto } from './dto/index';
import { createMath } from 'src/common/utils/captcha';
import { ResultData } from 'src/common/utils/result';
import { GenerateUUID } from 'src/common/utils/index';
import { RedisService } from 'src/module/common/redis/redis.service';
import { CacheEnum } from 'src/common/enum/index';
import { ConfigService } from 'src/module/system/config/config.service';
import { ClientInfo, ClientInfoDto } from 'src/common/decorators/common.decorator';
import { NotRequireAuth, User, UserDto } from 'src/module/system/user/user.decorator';
import { Request, Response } from 'express';

@ApiTags('根目录')
@Controller('/')
export class MainController {
  constructor(
    private readonly mainService: MainService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  private clearAuthCookies(req: Request, res: Response) {
    const cookieHeader = req.headers.cookie ?? '';
    const cookieNames = cookieHeader
      .split(';')
      .map((cookie) => cookie.split('=')[0]?.trim())
      .filter((cookieName): cookieName is string => Boolean(cookieName));

    cookieNames.forEach((cookieName) => {
      res.clearCookie(cookieName, { path: '/', sameSite: 'lax', httpOnly: false });
    });
  }

  @ApiOperation({
    summary: '用户登录',
  })
  @ApiBody({
    type: LoginDto,
    required: true,
  })
  @Post('/login')
  @HttpCode(200)
  login(
    @Body() user: LoginDto,
    @ClientInfo() clientInfo: ClientInfoDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    this.clearAuthCookies(req, res);
    return this.mainService.login(user, clientInfo);
  }

  @ApiOperation({
    summary: '退出登录',
  })
  @ApiBody({
    type: LoginDto,
    required: true,
  })
  @NotRequireAuth()
  @Post('/logout')
  @HttpCode(200)
  async logout(
    @User() user: UserDto,
    @ClientInfo() clientInfo: ClientInfoDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    this.clearAuthCookies(req, res);
    if (user?.token) {
      await this.redisService.del(`${CacheEnum.LOGIN_TOKEN_KEY}${user.token}`);
    }
    return this.mainService.logout(clientInfo);
  }

  @ApiOperation({
    summary: '用户注册',
  })
  @ApiBody({
    type: RegisterDto,
    required: true,
  })
  @Post('/register')
  @HttpCode(200)
  register(@Body() user: RegisterDto) {
    return this.mainService.register(user);
  }

  @ApiOperation({
    summary: '账号自助-是否开启用户注册功能',
  })
  @Get('/registerUser')
  async registerUser() {
    // Determine whether the captcha feature is enabled
    const res = await this.configService.getConfigValue('sys.account.registerUser');
    const enable = res === 'true';
    return ResultData.ok(enable, '操作成功');
  }

  @ApiOperation({
    summary: '获取验证图片',
  })
  @Get('/captchaImage')
  async captchaImage() {
    // Determine whether the captcha feature is enabled
    const enable = await this.configService.getConfigValue('sys.account.captchaEnabled');
    const captchaEnabled: boolean = enable === 'true';
    const data = {
      captchaEnabled,
      img: '',
      uuid: '',
    };
    try {
      if (captchaEnabled) {
        const captchaInfo = createMath();
        data.img = captchaInfo.data;
        data.uuid = GenerateUUID();
        await this.redisService.set(
          CacheEnum.CAPTCHA_CODE_KEY + data.uuid,
          captchaInfo.text.toLowerCase(),
          1000 * 60 * 5,
        );
      }
      return ResultData.ok(data, '操作成功');
    } catch (err) {
      return ResultData.fail(500, '生成验证码错误，请重试');
    }
  }

  @ApiOperation({
    summary: '用户信息',
  })
  @Get('/getInfo')
  async getInfo(@User() user: UserDto) {
    return {
      msg: '操作成功',
      code: 200,
      permissions: user.permissions,
      roles: user.roles,
      user: {
        ...user.user,
      },
    };
  }

  @ApiOperation({
    summary: '路由信息',
  })
  @Get('/getRouters')
  getRouters(@User() user: UserDto) {
    const userId = user.user.id.toString();
    return this.mainService.getRouters(userId);
  }

  // @ApiOperation({
  //   summary: '社交登录授权地址',
  // })
  // @Post('sign-in/social')
  // @NotRequireAuth()
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       provider: { type: 'string', example: 'google' },
  //       redirect: { type: 'string', example: '/auth-callback' },
  //       callbackUrl: { type: 'string', example: 'http://localhost:3000/auth/callback/google' },
  //       scopes: {
  //         type: 'array',
  //         items: { type: 'string', example: 'email' },
  //       },
  //       loginHint: { type: 'string', example: 'user@example.com' },
  //     },
  //     required: ['provider'],
  //   },
  // })
  // async socialLogin(
  //   @Body('provider') provider: string,
  //   @Body('redirect') redirect?: string,
  //   @Body('callbackUrl') callbackUrl?: string,
  //   @Body('scopes') scopes?: string[],
  //   @Body('loginHint') loginHint?: string,
  // ) {
  //   if (!provider) {
  //     throw new BadRequestException('提供商不能为空');
  //   }
  //   const result = await this.authService.createOAuthAuthorizationUrl(provider, {
  //     redirect,
  //     callbackUrl,
  //     scopes,
  //     loginHint,
  //   });
  //   return ResultData.ok(result, '操作成功');
  // }
}
