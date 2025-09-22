import http from "http";
import { createApp } from "./app";
import { env } from "./config/env";

let server: http.Server;

async function start() {
  try {
    const app = await createApp();
    server = http.createServer(app);

    server.listen(env.PORT, () => {
      console.log(`Voucher service listening on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();
function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down...`);
  server.close(() => {
    console.log("HTTP server closed");
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

["SIGINT", "SIGTERM"].forEach((sig) =>
  process.on(sig as NodeJS.Signals, () => shutdown(sig)),
);
