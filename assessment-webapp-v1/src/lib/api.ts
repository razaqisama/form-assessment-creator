"use server";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${process.env.API_URL ?? 'http://localhost:4000'}${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}
