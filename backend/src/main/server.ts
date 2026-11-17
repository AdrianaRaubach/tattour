import "dotenv/config";
import { createServer } from "node:http";
import { createApp } from "./app.js";
import { makeDependencies } from "./container.js";

const dependencies = makeDependencies();
const app = createApp(dependencies);
const server = createServer(app);
const port = Number(process.env.PORT ?? 3000);

dependencies.realtimeGateway.attach(server);
dependencies.reviewRequestScheduler.start();
dependencies.faceAnalyzer.warmUp().catch((error) => console.error(error));

server.listen(port, () => {
  console.log(`HTTP server running on port ${port}`);
});

const shutdown = () => {
  dependencies.reviewRequestScheduler.stop();
  dependencies.realtimeGateway.close();
  server.close(() => process.exit(0));
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
