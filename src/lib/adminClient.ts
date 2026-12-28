import type {
  Announcement,
  AnnouncementInput,
  Attachment,
  AttachmentKind,
} from "@/lib/announcements"

// ponytail: in-memory idle timer, one admin. Fine for single-tab use.
let idleTimer: ReturnType<typeof setInterval> | null = null

export function stopIdleWatcher(): void {
  if (idleTimer) {
    clearInterval(idleTimer)
    idleTimer = null
  }
}

export function startIdleWatcher(
  onTimeout: () => void,
  timeoutMs = 15 * 60 * 1000,
): () => void {
  let lastActivity = Date.now()

  const updateActivity = () => {
    lastActivity = Date.now()
  }

  document.addEventListener("mousedown", updateActivity)
  document.addEventListener("keydown", updateActivity)

  stopIdleWatcher()
  idleTimer = setInterval(() => {
    if (Date.now() - lastActivity > timeoutMs) {
      stopIdleWatcher()
      onTimeout()
    }
  }, 30 * 1000)

  return () => {
    document.removeEventListener("mousedown", updateActivity)
    document.removeEventListener("keydown", updateActivity)
    stopIdleWatcher()
  }
}

async function readErrorMessage(res: Response): Promise<string> {
  const text = await res.text()
  if (!text) return `Request failed: ${res.status}`
  try {
    const parsed = JSON.parse(text) as { error?: unknown }
    if (typeof parsed.error === "string") return parsed.error
    if (parsed.error) return JSON.stringify(parsed.error)
  } catch {
    // Plain-text response; fall back to the raw body below.
  }
  return text
}

async function adminFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      "X-Moss-Admin": "1",
      ...options.headers,
    },
  })

  if (res.status === 401) {
    throw new Error("Authentication failed")
  }
  if (res.status === 429) {
    const retryAfter = res.headers.get("Retry-After")
    throw new Error(`Rate limited. Retry after ${retryAfter ?? 60} seconds.`)
  }
  if (!res.ok) {
    throw new Error(await readErrorMessage(res))
  }

  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export const adminApi = {
  async session(): Promise<boolean> {
    const res = await fetch("/api/admin/auth", {
      credentials: "same-origin",
      headers: { "X-Moss-Admin": "1" },
    })
    if (res.status === 401) return false
    if (!res.ok) throw new Error(await readErrorMessage(res))
    return true
  },

  async auth(password: string): Promise<boolean> {
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      credentials: "same-origin",
      headers: { Authorization: password, "Content-Type": "application/json" },
    })
    if (res.ok) return true
    if (res.status === 401) return false
    if (res.status === 429) {
      const retryAfter = res.headers.get("Retry-After")
      throw new Error(`Rate limited. Retry after ${retryAfter ?? 60}s.`)
    }
    throw new Error(await readErrorMessage(res))
  },

  async logout(): Promise<void> {
    try {
      await fetch("/api/admin/auth", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "X-Moss-Admin": "1" },
      })
    } catch {
      // The server-side session expires on its own if this request fails.
    }
  },

  list: (): Promise<Announcement[]> =>
    adminFetch<Announcement[]>("/api/admin/announcements"),

  create: (data: AnnouncementInput): Promise<Announcement> =>
    adminFetch<Announcement>("/api/admin/announcements", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (
    id: string,
    data: Partial<Omit<AnnouncementInput, "id">>,
    expectedUpdatedAt: string,
  ): Promise<Announcement> =>
    adminFetch<Announcement>(
      `/api/admin/announcements?id=${encodeURIComponent(id)}&expectedUpdatedAt=${encodeURIComponent(expectedUpdatedAt)}`,
      { method: "PATCH", body: JSON.stringify(data) },
    ),

  remove: (id: string): Promise<void> =>
    adminFetch<void>(
      `/api/admin/announcements?id=${encodeURIComponent(id)}`,
      { method: "DELETE" },
    ),

  // ponytail: bytes go browser→storage directly via signed URL (no function body cap).
  // XHR only for upload progress; everything else uses fetch.
  async uploadAttachment(
    announcementId: string,
    file: File,
    onProgress?: (loaded: number, total: number) => void,
  ): Promise<Attachment> {
    const meta = await adminFetch<{
      path: string
      signedUrl: string
      publicUrl: string
      kind: AttachmentKind
      name: string
      type: string
      size: number
    }>("/api/admin/announcements/upload-url", {
      method: "POST",
      body: JSON.stringify({
        id: announcementId,
        name: file.name,
        type: file.type,
        size: file.size,
      }),
    })

    await putSigned(meta.signedUrl, file, onProgress)

    return {
      path: meta.path,
      url: meta.publicUrl,
      name: meta.name,
      type: meta.type,
      size: meta.size,
      kind: meta.kind,
    }
  },
}

function putSigned(
  url: string,
  file: File,
  onProgress?: (loaded: number, total: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", url, true)
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream")
    if (onProgress) {
      xhr.upload.onprogress = (e) => onProgress(e.loaded, e.total)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(`Upload failed: ${xhr.status}`))
    }
    xhr.onerror = () => reject(new Error("Upload network error"))
    xhr.send(file)
  })
}
