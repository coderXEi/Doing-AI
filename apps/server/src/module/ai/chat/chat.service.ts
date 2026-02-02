import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { ChatAgentEntity, ChatConfig, CHAT_SOURCE } from './entities/chat.entity';

import { SessionEntity } from 'src/module/ai/session/entities/session.entity';
import { MessageEntity } from 'src/module/ai/message/entities/message.entity';
import { CreateChatDto, ListChatDto, UpdateChatDto } from './dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatAgentEntity)
    private readonly chatRepo: Repository<ChatAgentEntity>,
    @InjectRepository(SessionEntity)
    private readonly sessionRepo: Repository<SessionEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepo: Repository<MessageEntity>,
  ) {}

  /**
   * @description Resolve user ID
   * @descCN 解析用户ID
   * @param user - User object
   * @returns User ID string
   */
  private resolveUserId(user: any): string {
    const uid = user?.user?.userId || user?.userId || user;
    if (!uid) throw new BadRequestException('Missing userId');
    return String(uid);
  }

  /**
   * @description Create chat
   * @descCN 创建聊天
   * @param dto - Chat  creation data
   * @param user - User object
   * @returns Created chat
   */
  async createChat(dto: CreateChatDto, user: any) {
    const userId = this.resolveUserId(user);
    const config: ChatConfig = { scene: 'casual', ...(dto.config ?? {}) };
    const saved = await this.chatRepo.save({
      userId,
      title: dto.title ?? null,
      description: dto.description ?? null,
      config,
      clientId: dto.clientId ?? null,
    });
    return ResultData.ok(saved);
  }

  /**
   * @description List Builtin chat
   * @descCN 获取 Builtin 聊天列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated chat list
   */
  async listBuiltinChat(query: ListChatDto) {
    const safePage = Math.max(1, Number(query.page) || 1);
    const safePageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));

    const qb = this.chatRepo
      .createQueryBuilder('g')
      .where('g.source = :source', { source: CHAT_SOURCE.BUILTIN })
      .orderBy('g.create_time', 'DESC')
      .skip((safePage - 1) * safePageSize)
      .take(safePageSize);

    const [items, total] = await qb.getManyAndCount();

    return ResultData.ok({ items, total, page: safePage, pageSize: safePageSize });
  }

  /**
   * @description List chat
   * @descCN 获取聊天列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated chat list
   */
  async listChat(query: ListChatDto, user: any) {
    const userId = this.resolveUserId(user);
    const safePage = Math.max(1, Number(query.page) || 1);
    const safePageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));

    const qb = this.chatRepo
      .createQueryBuilder('g')
      .where('g.user_id = :userId', { userId })
      .andWhere('g.source != :source', {
        source: CHAT_SOURCE.BUILTIN,
      })
      .orderBy('g.create_time', 'DESC')
      .skip((safePage - 1) * safePageSize)
      .take(safePageSize);

    const [items, total] = await qb.getManyAndCount();

    return ResultData.ok({ items, total, page: safePage, pageSize: safePageSize });
  }

  /**
   * @description Get chat
   * @descCN 获取聊天
   * @param id - Chat  ID
   * @param user - User object
   * @returns Chat  data
   */
  async getChat(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.chatRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Chat  not found');
    return ResultData.ok(found);
  }

  /**
   * @description Update chat
   * @descCN 更新聊天
   * @param id - Chat  ID
   * @param dto - Update data
   * @param user - User object
   * @returns Updated chat
   */
  async updateChat(id: string, dto: UpdateChatDto, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.chatRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Chat  not found');

    await this.chatRepo.update(
      { id, userId } as any,
      {
        title: dto.title ?? found.title,
        description: dto.description ?? found.description,
        config: dto.config ? { ...found.config, ...dto.config } : found.config,
        clientId: dto.clientId ?? found.clientId,
      } as any,
    );

    const updated = await this.chatRepo.findOne({ where: { id, userId } });
    return ResultData.ok(updated);
  }

  /**
   * @description Delete chat
   * @descCN 删除聊天
   * @param id - Chat  ID
   * @param user - User object
   * @returns Success status
   */
  async deleteChat(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.chatRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Chat  not found');

    // Prevent deletion of default chat
    if (found.config?.isDefault) {
      throw new BadRequestException('Cannot delete default chat ');
    }

    await this.chatRepo.delete({ id, userId } as any);
    return ResultData.ok({ success: true });
  }
}
