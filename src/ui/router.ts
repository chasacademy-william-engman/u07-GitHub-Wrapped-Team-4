// En liten router. Den översätter adressen till en vy.
//
// Routern använder hash: adresserna ser ut som /#/u/anna.
// Allt efter # stannar i webbläsaren. Därför behöver servern inga särskilda regler,
// en vanlig länk som <a href="#/u/anna"> byter vy utan att sidan laddas om,
// och bakåt och framåt fungerar av sig själva.
//
// Parametrar i adressen är data utifrån. Användaren kan skriva vad som helst där,
// så den som tar emot dem kontrollerar dem.

export type Params = Record<string, string>;

export type Route = {
  path: string; // till exempel "/u/:login"
  view: (params: Params) => void;
};

// Vägen "/u/:login" och adressen "/u/anna" ger { login: "anna" }.
// Matchar de inte blir svaret undefined.
function match(path: string, address: string): Params | undefined {
  const pathParts = path.split("/");
  const addressParts = address.split("/");
  if (pathParts.length !== addressParts.length) return undefined;

  const params: Params = {};
  for (let i = 0; i < pathParts.length; i++) {
    if (pathParts[i].startsWith(":")) {
      params[pathParts[i].slice(1)] = decodeURIComponent(addressParts[i]);
    } else if (pathParts[i] !== addressParts[i]) {
      return undefined;
    }
  }
  return params;
}

export function startRouter(routes: Route[], notFound: () => void): void {
  function show(): void {
    const address = location.hash.slice(1) || "/"; // "#/u/anna" blir "/u/anna"
    for (const route of routes) {
      const params = match(route.path, address);
      if (params) return route.view(params);
    }
    notFound();
  }

  // hashchange körs när adressen efter # ändras: en länk, bakåt, framåt eller navigate.
  window.addEventListener("hashchange", show);
  show();
}

export function navigate(address: string): void {
  location.hash = address;
}
