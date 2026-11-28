const ENTRY_FIELDS = `
  id
  kind
  visibility
  body
  authorRole
  authorName
  createdAt
  attachments {
    id
    name
    mime
    size
    status
    downloadPath
  }
`;

const CHAT_FIELDS = `
  id
  transactionKey
  status
  isDisputed
  version
  updatedAt
  unreadCount
  lastEntry {${ENTRY_FIELDS}}
`;

export const SUPPORT_CHATS_QUERY = `
query SupportChats($first: Int) {
  supportChats(first: $first) {
    nodes {${CHAT_FIELDS}}
  }
}
`;

export const OPEN_SUPPORT_CHAT_MUTATION = `
mutation OpenSupportChat($transactionKey: String!) {
  openSupportChat(transactionKey: $transactionKey) {${CHAT_FIELDS}}
}
`;

export const CHAT_MESSAGES_QUERY = `
query ChatMessages($chatId: ID!, $first: Int, $newest: Boolean) {
  chatMessages(chatId: $chatId, first: $first, newest: $newest) {
    nodes {${ENTRY_FIELDS}}
  }
}
`;

export const SEND_CHAT_MESSAGE_MUTATION = `
mutation SendChatMessage($input: ChatMessageInput!) {
  sendChatMessage(input: $input) {
    entry {
      id
    }
  }
}
`;

export const PREPARE_CHAT_ATTACHMENT_MUTATION = `
mutation PrepareChatAttachment($input: ChatAttachmentInput!) {
  prepareChatAttachment(input: $input) {
    id
    uploadPath
  }
}
`;

export const MARK_CHAT_READ_MUTATION = `
mutation MarkChatRead($chatId: ID!, $throughEntryId: ID!) {
  markChatRead(chatId: $chatId, throughEntryId: $throughEntryId) {
    id
    unreadCount
  }
}
`;
