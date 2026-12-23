import type { SavedYears } from "../domain/ports";
import { isValidLogin } from "../domain/login";

const STORAGE_KEY = "savedYears";

export const savedLocal: SavedYears = {
  save(login: string): void {
    if (!isValidLogin(login)) {
      return;
    }

    const saved = this.list();

    const exists = saved.some(
      (name) => name.toLowerCase() === login.toLowerCase(),
    );

    if (exists) {
      return;
    }

    const updated = [...saved, login];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  remove(login: string): void {
    const updated = this.list().filter(
      (name) => name.toLowerCase() !== login.toLowerCase(),
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  list(): string[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);

      if (data === null) {
        return [];
      }

      const result: unknown = JSON.parse(data);

      if (
        !Array.isArray(result) ||
        !result.every((item) => typeof item === "string" && isValidLogin(item))
      ) {
        return [];
      }

      return result;
    } catch {
      return [];
    }
  },
};
