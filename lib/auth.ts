import "server-only";

/** If APP_PASSCODE is set, writes need the matching x-passcode header. */
export function authorized(req: Request): boolean {
  const code = process.env.APP_PASSCODE;
  if (!code) return true;
  return req.headers.get("x-passcode") === code;
}
