# API layer

GraphQL over **`@tanstack/react-query` + `graphql-request`**. This is the same
stack as `surd.frontend-main/admin`, minus the parts specific to that backend.

```
api/
  graphql-client.ts   the fetcher: endpoint, bearer token, error shaping
  session-token.ts    where the bearer token lives
  factory.ts          createQuery / createMutation
  query-keys.ts       cache scopes
  index.ts            re-exports
  <domain>/
    document.ts       the GraphQL strings
    <domain>.ts       the hooks
```

Set the endpoint first:

```bash
cp .env.example .env.local   # NEXT_PUBLIC_GRAPHQL_ENDPOINT=https://…/graphql
```

## Writing an endpoint

Each operation selects **one root field**. The hook returns that field's
value, so `data` is the thing you asked for, not `{ me: … }`.

```ts
// api/account/document.ts
export const ME_QUERY = `
query Me {
  me { id name email }
}
`;

export const UPDATE_PROFILE_MUTATION = `
mutation UpdateProfile($input: UpdateProfileInput!) {
  updateProfile(input: $input) { id name }
}
`;
```

```ts
// api/account/account.ts
"use client";

import { createMutation, createQuery } from "@/api/factory";
import { ME_QUERY, UPDATE_PROFILE_MUTATION } from "@/api/account/document";

export const useMe = createQuery<Account>({
  resolver: "me",
  document: ME_QUERY,
  scope: "account",
});

export const useUpdateProfile = createMutation<Account, { input: UpdateProfileInput }>({
  resolver: "updateProfile",
  document: UPDATE_PROFILE_MUTATION,
  invalidates: ["account"],
});
```

Then add `"account"` to `SCOPES` in `query-keys.ts` and re-export the module
from `index.ts`.

## What the layer guarantees

- **A failure is never data.** GraphQL errors, HTTP errors and network
  failures all throw `APIError`, so a hook's `data` is always a success.
- **Errors carry nothing sensitive.** Only the server's message, code and
  status are kept, never the document or the variables.
- **Mutations never retry.**
- **Client side only.** The hooks and the token are browser state. Do not
  import this folder into a server component: module state on the server is
  shared between users.

## Not decided yet

- **Auth.** `session-token.ts` keeps the token in memory. Decide persistence
  and expiry once the auth flow is known.
- **Types.** Types are written by hand for now. Once the schema URL is known,
  GraphQL Codegen can generate them (`@graphql-codegen/cli` +
  `client-preset`).
- **Error unions.** If the API returns failures as a 200 with an `Error`
  payload (as the SURD graph does), check `__typename` in `resolve()` in
  `factory.ts` so those still throw.
