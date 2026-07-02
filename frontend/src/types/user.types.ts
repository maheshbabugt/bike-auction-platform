export type Role = "BUYER" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
};

export type PublicUser = Pick<User, "id" | "name">;

export type AuctionWinner = Pick<User, "id" | "name" | "email">;

export type AuthPayload = {
  user: User;
  token: string;
};
