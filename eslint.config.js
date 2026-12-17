import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  ...tseslint.configs.recommended,

  // Beroenderegeln: domänen känner inte till data/ eller ui/.
  {
    files: ["src/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["**/data/**", "**/ui/**"], message: "domain/ får inte importera från data/ eller ui/." },
          ],
        },
      ],
    },
  },

  // UI:t visar data men vet inte varifrån den kommer.
  {
    files: ["src/ui/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["**/data/**"], message: "ui/ får inte importera från data/. Koppla ihop dem i main.ts." }] },
      ],
    },
  },
);
