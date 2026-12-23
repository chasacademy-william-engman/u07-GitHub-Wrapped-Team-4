import type { Writer } from "../domain/ports";

export const writerFake: Writer = {
  async write(): Promise<string> {
    return "Vilket fantastiskt år av kod!";
  },
};
