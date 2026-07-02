import type { Auction } from "./auction.types";
import type { PublicUser } from "./user.types";

export type Bid = {
  id: string;
  auctionId: string;
  userId: string;
  amount: string | number;
  user?: PublicUser;
  auction?: Auction;
  createdAt: string;
};

export type BidPlacedPayload = {
  auctionId: string;
  amount: number;
  bidderName: string;
  userId: string;
  createdAt: string;
};
