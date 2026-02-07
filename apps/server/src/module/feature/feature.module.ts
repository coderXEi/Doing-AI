import { Module, Global } from '@nestjs/common';
import { DocumentModule } from './document/document.module';
import { DocumentAccessModule } from './document-access/document-access.module';

@Global()
@Module({
  imports: [DocumentModule, DocumentAccessModule],
})
export class FeatureModule {}
