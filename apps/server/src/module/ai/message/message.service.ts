import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { v4 as uuidv4 } from 'uuid';
import { MessageEntity } from './entities/message.entity';
// import { MessageGroupEntity } from './entities/message-group.entity';
// import { MessagePluginEntity } from './entities/message-plugin.entity';
// import { MessageTTSEntity } from './entities/message-tts.entity';
// import { MessageTranslateEntity } from './entities/message-translate.entity';
// import { MessageFileEntity } from './entities/message-file.entity';
// import { MessageQueryEntity } from './entities/message-query.entity';
// import { MessageQueryChunkEntity } from './entities/message-query-chunk.entity';
// import { MessageChunkEntity } from './entities/message-chunk.entity';
import { CreateMessageDto, ListMessagesDto, ToggleMessageFavoriteDto } from './dto';

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(MessageEntity)
    private readonly messageRepo: Repository<MessageEntity>,
    // @InjectRepository(MessageGroupEntity)
    // private readonly messageGroupRepo: Repository<MessageGroupEntity>,
    // @InjectRepository(MessagePluginEntity)
    // private readonly messagePluginRepo: Repository<MessagePluginEntity>,
    // @InjectRepository(MessageTTSEntity)
    // private readonly messageTTSRepo: Repository<MessageTTSEntity>,
    // @InjectRepository(MessageTranslateEntity)
    // private readonly messageTranslateRepo: Repository<MessageTranslateEntity>,
    // @InjectRepository(MessageFileEntity)
    // private readonly messageFileRepo: Repository<MessageFileEntity>,
    // @InjectRepository(MessageQueryEntity)
    // private readonly messageQueryRepo: Repository<MessageQueryEntity>,
    // @InjectRepository(MessageQueryChunkEntity)
    // private readonly messageQueryChunkRepo: Repository<MessageQueryChunkEntity>,
    // @InjectRepository(MessageChunkEntity)
    // private readonly messageChunkRepo: Repository<MessageChunkEntity>,
  ) {}

  /**
   * @description Resolve user ID
   * @descCN 解析用户ID
   * @param user - User object
   * @returns User ID string
   */
  private resolveUserId(user: any): string {
    /**
     * @description Extract user ID from user object
     * @descCN 从用户对象中提取用户ID
     */
    const uid = user?.user?.userId || user?.userId || user;
    if (!uid) throw new BadRequestException('Missing userId');
    return String(uid);
  }

  /**
   * @description Create message
   * @descCN 创建消息
   * @param dto - Message creation data
   * @param user - User object
   * @returns Created message
   */
  async createMessage(dto: CreateMessageDto, user: any) {
    const userId = this.resolveUserId(user);

    const entity = this.messageRepo.create({
      id: uuidv4(),
      role: dto.role,
      content: dto.content ?? null,
      reasoning: (dto as any).reasoning ?? null,
      search: (dto as any).search ?? null,
      metadata: (dto as any).metadata ?? null,
      model: dto.model ?? null,
      provider: dto.provider ?? null,
      favorite: dto.favorite ?? false,
      error: (dto as any).error ?? null,
      tools: (dto as any).tools ?? null,
      traceId: (dto as any).traceId ?? null,
      observationId: (dto as any).observationId ?? null,
      clientId: dto.clientId ?? null,
      userId,
      sessionId: dto.sessionId ?? null,
      parentId: dto.parentId ?? null,
      quotaId: dto.quotaId ?? null,
      agentId: (dto as any).agentId ?? null,
      groupId: dto.groupId ?? null,
      targetId: dto.targetId ?? null,
    });

    const saved = await this.messageRepo.save(entity);
    return ResultData.ok(saved);
  }

  /**
   * @description List messages
   * @descCN 获取消息列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated messages list
   */
  async listMessages(query: ListMessagesDto, user: any) {
    const userId = this.resolveUserId(user);
    const safePage = Math.max(1, Number(query.page) || 1);
    const safePageSize = Math.min(200, Math.max(1, Number(query.pageSize) || 20));

    const qb = this.messageRepo.createQueryBuilder('m').where('m.user_id = :userId', { userId });

    if (query.sessionId) qb.andWhere('m.session_id = :sessionId', { sessionId: query.sessionId });
    if (query.topicId) qb.andWhere('m.topic_id = :topicId', { topicId: query.topicId });
    if (query.threadId) qb.andWhere('m.thread_id = :threadId', { threadId: query.threadId });
    if (query.groupId) qb.andWhere('m.group_id = :groupId', { groupId: query.groupId });
    if (query.messageGroupId)
      qb.andWhere('m.message_group_id = :messageGroupId', {
        messageGroupId: query.messageGroupId,
      });

    const [items, total] = await qb
      .orderBy('m.create_time', 'DESC')
      .skip((safePage - 1) * safePageSize)
      .take(safePageSize)
      .getManyAndCount();

    return ResultData.ok({ items, total, page: safePage, pageSize: safePageSize });
  }

  /**
   * @description Get single message
   * @descCN 获取单个消息
   * @param id - Message ID
   * @param user - User object
   * @returns Message data
   */
  async getMessage(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const message = await this.messageRepo.findOne({ where: { id, userId } as any });
    if (!message) throw new NotFoundException('Message not found');
    return ResultData.ok(message);
  }

  /**
   * @description Toggle message favorite status
   * @descCN 切换消息收藏状态
   * @param id - Message ID
   * @param dto - Toggle data
   * @param user - User object
   * @returns Updated message
   */
  async toggleFavorite(id: string, dto: ToggleMessageFavoriteDto, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.messageRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Message not found');

    await this.messageRepo.update({ id, userId } as any, { favorite: !!dto.favorite } as any);
    const updated = await this.messageRepo.findOne({ where: { id, userId } });
    return ResultData.ok(updated);
  }

  /**
   * @description Delete message
   * @descCN 删除消息
   * @param id - Message ID
   * @param user - User object
   * @returns Success status
   */
  async deleteMessage(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.messageRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Message not found');

    // Clear parent references when deleting a message
    await this.messageRepo.update({ userId, parentId: id } as any, { parentId: null } as any);
    await this.messageRepo.update({ userId, quotaId: id } as any, { quotaId: null } as any);

    // Delete the message
    await this.messageRepo.delete({ id, userId } as any);
    return ResultData.ok({ success: true });
  }

  /**
   * @description List messages by session
   * @descCN 按会话获取消息列表
   * @param sessionId - Session ID
   * @param user - User object
   * @returns Messages list
   */
  async listMessagesBySession(sessionId: string, user: any) {
    const userId = this.resolveUserId(user);
    const messages = await this.messageRepo.find({
      where: { sessionId, userId } as any,
      order: { createTime: 'ASC' },
    });
    return ResultData.ok(messages);
  }
}
