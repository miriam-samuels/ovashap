export const MY_NOTIFICATIONS_QUERY = `
query MyNotifications($first: Int) {
  myNotifications(first: $first) {
    nodes {
      id
      kind
      title
      body
      readAt
      createdAt
    }
    unreadCount
  }
}
`;

export const MARK_NOTIFICATION_READ_MUTATION = `
mutation MarkNotificationRead($id: ID!) {
  markNotificationRead(id: $id)
}
`;

export const MARK_ALL_NOTIFICATIONS_READ_MUTATION = `
mutation MarkAllNotificationsRead {
  markAllNotificationsRead
}
`;

export const MY_NOTIFICATION_PREFERENCES_QUERY = `
query MyNotificationPreferences {
  myNotificationPreferences {
    kind
    emailEnabled
    locked
  }
}
`;

export const UPDATE_NOTIFICATION_PREFERENCES_MUTATION = `
mutation UpdateNotificationPreferences($input: [NotificationPreferenceUpdate!]!) {
  updateNotificationPreferences(input: $input) {
    kind
    emailEnabled
    locked
  }
}
`;
