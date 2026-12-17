import { defineConfig, loadEnv, type Plugin } from "vite";
import github from "./netlify/functions/github";
import summary from "./netlify/functions/summary";

// Lokalt kör Vite samma funktioner som Netlify kör i molnet.
// Pluginet tar emot anrop till /api/... och skickar dem till rätt funktion.

const functions: Record<string, (request: Request) => Promise<Response>> = { github, summary };

function localFunctions(): Plugin {
  return {
    name: "local-functions",
    configureServer(server) {
      server.middlewares.use("/api", async (req, res) => {
        const url = new URL(req.originalUrl ?? "/", "http://localhost");
        const handler = functions[url.pathname.replace("/api/", "")];
        if (!handler) {
          res.statusCode = 404;
          res.end(JSON.stringify({ error: "Funktionen finns inte." }));
          return;
        }

        let body = "";
        for await (const chunk of req) body += chunk;

        const request = new Request(url, {
          method: req.method,
          headers: { "Content-Type": req.headers["content-type"] ?? "application/json" },
          body: req.method === "POST" ? body : undefined,
        });
        const response = await handler(request);

        res.statusCode = response.status;
        res.setHeader("Content-Type", response.headers.get("Content-Type") ?? "application/json");
        res.end(await response.text());
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Läser .env till process.env, utan VITE_-prefix. Värdena når bara servern, aldrig bundlen.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return { plugins: [localFunctions()] };
});
