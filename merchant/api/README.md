# API layer

`graphql-request` + React Query.

```
api/
  graphql-client.ts   fetcher + session token
  <domain>/
    document.ts       the GraphQL strings
    <domain>.ts       the hooks (useQuery / useMutation)
app/api/graphql/route.ts   forwards requests to the API (it blocks other origins)
```

Setup: `cp .env.example .env.local`.

## Adding an endpoint

1. Copy the operation from the handover's `operations/<Name>.graphql` into
   `api/<domain>/document.ts`. Keep only the fields the screen uses.
2. Write the hook in `api/<domain>/<domain>.ts`, like `api/auth/auth.ts`.
3. Put the types in `types/<domain>.ts`.

```ts
export const useCustomerDirectory = (filter: DirectoryFilter) => {
  return useQuery<CustomerPage, APIError>({
    queryKey: ["customers", filter],
    queryFn: async () => {
      const data = await fetcher<{ customerDirectory: CustomerPage }>(CUSTOMER_DIRECTORY_QUERY, { filter });
      return data.customerDirectory;
    },
  });
};
```

Errors throw `APIError`, whose `message` is safe to show the user.
