import type { Bike } from "./bike.types";
import type { Bid } from "./bid.types";
import type { AuctionWinner } from "./user.types";

export type AuctionStatus = "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";

export type Auction = {
  id: string;
  bikeId: string;
  startingPrice: string | number;
  currentHighestBid: string | number;
  minimumIncrement: string | number;
  startTime: string;
  endTime: string;
  status: AuctionStatus;
  winnerUserId?: string | null;
  createdById: string;
  bike?: Bike;
  winner?: AuctionWinner | null;
  bids?: Bid[];
  _count?: {
    bids: number;
  };
  createdAt: string;
  updatedAt: string;
};
