import * as Lodash from 'lodash';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import isLeapYear from 'dayjs/plugin/isLeapYear'; // Import plugin
import timezone from 'dayjs/plugin/timezone'; // Import plugin
import utc from 'dayjs/plugin/utc'; // Import plugin
import 'dayjs/locale/zh-cn';

import { DataScopeEnum } from '../enum/index'; // Import locale
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isLeapYear); // Use plugin
dayjs.locale('zh-cn'); // Use locale
dayjs.tz.setDefault('Asia/Beijing');

/**
 * Convert a flat array to tree structure
 * @param arr source array
 * @param getId function to extract id
 * @param getLabel function to extract label
 * @returns tree-structured array
 */
export function ListToTree(arr, getId, getLabel) {
  const kData = {}; // Object using id as key for temporary data storage
  const lData = []; // Final data array

  // First pass: build kData
  arr.forEach((m) => {
    const id = getId(m);
    const label = getLabel(m);
    const parentId = +m.parentId;

    kData[id] = {
      id,
      label,
      parentId,
      children: [], // Initialize children array
    };

    // If it's a root node, push directly to lData
    if (parentId === 0) {
      lData.push(kData[id]);
    }
  });
  // Second pass: process child nodes
  arr.forEach((m) => {
    const id = getId(m);
    const parentId = +m.parentId;

    if (parentId !== 0) {
      // Only add child node after confirming parent exists
      if (kData[parentId]) {
        kData[parentId].children.push(kData[id]);
      } else {
        console.warn(`Parent menuId: ${parentId} not found for child menuId: ${id}`);
      }
    }
  });
  return lData;
}

/**
 * Get the current date/time formatted as YYYY-MM-DD HH:mm:ss
 * @returns formatted date string
 */
export function GetNowDate() {
  return dayjs().format('YYYY-MM-DD HH:mm:ss');
}

/**
 * Format a date to a given pattern
 * @param date date object to format
 * @param format output format string
 * @returns formatted date string
 */
export function FormatDate(date: Date, format = 'YYYY-MM-DD HH:mm:ss') {
  return date && dayjs(date).format(format);
}

/**
 * Perform a deep clone of an object
 * @param obj object to clone
 * @returns deep-cloned copy
 */
export function DeepClone<T>(obj: T) {
  return Lodash.cloneDeep(obj);
}

/**
 * Generate a unique identifier (UUID without dashes)
 * @returns UUID string
 */
export function GenerateUUID(): string {
  const uuid = uuidv4();
  return uuid.replaceAll('-', '');
}

/**
 * Remove duplicates from an array
 * @param list array of items
 * @returns deduplicated array
 */
export function Uniq<T extends number | string>(list: Array<T>): Array<T> {
  return Lodash.uniq(list);
}

/**
 * Paginate a list with optional filtering
 * @param data object containing list, pageSize, and pageNum
 * @param filterParam optional filter parameters
 * @returns sliced page of data
 */
export function Paginate(
  data: { list: Array<any>; pageSize: number; pageNum: number },
  filterParam: any,
) {
  // Check validity of pageSize and pageNumber
  if (data.pageSize <= 0 || data.pageNum < 0) {
    return [];
  }

  // Convert data to array
  let arrayData = Lodash.toArray(data.list);

  if (Object.keys(filterParam).length > 0) {
    arrayData = Lodash.filter(arrayData, (item) => {
      const arr = [];
      if (filterParam.ipaddr) {
        arr.push(Boolean(item.ipaddr.includes(filterParam.ipaddr)));
      }

      if (filterParam.userName && item.userName) {
        arr.push(Boolean(item.userName.includes(filterParam.userName)));
      }
      return !arr.includes(false);
    });
  }

  // Get data for the specified page
  const pageData = arrayData.slice(
    (data.pageNum - 1) * data.pageSize,
    data.pageNum * data.pageSize,
  );

  return pageData;
}

/**
 * Filter data scope based on user permissions
 *
 * @param entity query builder entity
 * @param dataScope data scope enum value
 * @returns filtered entity
 */
export async function DataScopeFilter<T>(entity: any, dataScope: DataScopeEnum): Promise<T> {
  switch (dataScope) {
    case DataScopeEnum.DATA_SCOPE_CUSTOM:
      // entity.andWhere((qb) => {
      //   const subQuery = qb.subQuery().select('user.deptId').from(User, 'user').where('user.userId = :userId').getQuery();
      //   return 'post.title IN ' + subQuery;
      // });
      break;
    default:
      break;
  }
  return entity;
}

/**
 * Simple object check.
 * @param item
 * @returns {boolean}
 */
export function isObject(item) {
  return item && typeof item === 'object' && !Array.isArray(item);
}

/**
 * Deep merge two objects.
 * @param target
 * @param ...sources
 */
export function mergeDeep(target, ...sources) {
  if (!sources.length) return target;
  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (isObject(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} });
        mergeDeep(target[key], source[key]);
      } else {
        Object.assign(target, { [key]: source[key] });
      }
    }
  }

  return mergeDeep(target, ...sources);
}
