// Ett användarnamn på GitHub: bokstäver, siffror och bindestreck, högst 39 tecken.
// Används både i webbläsaren och i serverless-funktionen.

export function isValidLogin(value: string): boolean {
  return /^[a-z\d][a-z\d-]{0,38}$/i.test(value);
}
