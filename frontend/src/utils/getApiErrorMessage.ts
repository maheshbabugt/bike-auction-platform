import axios from "axios";

type ErrorResponse = {
  message?: string;
};

export const getApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
) => {
  if (!axios.isAxiosError<ErrorResponse>(error)) {
    return fallback;
  }

  const message = error.response?.data?.message;

  if (!message) {
    return fallback;
  }

  return message;
};
