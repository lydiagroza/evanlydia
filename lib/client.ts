"use client";

/** Today's date in the viewer's own time zone, YYYY-MM-DD. */
export function localToday(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** fetch() that adds the saved passcode and asks for one on a 401. */
export async function authedFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const send = () =>
    fetch(url, {
      ...init,
      headers: { "content-type": "application/json", "x-passcode": localStorage.getItem("passcode") ?? "", ...init.headers },
    });
  let res = await send();
  if (res.status === 401) {
    const code = window.prompt("Passcode?");
    if (code == null) return res;
    localStorage.setItem("passcode", code);
    res = await send();
  }
  return res;
}
