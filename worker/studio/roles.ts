// Who can do what in the studio. Kept apart from the store so the API, the MCP server and the tests can use it
// without the Durable Object runtime.
export type Role = "owner" | "editor" | "writer";
export const ROLES: Role[] = ["owner", "editor", "writer"];
export const RANK: Record<Role, number> = { writer: 1, editor: 2, owner: 3 };
export type User = { id: string; email: string; name: string; role: Role; totp: boolean; created: number };
