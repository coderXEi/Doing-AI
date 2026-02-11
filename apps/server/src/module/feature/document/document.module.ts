import { Module } from '@nestjs/common';
import { DocumentService } from './document.service';
import { DocumentController } from './document.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentBlockEntity } from './entities/document-block.entity';
import { DocumentEntity, DocumentShareSettingsEntity } from './entities/document.entity';
import { DocumentCollaborateEntity } from './entities/document-collaborate.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DocumentBlockEntity,
      DocumentEntity,
      DocumentCollaborateEntity,
      DocumentShareSettingsEntity,
    ]),
  ],
  controllers: [DocumentController],
  providers: [DocumentService],
  exports: [DocumentService],
})
export class DocumentModule {}
