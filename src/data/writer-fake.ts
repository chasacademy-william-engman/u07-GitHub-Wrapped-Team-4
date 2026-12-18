import type { Writer } from "../domain/ports";

export const writerFake: Writer = {
  async write(_facts: string[]): Promise<string> {
    return "What a fantastic year of code!";
  },
};
