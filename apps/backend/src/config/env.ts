export const env = {
  PORT: Number(process.env.PORT || 3000),
  BODY_LIMIT: process.env.BODY_LIMIT || "2mb",
  LOG_FORMAT: process.env.LOG_FORMAT || "dev",
} as const;
