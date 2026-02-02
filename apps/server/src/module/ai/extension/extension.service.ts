import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { ExtensionEntity, ExtensionType } from './entities/extension.entity';
import { CreateExtensionDto, UpdateExtensionDto, ExtensionQueryDto } from './dto/extension.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ExtensionService {
  private readonly logger = new Logger(ExtensionService.name);

  constructor(
    @InjectRepository(ExtensionEntity)
    private readonly extensionRepo: Repository<ExtensionEntity>,
  ) {}

  private resolveUserId(user: any): string {
    return user?.sub || user?.userId || user?.id;
  }

  /**
   * @description Create extension
   * @descCN 创建扩展
   * @param dto
   * @param user
   * @returns
   */
  async createExtension(dto: CreateExtensionDto, user: any) {
    const userId = this.resolveUserId(user);

    if (dto.clientId) {
      const existing = await this.extensionRepo.findOne({
        where: { clientId: dto.clientId, delFlag: 0 },
      });
      if (existing) {
        throw new Error('Client ID already exists');
      }
    }

    const extension = this.extensionRepo.create({
      id: uuidv4(),
      ...dto,
      userId,
      delFlag: 0,
      status: 1,
    });

    const saved = await this.extensionRepo.save(extension);
    return ResultData.ok(saved);
  }

  /**
   * @description Get extensions list
   * @descCN 获取扩展列表
   * @param query
   * @param user
   * @returns
   */
  async getExtensions(query: ExtensionQueryDto, user: any) {
    const userId = this.resolveUserId(user);
    const { page = 1, pageSize = 10, type, title, tags } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {
      userId,
      delFlag: 0,
    };

    if (type) {
      where.type = type;
    }

    if (title) {
      where.title = Like(`%${title}%`);
    }

    if (tags && tags.length > 0) {
      where.tags = Like(`%${tags[0]}%`);
    }

    const [items, total] = await this.extensionRepo.findAndCount({
      where,
      skip,
      take: pageSize,
      order: { createTime: 'DESC' },
    });

    return ResultData.ok({
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  }

  /**
   * @description Get single extension
   * @descCN 获取单个扩展
   * @param id
   * @param user
   * @returns
   */
  async getExtension(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const extension = await this.extensionRepo.findOne({
      where: { id, userId, delFlag: 0 },
    });

    if (!extension) {
      throw new NotFoundException('Extension not found');
    }

    return ResultData.ok(extension);
  }

  /**
   * @description Update extension
   * @descCN 更新扩展
   * @param id
   * @param dto
   * @param user
   * @returns
   */
  async updateExtension(id: string, dto: UpdateExtensionDto, user: any) {
    const userId = this.resolveUserId(user);
    const existing = await this.extensionRepo.findOne({
      where: { id, userId, delFlag: 0 },
    });

    if (!existing) {
      throw new NotFoundException('Extension not found');
    }

    if (dto.clientId && dto.clientId !== existing.clientId) {
      const conflict = await this.extensionRepo.findOne({
        where: { clientId: dto.clientId, delFlag: 0 },
      });
      if (conflict) {
        throw new Error('Client ID already exists');
      }
    }

    await this.extensionRepo.update({ id, userId }, dto);
    const updated = await this.extensionRepo.findOne({
      where: { id, userId, delFlag: 0 },
    });

    return ResultData.ok(updated);
  }

  /**
   * @description Delete extension
   * @descCN 删除扩展
   * @param id
   * @param user
   * @returns
   */
  async deleteExtension(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const existing = await this.extensionRepo.findOne({
      where: { id, userId, delFlag: 0 },
    });

    if (!existing) {
      throw new NotFoundException('Extension not found');
    }

    await this.extensionRepo.update({ id, userId }, { delFlag: 1 });
    return ResultData.ok({ success: true });
  }

  /**
   * @description Get extensions by type
   * @descCN 按类型获取扩展
   * @param type
   * @param user
   * @returns
   */
  async getExtensionsByType(type: ExtensionType, user: any) {
    const userId = this.resolveUserId(user);
    const extensions = await this.extensionRepo.find({
      where: { userId, type, delFlag: 0, status: 1 },
      order: { createTime: 'DESC' },
    });

    return ResultData.ok(extensions);
  }

  /**
   * @description Toggle extension status
   * @descCN 切换扩展状态
   * @param id
   * @param user
   * @returns
   */
  async toggleExtensionStatus(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const existing = await this.extensionRepo.findOne({
      where: { id, userId, delFlag: 0 },
    });

    if (!existing) {
      throw new NotFoundException('Extension not found');
    }

    const newStatus = existing.status === 1 ? 0 : 1;
    await this.extensionRepo.update({ id, userId }, { status: newStatus });

    return ResultData.ok({ status: newStatus });
  }
}
