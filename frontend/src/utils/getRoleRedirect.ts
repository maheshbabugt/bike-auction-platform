import type { Role } from "../types/user.types";

export const getRoleRedirect = (role: Role) =>
  role === "ADMIN" ? "/admin" : "/auctions";
