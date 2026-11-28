export type ChatFile = {
  name: string;
  bytes: number;
  state: "uploading" | "sent" | "error";
  progress?: number;
  path?: string;
  error?: string;
};

export type ChatMessage = {
  id: string;
  from: "me" | "merchant" | "system";
  date: string;
  time: string;
  read?: boolean;
  text?: string;
  file?: ChatFile;
  failed?: string;
};

export type ChatStatus = "Open" | "Resolved";

export type Chat = {
  id: string;
  chatId: string;
  lastEntryId?: string;
  status: ChatStatus;
  unread: number;
  messages: readonly ChatMessage[];
};

export const CHAT_STATUS_TONES = { Open: "primary", Resolved: "success" } as const;

export const MAX_FILE_BYTES = 25 * 1024 * 1024;

export { formatBytes } from "@/lib/bytes";

export const ATTACH_SOURCES = {
  camera: { title: "Camera", description: "Take a photo or video", accept: "image/*,video/*", capture: true },
  library: { title: "Photo or video", description: "From your library", accept: "image/*,video/*", capture: false },
  file: {
    title: "File",
    description: "PDF, JPG, PNG, HEIC, MP4 or MOV",
    accept: ".pdf,.jpg,.jpeg,.png,.heic,.mp4,.mov,application/pdf,image/jpeg,image/png,image/heic,video/mp4,video/quicktime",
    capture: false,
  },
} as const;
export type AttachSource = keyof typeof ATTACH_SOURCES;
