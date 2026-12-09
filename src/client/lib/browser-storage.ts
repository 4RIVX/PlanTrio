import { logger } from './logger';

const MAX_STORAGE_CHARS = 2_000_000;

export function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    if (raw.length > MAX_STORAGE_CHARS) {
      logger.warn('saved data is larger than the workspace limit');
      return null;
    }
    return JSON.parse(raw);
  } catch (error) {
    logger.warn('could not read saved data', error);
    return null;
  }
}

export function write(key: string, value: unknown): boolean {
  try {
    const serialized = JSON.stringify(value);
    if (serialized.length > MAX_STORAGE_CHARS) {
      logger.warn('saved data is larger than the workspace limit');
      return false;
    }
    localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    // Private mode or a full disk: the plan still works, it just is not remembered.
    logger.warn('could not save data', error);
    return false;
  }
}
