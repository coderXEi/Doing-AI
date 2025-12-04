import { Module, Global } from '@nestjs/common';
import { Document } from './document/document.module';

@Global()
@Module({
  imports: [Document],
})
export class FeatureModule {}
