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
  customerId
  customerName
  customerEmail
  status
  isDisputed
  version
  updatedAt
  unreadCount
  lastEntry {${ENTRY_FIELDS}}
`;

export const SUPPORT_CHATS_QUERY = `
query SupportChats($customerId: ID, $first: Int) {
  supportChats(customerId: $customerId, first: $first) {
    nodes {${CHAT_FIELDS}}
    totalCount
  }
}
`;

export const CHAT_MESSAGES_QUERY = `
query ChatMessages($chatId: ID!, $first: Int, $newest: Boolean) {
  chatMessages(chatId: $chatId, first: $first, newest: $newest) {
    nodes {${ENTRY_FIELDS}}
    hasMore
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

export const CHANGE_CHAT_STATUS_MUTATION = `
mutation ChangeChatStatus($input: ChatStatusInput!) {
  changeChatStatus(input: $input) {
    id
    status
    version
  }
}
`;
