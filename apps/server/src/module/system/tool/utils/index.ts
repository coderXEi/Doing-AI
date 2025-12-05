/**
 * Check if array contains specified value
 *
 * @param arr Array
 * @param targetValue Value
 * @return Whether it contains
 */

export function arraysContains(array: string[], value: string): boolean {
  return array.includes(value);
}

/**
 * Get column length
 *
 * @param columnType Column type
 * @return Truncated column type
 */

export function getColumnLength(columnType: string): number {
  const match = columnType.match(/\((\d+)\)/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

export class StringUtils {
  /**
   * Convert string to camelCase
   * @param {string} str - Input string, separated by underscores
   * @returns {string} - Converted camelCase string
   */
  static toCamelCase(str: string): string {
    return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
  }

  /**
   * Convert string to PascalCase
   * @param {string} str - Input string, separated by underscores
   * @returns {string} - Converted PascalCase string
   */
  static toPascalCase(str: string) {
    return str[0].toUpperCase() + this.toCamelCase(str).slice(1);
  }
}
/**
 * Convert string to camelCase
 * @param {string} str - Input string, separated by underscores
 * @returns {string} - Converted camelCase string
 */
export function convertToCamelCase(str) {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}
/**
 * Capitalize the first letter of a string
 * @param {string} str - Input string
 * @returns {string} - String with first letter capitalized
 */
export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
