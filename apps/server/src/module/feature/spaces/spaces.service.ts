import { Repository, In } from 'typeorm';
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ResultData } from 'src/common/utils/result';
import { SpaceEntity } from './entities/spaces.entity';
import { SpaceMemberEntity } from './entities/spaces-members.entity';

@Injectable()
export class SpacesService {
  constructor(
    @InjectRepository(SpaceEntity)
    private readonly spaceRepo: Repository<SpaceEntity>,
    @InjectRepository(SpaceMemberEntity)
    private readonly spaceMemberRepo: Repository<SpaceMemberEntity>,
  ) {}

  /**
   * @description Create space
   * @descCN 创建空间
   * @param data - Space creation data
   * @returns Created space
   */
  async createSpace(data: Partial<SpaceEntity>) {
    const space = this.spaceRepo.create(data);
    const saved = await this.spaceRepo.save(space);
    return ResultData.ok(saved);
  }

  /**
   * @description Find space by ID
   * @descCN 根据ID查找空间
   * @param id - Space ID
   * @returns Space data
   */
  async findSpaceById(id: number) {
    const space = await this.spaceRepo.findOne({ where: { id } });
    if (!space) throw new NotFoundException('Space not found');
    return ResultData.ok(space);
  }

  /**
   * @description Find all spaces owned by a user
   * @descCN 查找用户拥有的所有空间
   * @param ownerId - User ID
   * @returns Spaces list
   */
  async findSpacesByOwner(ownerId: number) {
    const spaces = await this.spaceRepo.find({ where: { ownerId } });
    return ResultData.ok(spaces);
  }

  /**
   * @description Update space
   * @descCN 更新空间
   * @param id - Space ID
   * @param data - Space update data
   * @returns Updated space
   */
  async updateSpace(id: number, data: Partial<SpaceEntity>) {
    const result = await this.spaceRepo.update({ id }, data);
    return ResultData.ok(result);
  }

  /**
   * @description Delete space
   * @descCN 删除空间
   * @param id - Space ID
   * @returns Delete result
   */
  async deleteSpace(id: number) {
    const result = await this.spaceRepo.delete({ id });
    if (result.affected === 0) throw new NotFoundException('Space not found');
    return ResultData.ok(result);
  }

  /**
   * @description Add member
   * @descCN 添加成员
   * @param spaceId - Space ID
   * @param userId - User ID
   * @param role - Member role
   * @returns Added member
   */
  async addMember(spaceId: number, userId: number, role = 0) {
    const member = this.spaceMemberRepo.create({ spaceId, userId, role });
    const saved = await this.spaceMemberRepo.save(member);
    return ResultData.ok(saved);
  }

  /**
   * @description Get space members
   * @descCN 获取空间成员
   * @param spaceId - Space ID
   * @returns Members list
   */
  async getMembers(spaceId: number) {
    const members = await this.spaceMemberRepo.find({ where: { spaceId } });
    return ResultData.ok(members);
  }

  /**
   * @description Remove member
   * @descCN 移除成员
   * @param spaceId - Space ID
   * @param userId - User ID
   * @returns Remove result
   */
  async removeMember(spaceId: number, userId: number) {
    const result = await this.spaceMemberRepo.delete({ spaceId, userId });
    return ResultData.ok(result);
  }

  /**
   * @description Get all spaces for a user (via member table)
   * @descCN 获取用户的所有空间（通过成员表）
   * @param userId - User ID
   * @returns Spaces list
   */
  async getUserSpaces(userId: number) {
    const memberships = await this.spaceMemberRepo.find({ where: { userId } });
    const spaceIds = memberships.map((m) => m.spaceId);
    if (spaceIds.length === 0) return ResultData.ok([]);
    const spaces = await this.spaceRepo.find({ where: { id: In(spaceIds) } });
    return ResultData.ok(spaces);
  }
}
