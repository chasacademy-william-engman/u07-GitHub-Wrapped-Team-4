// Domänen: vad ett år i kod är, med appens egna ord.
// Ingen fetch, ingen document, inga importer från data/ eller ui/.

export type Day = {
  date: string; // till exempel "2026-03-12"
  count: number; // antal bidrag den dagen
};

export type Repo = {
  name: string;
  language: string | null; // null om GitHub inte vet vilket språk det är
  commits: number;
};

export type Year = {
  login: string;
  days: Day[]; // varje dag, i ordning
  repos: Repo[];
};
