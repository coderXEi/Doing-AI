/**
 * 模块说明：文档访问验证 API 控制器? */

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/auth.guard';
import { DocumentService } from 'src/module/feature/document/document.service';
import { NotRequireAuth } from 'src/module/system/user/user.decorator';
import { AccessVerifyEngine } from '../engine/access-verify.engine';
import {
  AccessCode,
  AccessContext,
  AccessVerifyInternalResponse,
  AccessVerifyResponse,
} from '../types';
import { ShareSettingsService } from '../services/share-settings.service';
import { AccessTokenService } from '../services/access-token.service';
import { ShareScope } from 'src/module/feature/document/entities/document.entity';

/**
 * 密码验证 DTO
 */
class VerifyPasswordDto {
  /** 访问密码 */
  @ApiProperty({ description: '访问密码' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

/**
 * 设置分享密码 DTO
 */
class SetPasswordDto {
  /** 访问密码 */
  @ApiProperty({ description: '访问密码', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  /** 密码提示 */
  @ApiPropertyOptional({ description: '密码提示', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  hint?: string;
}

/**
 * 更新分享设置 DTO
 */
class UpdateShareSettingsDto {
  /** 是否公开 */
  @ApiPropertyOptional({ description: '是否公开' })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  /** 分享范围 */
  @ApiPropertyOptional({
    description: '分享范围',
    enum: ['space_all', 'public_all'],
  })
  @IsOptional()
  @IsIn(['space_all', 'public_all'])
  shareScope?: 'space_all' | 'public_all';
}

/**
 * 文档访问验证控制器 */
@Controller('documents/:documentId')
export class DocumentAccessController {
  constructor(
    private readonly accessVerifyEngine: AccessVerifyEngine,
    private readonly shareSettingsService: ShareSettingsService,
    private readonly accessTokenService: AccessTokenService,
    private readonly documentService: DocumentService,
  ) {}

  /**
   * 检查文档访问权限
   * @param documentId 文档 ID
   * @param request 请求对象
   */
  @Get('access')
  @NotRequireAuth()
  async checkAccess(
    @Param('documentId') documentId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AccessVerifyResponse> {
    const cookieName = this.getCookieTokenName(documentId);
    const cookieToken = request.cookies?.[cookieName];
    const userId = this.getUserId(request);

    const ctx: AccessContext = {
      documentId,
      userId,
      cookieToken,
      ip: this.getClientIp(request),
      userAgent: request.headers['user-agent'] || '',
    };

    const result = await this.accessVerifyEngine.verify(ctx);
    // 仅当 Token 确实过期或凭据不可信时清除 Cookie。
    // 网络环境变化（REVERIFY_REQUIRED）不应直接丢弃 Token，用户重新验证后会覆盖它。
    if (cookieToken && this.shouldClearCookie(result.code)) {
      response.clearCookie(cookieName, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
    }
    return this.stripInternalFields(result);
  }

  /**
   * 校验访问密码
   * @param documentId 文档 ID
   * @param body 请求体
   * @param request 请求对象
   * @param response 响应对象
   */
  @Post('access/verify-password')
  @NotRequireAuth()
  async verifyPassword(
    @Param('documentId') documentId: string,
    @Body() body: VerifyPasswordDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AccessVerifyResponse> {
    const cookieName = this.getCookieTokenName(documentId);
    const cookieToken = request.cookies?.[cookieName];
    const userId = this.getUserId(request);

    const ctx: AccessContext = {
      documentId,
      userId,
      cookieToken,
      password: body.password,
      ip: this.getClientIp(request),
      userAgent: request.headers['user-agent'] || '',
    };

    const verifyResult = await this.accessVerifyEngine.verify(ctx);
    if (verifyResult.accessible && verifyResult._token) {
      response.cookie(cookieName, verifyResult._token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 604800 * 1000,
        path: '/',
      });
    }

    return this.stripInternalFields(verifyResult);
  }
  /**
   * 获取文档分享设置
   * @param documentId 文档 ID
   * @param request 请求对象
   */
  @Get('share/settings')
  @UseGuards(JwtAuthGuard)
  async getShareSettings(
    @Param('documentId') documentId: string,
    @Req() request: Request,
  ): Promise<{
    isPublic: boolean;
    shareScope: 'space_all' | 'public_all';
    passwordSet: boolean;
    passwordHint: string | null;
  }> {
    const userId = this.getUserId(request);
    const result = await this.documentService.findDocumentById(documentId);
    const document = result.data;
    if (!document || document.userId !== userId) {
      throw new ForbiddenException('无权限查看该文档的分享设置');
    }

    const settings = await this.shareSettingsService.getByDocumentId(documentId);
    return {
      isPublic: settings?.isPublic ?? false,
      shareScope: (settings?.shareScope ?? 'space_all') as 'space_all' | 'public_all',
      passwordSet: !!settings?.passwordHash,
      passwordHint: settings?.passwordHint ?? null,
    };
  }

  /**
   * 更新文档分享设置
   * @param documentId 文档 ID
   * @param body 请求体
   * @param request 请求对象
   */
  @Put('share/settings')
  @UseGuards(JwtAuthGuard)
  async updateShareSettings(
    @Param('documentId') documentId: string,
    @Body() body: UpdateShareSettingsDto,
    @Req() request: Request,
  ): Promise<{
    success: boolean;
    settings: {
      isPublic: boolean;
      shareScope: 'space_all' | 'public_all';
      passwordSet: boolean;
      passwordHint: string | null;
    };
  }> {
    if (body.isPublic === undefined && body.shareScope === undefined) {
      throw new BadRequestException('No share settings provided');
    }

    const userId = this.getUserId(request);
    const result = await this.documentService.findDocumentById(documentId);
    const document = result.data;
    if (!document || document.userId !== userId) {
      throw new ForbiddenException('无权限修改该文档的分享设置');
    }

    if (body.shareScope) {
      await this.shareSettingsService.updateShareScope(
        documentId,
        body.shareScope as ShareScope,
        userId,
      );
    }

    if (body.isPublic !== undefined) {
      await this.shareSettingsService.togglePublicShare(documentId, body.isPublic, userId);
      if (!body.isPublic) {
        await this.accessTokenService.revokeAllTokens(documentId);
      }
    }

    const settings = await this.shareSettingsService.getByDocumentId(documentId);
    return {
      success: true,
      settings: {
        isPublic: settings?.isPublic ?? false,
        shareScope: (settings?.shareScope ?? 'space_all') as 'space_all' | 'public_all',
        passwordSet: !!settings?.passwordHash,
        passwordHint: settings?.passwordHint ?? null,
      },
    };
  }

  /**
   * 设置分享密码
   * @param documentId 文档 ID
   * @param body 请求体
   * @param request 请求对象
   */
  @Put('share/password')
  // TODO: 如项目使用AuthGuard，请替换 JwtAuthGuard
  @UseGuards(JwtAuthGuard)
  async setSharePassword(
    @Param('documentId') documentId: string,
    @Body() body: SetPasswordDto,
    @Req() request: Request,
  ): Promise<{ success: boolean; message: string }> {
    const userId = this.getUserId(request);
    const result = await this.documentService.findDocumentById(documentId);
    const document = result.data;
    if (!document || document.userId !== userId) {
      throw new ForbiddenException('无权限设置分享密码');
    }

    await this.shareSettingsService.setPassword(documentId, body.password, body.hint, userId);
    // 修改分享密码后立即吊销旧 Token，避免旧 Cookie 在有效期内继续访问
    await this.accessTokenService.revokeAllTokens(documentId);

    return { success: true, message: '密码设置成功' };
  }

  /**
   * 移除分享密码
   * @param documentId 文档 ID
   * @param request 请求对象
   */
  @Delete('share/password')
  // TODO: 如项目使用其它AuthGuard，请替换 JwtAuthGuard
  @UseGuards(JwtAuthGuard)
  async removeSharePassword(
    @Param('documentId') documentId: string,
    @Req() request: Request,
  ): Promise<{ success: boolean; message: string }> {
    const userId = this.getUserId(request);
    const result = await this.documentService.findDocumentById(documentId);
    const document = result.data;
    if (!document || document.userId !== userId) {
      throw new ForbiddenException('无权限移除分享密码');
    }

    await this.shareSettingsService.removePassword(documentId, userId);
    await this.accessTokenService.revokeAllTokens(documentId);

    return { success: true, message: '密码已清除' };
  }

  /**
   * 去除响应中的内部字段
   * @param response 验证结果
   */
  private stripInternalFields(response: AccessVerifyInternalResponse): AccessVerifyResponse {
    const { ...rest } = response;
    return rest;
  }

  /**
   * 获取客户IP
   * @param request 请求对象
   */
  private getClientIp(request: Request): string {
    return request.ip || '';
  }

  /**
   * 判断当前结果是否需要清除浏览器中的文档访问 Cookie
   *
   * - TOKEN_EXPIRED / TOKEN_REJECTED：Token 已不可用
   * - PASSWORD_REQUIRED：没有可用 Token，或密码已变更
   * - 其他结果（尤其是 REVERIFY_REQUIRED）保留 Cookie，避免网络变化导致重复验证
   */
  private shouldClearCookie(code: AccessCode): boolean {
    return (
      code === AccessCode.TOKEN_EXPIRED ||
      code === AccessCode.TOKEN_REJECTED ||
      code === AccessCode.PASSWORD_REQUIRED
    );
  }

  /**
   * 获取 Cookie Token 名称
   * @param documentId 文档 ID
   */
  private getCookieTokenName(documentId: string): string {
    return `doc_access_${documentId}`;
  }

  /**
   * 获取当前用户 ID
   * @param request 请求对象
   */
  private getUserId(request: Request): string | undefined {
    const sessionUserId = (request as any).session?.user?.id;
    if (sessionUserId) return sessionUserId;
    const user = (request as any).user;
    return user?.user?.userId || user?.user?.id || user?.userId || user?.id || undefined;
  }
}
