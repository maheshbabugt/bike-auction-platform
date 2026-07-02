import { apiClient } from "./axios";
import type { ApiResponse, Pagination } from "../types/api.types";
import type { Auction, AuctionStatus } from "../types/auction.types";
import type { Bid } from "../types/bid.types";

export type ListAuctionsParams = {
  status?: AuctionStatus;
  search?: string;
  page?: number;
  limit?: number;
};

export const auctionApi = {
  list: (params?: ListAuctionsParams) =>
    apiClient.get<ApiResponse<{ items: Auction[]; pagination: Pagination }>>(
      "/auctions",
      { params },
    ),
  getById: (id: string) =>
    apiClient.get<ApiResponse<{ auction: Auction }>>(`/auctions/${id}`),
  getBids: (id: string) =>
    apiClient.get<ApiResponse<{ bids: Bid[] }>>(`/auctions/${id}/bids`),
  placeBid: (auctionId: string, amount: number) =>
    apiClient.post<ApiResponse<{ bid: Bid }>>(
      `/auctions/${auctionId}/bids`,
      {
        amount,
      },
    ),
  create: (payload: {
    bikeId: string;
    startingPrice: number;
    minimumIncrement: number;
    startTime: string;
    endTime: string;
  }) => apiClient.post<ApiResponse<{ auction: Auction }>>("/admin/auctions", payload),
  start: (id: string) =>
    apiClient.post<ApiResponse<{ auction: Auction }>>(`/admin/auctions/${id}/start`),
  end: (id: string) =>
    apiClient.post<ApiResponse<{ auction: Auction }>>(`/admin/auctions/${id}/end`),
  cancel: (id: string) =>
    apiClient.post<ApiResponse<{ auction: Auction }>>(`/admin/auctions/${id}/cancel`),
};
