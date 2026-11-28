"use client";

let token: string | null = null;

export function getToken(): string | null {
  return token;
}

export function setToken(next: string) {
  token = next;
}

export function clearToken() {
  token = null;
}
