/**
 * 模块说明：文档访问验证模块。
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from 'src/module/common/common.module';
import { DocumentModule } from 'src/module/feature/document/document.module';
import { DocumentShareSettingsEntity } from 'src/module/feature/document/entities/document.entity';
import { DocumentAccessController } from './controllers/document-access.controller';
import { AccessTokenService } from './services/access-token.service';
import { ShareSettingsService } from './services/share-settings.service';
import { OwnerChecker } from './checkers/owner.checker';
import { ShareStatusChecker } from './checkers/share-status.checker';
import { TokenChecker } from './checkers/token.checker';
import { SpaceMemberChecker } from './checkers/space-member.checker';
import { CollaboratorChecker } from './checkers/collaborator.checker';
import { PasswordChecker } from './checkers/password.checker';
import { ShareScopeChecker } from './checkers/share-scope.checker';
import { AccessVerifyEngine, ACCESS_CHECKERS } from './engine/access-verify.engine';

@Module({
  imports: [
    DocumentModule,
    TypeOrmModule.forFeature([DocumentShareSettingsEntity]),
    // TODO: 若项目中 Redis/数据库模块路径不同，请根据实际调整
    CommonModule,
  ],
  controllers: [DocumentAccessController],
  providers: [
    AccessTokenService,
    ShareSettingsService,
    AccessVerifyEngine,
    OwnerChecker,
    ShareStatusChecker,
    TokenChecker,
    SpaceMemberChecker,
    CollaboratorChecker,
    PasswordChecker,
    ShareScopeChecker,
    {
      provide: ACCESS_CHECKERS,
      useFactory: (
        ownerChecker: OwnerChecker,
        shareStatusChecker: ShareStatusChecker,
        tokenChecker: TokenChecker,
        spaceMemberChecker: SpaceMemberChecker,
        collaboratorChecker: CollaboratorChecker,
        passwordChecker: PasswordChecker,
        shareScopeChecker: ShareScopeChecker,
      ) => [
        ownerChecker,
        shareStatusChecker,
        tokenChecker,
        spaceMemberChecker,
        collaboratorChecker,
        passwordChecker,
        shareScopeChecker,
      ],
      inject: [
        OwnerChecker,
        ShareStatusChecker,
        TokenChecker,
        SpaceMemberChecker,
        CollaboratorChecker,
        PasswordChecker,
        ShareScopeChecker,
      ],
    },
  ],
  exports: [DocumentModule, AccessTokenService, AccessVerifyEngine],
})
export class DocumentAccessModule {}
