export interface ApiChatAttachment {
  id: string;
  name: string;
  mime: string;
  size: number;
  status: string;
  downloadPath: string | null;
}

export interface ApiChatEntry {
  id: string;
  kind: string;
  visibility: string;
  body: string;
  authorRole: string;
  authorName: string;
  createdAt: string;
  attachments: ApiChatAttachment[];
}

export interface ApiSupportChat {
  id: string;
  transactionKey: string;
  customerId: string;
  customerName: string | null;
  customerEmail: string | null;
  status: string;
  isDisputed: boolean;
  version: number;
  updatedAt: string;
  unreadCount: string;
  lastEntry: ApiChatEntry | null;
}
