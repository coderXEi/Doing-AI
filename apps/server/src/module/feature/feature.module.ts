import { Module, Global } from '@nestjs/common';
import { DocumentModule } from './document/document.module';

@Global()
@Module({
  imports: [DocumentModule],
})
export class FeatureModule {}
