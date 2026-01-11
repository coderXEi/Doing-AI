import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { v4 as uuidv4 } from 'uuid';
// import { SessionGroupEntity } from './entities/session-group.entity';
import { SessionEntity, SessionType } from './entities/session.entity';
import { MessageEntity } from 'src/module/ai/message/entities/message.entity';
import {
  CreateSessionDto,
  CreateSessionGroupDto,
  ListSessionsDto,
  UpdateSessionDto,
  UpdateSessionGroupDto,
} from './dto';

@Injectable()
export class SessionService {
  constructor(
    // @InjectRepository(SessionGroupEntity)
    // private readonly groupRepo: Repository<SessionGroupEntity>,
    @InjectRepository(SessionEntity)
    private readonly sessionRepo: Repository<SessionEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepo: Repository<MessageEntity>,
  ) {}

  /**
   * @description Generate random slug
   * @descCN 生成随机标识
   * @param len - Length of slug
   * @returns Random slug string
   */
  private randomSlug(len = 10) {
    const s = Math.random().toString(36).slice(2);
    return s.length >= len
      ? s.slice(0, len)
      : `${s}${Math.random()
          .toString(36)
          .slice(2, 2 + (len - s.length))}`;
  }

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
  //  * @description Create session group
  //  * @descCN 创建会话组
  //  * @param dto - Group creation data
  //  * @param user - User object
  //  * @returns Created group
  //  */
  // async createGroup(dto: CreateSessionGroupDto, user: any) {
  //   const userId = this.resolveUserId(user);
  //   const entity = this.groupRepo.create({
  //     id: uuidv4(),
  //     name: dto.name,
  //     sort: dto.sort ?? null,
  //     userId,
  //     clientId: dto.clientId ?? null,
  //   });
  //   const saved = await this.groupRepo.save(entity);
  //   return ResultData.ok(saved);
  // }

  // /**
  //  * @description List session groups
  //  * @descCN 获取会话组列表
  //  * @param user - User object
  //  * @param page - Page number
  //  * @param pageSize - Page size
  //  * @returns Paginated groups list
  //  */
  // async listGroups(user: any, page = 1, pageSize = 20) {
  //   const userId = this.resolveUserId(user);
  //   const safePage = Math.max(1, Number(page) || 1);
  //   const safePageSize = Math.min(100, Math.max(1, Number(pageSize) || 20));

  //   const qb = this.groupRepo
  //     .createQueryBuilder('g')
  //     .where('g.user_id = :userId', { userId })
  //     .orderBy('g.sort', 'DESC')
  //     .addOrderBy('gcreate_time', 'DESC')
  //     .skip((safePage - 1) * safePageSize)
  //     .take(safePageSize);

  //   const [items, total] = await qb.getManyAndCount();
  //   return ResultData.ok({ items, total, page: safePage, pageSize: safePageSize });
  // }

  // /**
  //  * @description Get session group
  //  * @descCN 获取会话组
  //  * @param id - Group ID
  //  * @param user - User object
  //  * @returns Group data
  //  */
  // async getGroup(id: string, user: any) {
  //   const userId = this.resolveUserId(user);
  //   const found = await this.groupRepo.findOne({ where: { id, userId } });
  //   if (!found) throw new NotFoundException('Session group not found');
  //   return ResultData.ok(found);
  // }

  // /**
  //  * @description Update session group
  //  * @descCN 更新会话组
  //  * @param id - Group ID
  //  * @param dto - Update data
  //  * @param user - User object
  //  * @returns Updated group
  //  */
  // async updateGroup(id: string, dto: UpdateSessionGroupDto, user: any) {
  //   const userId = this.resolveUserId(user);
  //   const found = await this.groupRepo.findOne({ where: { id, userId } });
  //   if (!found) throw new NotFoundException('Session group not found');

  //   await this.groupRepo.update(
  //     { id, userId } as any,
  //     {
  //       name: dto.name ?? found.name,
  //       sort: dto.sort ?? found.sort,
  //       clientId: dto.clientId ?? found.clientId,
  //     } as any,
  //   );

  //   const updated = await this.groupRepo.findOne({ where: { id, userId } });
  //   return ResultData.ok(updated);
  // }

  // /**
  //  * @description Delete session group
  //  * @descCN 删除会话组
  //  * @param id - Group ID
  //  * @param user - User object
  //  * @returns Success status
  //  */
  // async deleteGroup(id: string, user: any) {
  //   const userId = this.resolveUserId(user);
  //   const found = await this.groupRepo.findOne({ where: { id, userId } });
  //   if (!found) throw new NotFoundException('Session group not found');

  //   await this.sessionRepo.update({ userId, groupId: id } as any, { groupId: null } as any);
  //   await this.groupRepo.delete({ id, userId } as any);
  //   return ResultData.ok({ success: true });
  // }

  // /**
  //  * @description Create session
  //  * @descCN 创建会话
  //  * @param dto - Session creation data
  //  * @param user - User object
  //  * @returns Created session
  //  */
  async createSession(dto: CreateSessionDto, user: any) {
    const userId = this.resolveUserId(user);

    const id = uuidv4();
    const type = dto.type ?? SessionType.AGENT;

    const base = {
      id,
      userId,
      slug: dto.slug || this.randomSlug(),
      title: dto.title ?? null,
      description: dto.description ?? null,
      avatar: dto.avatar ?? null,
      backgroundColor: dto.backgroundColor ?? null,
      type,
      groupId: dto.groupId ?? null,
      clientId: dto.clientId ?? null,
      pinned: dto.pinned ?? false,
    };

    for (let i = 0; i < 3; i++) {
      try {
        const entity = this.sessionRepo.create(base);
        const saved = await this.sessionRepo.save(entity);
        return ResultData.ok(saved);
      } catch (e: any) {
        if (i === 2) throw e;
        base.slug = this.randomSlug();
      }
    }

    throw new BadRequestException('Create session failed');
  }

  /**
   * @description List sessions
   * @descCN 获取会话列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated sessions list
   */
  async listSessions(query: ListSessionsDto, user: any) {
    const userId = this.resolveUserId(user);

    const safePage = Math.max(1, Number(query.page) || 1);
    const safePageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));

    const qb = this.sessionRepo.createQueryBuilder('s').where('s.user_id = :userId', { userId });

    if (query.groupId) qb.andWhere('s.group_id = :groupId', { groupId: query.groupId });
    if (query.clientId) qb.andWhere('s.client_id = :clientId', { clientId: query.clientId });
    if (query.pinned !== undefined) {
      if (query.pinned === 'true' || query.pinned === 'false') {
        qb.andWhere('s.pinned = :pinned', { pinned: query.pinned === 'true' });
      }
    }

    const [items, total] = await qb
      .orderBy('s.pinned', 'DESC')
      .addOrderBy('s.create_time', 'DESC')
      .skip((safePage - 1) * safePageSize)
      .take(safePageSize)
      .getManyAndCount();

    return ResultData.ok({ items, total, page: safePage, pageSize: safePageSize });
  }

  /**
   * @description Get single session
   * @descCN 获取单个会话
   * @param id - Session ID
   * @param user - User object
   * @returns Session data
   */
  async getSession(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.sessionRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Session not found');
    return ResultData.ok(found);
  }

  /**
   * @description Update session
   * @descCN 更新会话
   * @param id - Session ID
   * @param dto - Update data
   * @param user - User object
   * @returns Updated session
   */
  async updateSession(id: string, dto: UpdateSessionDto, user: any) {
    const userId = this.resolveUserId(user);

    const found = await this.sessionRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Session not found');

    await this.sessionRepo.update(
      { id, userId } as any,
      {
        title: dto.title ?? found.title,
        description: dto.description ?? found.description,
        avatar: dto.avatar ?? found.avatar,
        backgroundColor: dto.backgroundColor ?? found.backgroundColor,
        type: dto.type ?? found.type,
        groupId: dto.groupId ?? found.groupId,
        clientId: dto.clientId ?? found.clientId,
        pinned: dto.pinned ?? found.pinned,
      } as any,
    );

    const updated = await this.sessionRepo.findOne({ where: { id, userId } });
    return ResultData.ok(updated);
  }

  /**
   * @description Delete session
   * @descCN 删除会话
   * @param id - Session ID
   * @param user - User object
   * @returns Success status
   */
  async deleteSession(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.sessionRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Session not found');

    // 1) Delete messages under this session
    await this.messageRepo.delete({ userId, sessionId: id } as any);

    // 2) Delete session itself
    await this.sessionRepo.delete({ id, userId } as any);
    return ResultData.ok({ success: true });
  }
}
