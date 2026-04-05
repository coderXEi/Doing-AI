/**
 * 妯″潡璇存槑锛氭枃妗ｈ闂獙璇佹ā鍧椼€?
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from 'src/module/common/common.module';
import { DocumentModule } from 'src/module/feature/document/document.module';
import {
  DocumentEntity,
  DocumentShareSettingsEntity,
} from 'src/module/feature/document/entities/document.entity';
import { SpaceMemberEntity } from '../spaces/entities/spaces-members.entity';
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

const ACCESS_CHECKER_PROVIDERS = [
  OwnerChecker,
  ShareStatusChecker,
  TokenChecker,
  SpaceMemberChecker,
  CollaboratorChecker,
  PasswordChecker,
  ShareScopeChecker,
];

@Module({
  imports: [
    DocumentModule,
    TypeOrmModule.forFeature([DocumentEntity, DocumentShareSettingsEntity, SpaceMemberEntity]),
    // TODO: 鑻ラ」鐩腑 Redis/鏁版嵁搴撴ā鍧楄矾寰勪笉鍚岋紝璇锋牴鎹疄闄呰皟鏁?
    CommonModule,
  ],
  controllers: [DocumentAccessController],
  providers: [
    AccessTokenService,
    ShareSettingsService,
    AccessVerifyEngine,
    ...ACCESS_CHECKER_PROVIDERS,
    {
      provide: ACCESS_CHECKERS,
      useFactory: (...checkers: (typeof ACCESS_CHECKER_PROVIDERS)[number][]) => checkers,
      inject: ACCESS_CHECKER_PROVIDERS,
    },
  ],
  exports: [DocumentModule, AccessTokenService, AccessVerifyEngine],
})
export class DocumentAccessModule {}
