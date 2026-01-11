import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { v4 as uuidv4 } from 'uuid';
import { ChatEntity, CHAT_SOURCE } from './entities/chat.entity';

import { SessionEntity } from 'src/module/ai/session/entities/session.entity';
import { MessageEntity } from 'src/module/ai/message/entities/message.entity';
import { CreateChatDto, ListChatDto, UpdateChatDto } from './dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatEntity)
    private readonly chatRepo: Repository<ChatEntity>,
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
    const saved = await this.chatRepo.save({
      id: uuidv4(),
      userId,
      title: dto.title ?? null,
      description: dto.description ?? null,
      config: dto.config ?? { scene: 'casual' },
      clientId: dto.clientId ?? null,
    });
    return ResultData.ok(saved);
  }

  /**
   * @description Initialize default chat  for user
   * @descCN 为用户初始化默认聊天
   * @param user - User object
   * @returns Default chat
   */
  async initializeDefaultChat(user: any) {
    const userId = this.resolveUserId(user);

    // Check if default chat already exists
    const existing = await this.chatRepo.findOne({
      where: { userId },
    });

    if (existing?.config?.isDefault) {
      return ResultData.ok(existing);
    }

    // Create default chat
    const entity = this.chatRepo.create({
      id: uuidv4(),
      userId,
      title: '随便聊聊',
      description: '默认主聊天',
      config: {
        isDefault: true,
        scene: 'casual',
        systemPrompt: '你是一个有帮助的AI助手，可以帮助用户解决问题、提供建议和进行对话。',
      },
      clientId: null,
    });

    const saved = await this.chatRepo.save(entity);
    return ResultData.ok(saved);
  }

  /**
   * @description Get default chat  for user
   * @descCN 获取用户的默认聊天
   * @param user - User object
   * @returns Default chat
   */
  async getDefaultChat(user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.chatRepo.findOne({
      where: { userId },
    });

    // Check if found chat has isDefault flag in config
    if (!found || !found.config?.isDefault) {
      // Initialize if not exists
      return this.initializeDefaultChat(user);
    }

    return ResultData.ok(found);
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

    // Delete related sessions and messages
    const sessions = await this.sessionRepo.find({ where: { id, userId } });
    for (const session of sessions) {
      await this.messageRepo.delete({ sessionId: session.id, userId });
    }
    await this.sessionRepo.delete({ id, userId });

    // Delete the chat
    await this.messageRepo.update({ userId, id }, { id: null });
    await this.chatRepo.delete({ id, userId });
    return ResultData.ok({ success: true });
  }
}
