"use client";

import { useEffect, useState } from "react";
import { getToken } from "@/api/graphql-client";
import { APIError } from "@/types/api";

const OFFLINE = "We couldn't reach the server. Check your connection and try again.";

const local = (path: string) => {
  if (!path.startsWith("/private/")) throw new APIError("Unexpected file location.");
  return `/api${path}`;
};

const auth = (): Record<string, string> => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export async function uploadPrivate<T = unknown>(path: string, body: Blob | ArrayBuffer, mime: string): Promise<T> {
  const response = await fetch(local(path), { method: "PUT", headers: { "Content-Type": mime, ...auth() }, body }).catch(() => {
    throw new APIError(OFFLINE);
  });
  const result = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new APIError(result.error || "Upload failed. Try again.", undefined, response.status);
  return result;
}

export async function openPrivateFile(path: string) {
  const response = await fetch(local(path), { headers: auth() }).catch(() => {
    throw new APIError(OFFLINE);
  });
  if (!response.ok) throw new APIError("That file isn’t available.", undefined, response.status);
  const url = URL.createObjectURL(await response.blob());
  window.open(url, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function downloadPrivateFile(path: string, name: string) {
  const response = await fetch(local(path), { headers: auth() }).catch(() => {
    throw new APIError(OFFLINE);
  });
  if (!response.ok) throw new APIError("That file isn’t available.", undefined, response.status);
  const url = URL.createObjectURL(await response.blob());
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function sha256(bytes: ArrayBuffer) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function usePrivateFileUrl(path: string | undefined) {
  const [state, setState] = useState<{ path?: string; url: string | null; failed: boolean }>({ url: null, failed: false });
  useEffect(() => {
    if (!path) return;
    let url: string | null = null;
    let live = true;
    fetch(local(path), { headers: auth() })
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
      .then((blob) => {
        url = URL.createObjectURL(blob);
        if (live) setState({ path, url, failed: false });
      })
      .catch(() => live && setState({ path, url: null, failed: true }));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [path]);
  return state.path === path ? { url: state.url, failed: state.failed } : { url: null, failed: false };
}
