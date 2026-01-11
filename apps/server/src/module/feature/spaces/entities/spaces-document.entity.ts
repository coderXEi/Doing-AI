import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('feat_space_document', {
  comment: '功能空间文档关联表 | Feature Space Document Relation Table',
})
export class SpaceDocumentEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '主键ID | Primary Key ID' })
  public id: number;

  @Column({ type: 'int', name: 'space_id', comment: '空间ID | Space ID' })
  public spaceId: number;

  @Column({ type: 'int', name: 'document_id', comment: '文档ID | Document ID' })
  public documentId: number;
}
