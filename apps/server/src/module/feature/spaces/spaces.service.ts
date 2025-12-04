import { Repository, In } from 'typeorm';
import { Injectable, BadRequestException } from '@nestjs/common';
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

  /** Create space */
  async createSpace(data: Partial<SpaceEntity>) {
    const space = this.spaceRepo.create(data);
    const saved = await this.spaceRepo.save(space);
    return ResultData.ok(saved);
  }

  /** Find space by ID */
  async findSpaceById(id: number) {
    const space = await this.spaceRepo.findOne({ where: { id } });
    return ResultData.ok(space);
  }

  /** Find all spaces owned by a user */
  async findSpacesByOwner(ownerId: number) {
    const spaces = await this.spaceRepo.find({ where: { ownerId } });
    return ResultData.ok(spaces);
  }

  /** Update space */
  async updateSpace(id: number, data: Partial<SpaceEntity>) {
    const result = await this.spaceRepo.update({ id }, data);
    return ResultData.ok(result);
  }

  /** Delete space */
  async deleteSpace(id: number) {
    const result = await this.spaceRepo.delete({ id });
    return ResultData.ok(result);
  }

  /** Add member */
  async addMember(spaceId: number, userId: number, role = 0) {
    const member = this.spaceMemberRepo.create({ spaceId, userId, role });
    const saved = await this.spaceMemberRepo.save(member);
    return ResultData.ok(saved);
  }

  /** Get space members */
  async getMembers(spaceId: number) {
    const members = await this.spaceMemberRepo.find({ where: { spaceId } });
    return ResultData.ok(members);
  }

  /** Remove member */
  async removeMember(spaceId: number, userId: number) {
    const result = await this.spaceMemberRepo.delete({ spaceId, userId });
    return ResultData.ok(result);
  }

  /** Get all spaces for a user (via member table) */
  async getUserSpaces(userId: number) {
    const memberships = await this.spaceMemberRepo.find({ where: { userId } });
    const spaceIds = memberships.map((m) => m.spaceId);
    if (spaceIds.length === 0) return ResultData.ok([]);
    const spaces = await this.spaceRepo.find({ where: { id: In(spaceIds) } });
    return ResultData.ok(spaces);
  }
}
