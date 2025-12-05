import { InjectRedis } from '@songkeys/nestjs-redis';
import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  constructor(@InjectRedis() private readonly client: Redis) {}

  getClient(): Redis {
    return this.client;
  }

  /**
   * Get basic Redis server information
   * @returns parsed info object
   */
  async getInfo() {
    // Connect to Redis server
    const rawInfo = await this.client.info();
    // Split string by lines
    const lines = rawInfo.split('\r\n');
    const parsedInfo = {};
    // Iterate each line and split key-value pairs
    lines.forEach((line) => {
      const [key, value] = line.split(':');
      parsedInfo[key?.trim()] = value?.trim();
    });
    return parsedInfo;
  }

  /**
   * Paginated cache data query
   * @param data query parameters including key, pageSize, pageNum
   * @returns list of cached items
   */
  async skipFind(data: { key: string; pageSize: number; pageNum: number }) {
    const rawInfo = await this.client.lrange(
      data.key,
      (data.pageNum - 1) * data.pageSize,
      data.pageNum * data.pageSize,
    );
    return rawInfo;
  }
  /**
   * Get total number of cached keys
   * @returns count of keys in database
   */
  async getDbSize() {
    return await this.client.dbsize();
  }

  /**
   * Get command statistics
   * @returns array of command stats
   */
  async commandStats() {
    const rawInfo = await this.client.info('commandstats');
    // Split string by lines
    const lines = rawInfo.split('\r\n');
    const commandStats = [];
    // Iterate each line and split key-value pairs
    lines.forEach((line) => {
      const [key, value] = line.split(':');
      if (key && value) {
        commandStats.push({
          name: key?.trim()?.replaceAll('cmdstat_', ''),
          value: +value?.trim()?.split(',')[0]?.split('=')[1],
        });
      }
    });
    return commandStats;
  }

  /* --------------------- String related -------------------------- */

  /**
   * Store a key-value pair
   * @param key storage key
   * @param val value to store
   * @param ttl optional expiration time in milliseconds
   */
  async set(key: string, val: any, ttl?: number): Promise<'OK' | null> {
    const data = JSON.stringify(val);
    if (!ttl) return await this.client.set(key, data);
    return await this.client.set(key, data, 'PX', ttl);
  }

  async mget(keys: string[]): Promise<any[]> {
    if (!keys) return null;
    const list = await this.client.mget(keys);
    return list.map((item) => JSON.parse(item));
  }

  /**
   * Retrieve corresponding value
   * @param key storage key
   */
  async get(key: string): Promise<any> {
    if (!key || key === '*') return null;
    const res = await this.client.get(key);
    return JSON.parse(res);
  }

  async del(keys: string | string[]): Promise<number> {
    if (!keys || keys === '*') return 0;
    if (typeof keys === 'string') keys = [keys];
    return await this.client.del(...keys);
  }

  async ttl(key: string): Promise<number | null> {
    if (!key) return null;
    return await this.client.ttl(key);
  }

  /**
   * Get all keys matching pattern
   * @param key pattern to match
   */
  async keys(key?: string) {
    return await this.client.keys(key);
  }

  /* ----------------------- hash ----------------------- */

  /**
   * Set a single field value in hash
   * @param key hash key
   * @param field field name
   * @param value field value
   */
  async hset(key: string, field: string, value: string): Promise<string | number | null> {
    if (!key || !field) return null;
    return await this.client.hset(key, field, value);
  }

  /**
   * Set multiple field values in hash
   * @param key hash key
   * @param data key-value pairs to set
   * @param expire optional expiration in seconds
   */
  async hmset(
    key: string,
    data: Record<string, string | number | boolean>,
    expire?: number,
  ): Promise<number | any> {
    if (!key || !data) return 0;
    const result = await this.client.hmset(key, data);
    if (expire) {
      await this.client.expire(key, expire);
    }
    return result;
  }

  /**
   * Get a single field value from hash
   * @param key hash key
   * @param field field name
   */
  async hget(key: string, field: string): Promise<number | string | null> {
    if (!key || !field) return 0;
    return await this.client.hget(key, field);
  }

  /**
   * Get all field values from hash
   * @param key hash key
   */
  async hvals(key: string): Promise<string[]> {
    if (!key) return [];
    return await this.client.hvals(key);
  }

  async hGetAll(key: string): Promise<Record<string, string>> {
    return await this.client.hgetall(key);
  }
  /**
   * Delete one or more fields from hash
   * @param key hash key
   * @param fields field(s) to delete
   */
  async hdel(key: string, fields: string | string[]): Promise<string[] | number> {
    if (!key || fields.length === 0) return 0;
    return await this.client.hdel(key, ...fields);
  }

  /**
   * Delete all fields from hash
   * @param key hash key
   */
  async hdelAll(key: string): Promise<string[] | number> {
    if (!key) return 0;
    const fields = await this.client.hkeys(key);
    if (fields.length === 0) return 0;
    return await this.hdel(key, fields);
  }

  /* -----------   List related operations ------------------ */

  /**
   * Get list length
   * @param key list key
   */
  async lLength(key: string): Promise<number> {
    if (!key) return 0;
    return await this.client.llen(key);
  }

  /**
   * Set list element value by index
   * @param key list key
   * @param index element index
   * @param val value to set
   */
  async lSet(key: string, index: number, val: string): Promise<'OK' | null> {
    if (!key || index < 0) return null;
    return await this.client.lset(key, index, val);
  }

  /**
   * Get list element by index
   * @param key list key
   * @param index element index
   */
  async lIndex(key: string, index: number): Promise<string | null> {
    if (!key || index < 0) return null;
    return await this.client.lindex(key, index);
  }

  /**
   * Get elements within specified range
   * @param key list key
   * @param start start index (0-based)
   * @param stop end index (-1 returns all)
   */
  async lRange(key: string, start: number, stop: number): Promise<string[] | null> {
    if (!key) return null;
    return await this.client.lrange(key, start, stop);
  }

  /**
   * Insert one or more values at list head
   * @param key list key
   * @param val value(s) to insert
   */
  async lLeftPush(key: string, ...val: string[]): Promise<number> {
    if (!key) return 0;
    return await this.client.lpush(key, ...val);
  }

  /**
   * Insert value(s) at list head only if list exists
   * @param key list key
   * @param val value(s) to insert
   */
  async lLeftPushIfPresent(key: string, ...val: string[]): Promise<number> {
    if (!key) return 0;
    return await this.client.lpushx(key, ...val);
  }

  /**
   * Insert value before pivot if pivot exists
   * @param key list key
   * @param pivot reference element
   * @param val value to insert
   */
  async lLeftInsert(key: string, pivot: string, val: string): Promise<number> {
    if (!key || !pivot) return 0;
    return await this.client.linsert(key, 'BEFORE', pivot, val);
  }

  /**
   * Insert value after pivot if pivot exists
   * @param key list key
   * @param pivot reference element
   * @param val value to insert
   */
  async lRightInsert(key: string, pivot: string, val: string): Promise<number> {
    if (!key || !pivot) return 0;
    return await this.client.linsert(key, 'AFTER', pivot, val);
  }

  /**
   * Append one or more values to list
   * @param key list key
   * @param val value(s) to append
   */
  async lRightPush(key: string, ...val: string[]): Promise<number> {
    if (!key) return 0;
    return await this.client.lpush(key, ...val);
  }

  /**
   * Append value(s) to list only if list exists
   * @param key list key
   * @param val value(s) to append
   */
  async lRightPushIfPresent(key: string, ...val: string[]): Promise<number> {
    if (!key) return 0;
    return await this.client.rpushx(key, ...val);
  }

  /**
   * Remove and return the first element of the list
   * @param key list key
   */
  async lLeftPop(key: string): Promise<string> {
    if (!key) return null;
    const result = await this.client.blpop(key);
    return result.length > 0 ? result[0] : null;
  }

  /**
   * Remove and return the last element of the list
   * @param key list key
   */
  async lRightPop(key: string): Promise<string> {
    if (!key) return null;
    const result = await this.client.brpop(key);
    return result.length > 0 ? result[0] : null;
  }

  /**
   * Trim list to only keep elements within specified range
   * @param key list key
   * @param start start index
   * @param stop end index
   */
  async lTrim(key: string, start: number, stop: number): Promise<'OK' | null> {
    if (!key) return null;
    return await this.client.ltrim(key, start, stop);
  }

  /**
   * Remove list elements
   * @param key list key
   * @param count
   *   count > 0: remove from head to tail, up to count occurrences
   *   count < 0: remove from tail to head, up to |count| occurrences
   *   count = 0: remove all occurrences
   * @param val value to remove
   */
  async lRemove(key: string, count: number, val: string): Promise<number> {
    if (!key) return 0;
    return await this.client.lrem(key, count, val);
  }

  /**
   * Pop from source list tail and push to destination list, then return element
   * Blocks until an element is available or timeout is reached
   * @param sourceKey source list key
   * @param destinationKey destination list key
   * @param timeout blocking timeout in seconds
   */
  async lPoplPush(sourceKey: string, destinationKey: string, timeout: number): Promise<string> {
    if (!sourceKey || !destinationKey) return null;
    return await this.client.brpoplpush(sourceKey, destinationKey, timeout);
  }

  /**
   * Delete all cached keys
   * @returns number of deleted keys
   */
  async reset() {
    const keys = await this.client.keys('*');
    return this.client.del(keys);
  }
}
