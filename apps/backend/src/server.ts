import http from "http";
import { createApp } from "./app";
import { env } from "./config/env";

const app = createApp();
const server = http.createServer(app);

server.listen(env.PORT, () => {
	console.log(`Voucher service listening on http://localhost:${env.PORT}`);
});

function shutdown(signal: string) {
	console.log(`Received ${signal}, shutting down...`);
	server.close(() => {
		console.log("HTTP server closed");
		process.exit(0);
	});
	setTimeout(() => process.exit(1), 5000).unref();
}

["SIGINT", "SIGTERM"].forEach((sig) =>
	process.on(sig as NodeJS.Signals, () => shutdown(sig))
);
