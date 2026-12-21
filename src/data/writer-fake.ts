import type { Writer } from "../domain/ports";

export const writerFake: Writer = {
  async write(): Promise<string> {
    return "What a fantastic year of code!";
  },
};
