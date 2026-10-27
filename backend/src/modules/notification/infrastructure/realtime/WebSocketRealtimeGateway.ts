import type { Server } from "node:http";
import { WebSocketServer, type WebSocket } from "ws";
import type { TokenService } from "../../../users/domain/services/TokenService.js";
import type { RealtimeMessage, RealtimeNotifier } from "../../domain/services/RealtimeNotifier.js";

const WEBSOCKET_PATH = "/ws";
const AUTH_TIMEOUT_MS = 10000;
const HEARTBEAT_INTERVAL_MS = 30000;
const CLOSE_UNAUTHORIZED = 4401;

type Connection = WebSocket & { isAlive?: boolean };

export class WebSocketRealtimeGateway implements RealtimeNotifier {
    private readonly connections = new Map<string, Set<Connection>>();
    private server: WebSocketServer | null = null;
    private heartbeat: NodeJS.Timeout | null = null;

    constructor(private readonly tokenService: TokenService) {}

    attach(httpServer: Server): void {
        this.server = new WebSocketServer({ server: httpServer, path: WEBSOCKET_PATH });
        this.server.on("connection", (socket: Connection) => this.handleConnection(socket));

        this.heartbeat = setInterval(() => this.checkHeartbeat(), HEARTBEAT_INTERVAL_MS);
        this.heartbeat.unref();
    }

    close(): void {
        if (this.heartbeat) clearInterval(this.heartbeat);
        this.heartbeat = null;
        this.server?.close();
        this.server = null;
    }

    notifyUser(userId: string, message: RealtimeMessage): void {
        const sockets = this.connections.get(userId);
        if (!sockets) return;

        const payload = JSON.stringify(message);
        for (const socket of sockets) {
            if (socket.readyState === socket.OPEN) socket.send(payload);
        }
    }

    private handleConnection(socket: Connection): void {
        let userId: string | null = null;
        socket.isAlive = true;

        const authTimeout = setTimeout(() => {
            if (!userId) socket.close(CLOSE_UNAUTHORIZED, "Autenticação não recebida");
        }, AUTH_TIMEOUT_MS);

        socket.on("pong", () => {
            socket.isAlive = true;
        });

        socket.on("message", (data) => {
            if (userId) return;

            try {
                const message = JSON.parse(data.toString());
                if (message?.type !== "auth" || typeof message.token !== "string") {
                    throw new Error("Mensagem de autenticação inválida");
                }

                const payload = this.tokenService.verify<{ userId: string }>(message.token);
                userId = payload.userId;
                clearTimeout(authTimeout);
                this.register(userId, socket);
                socket.send(JSON.stringify({ event: "ready" }));
            } catch {
                socket.close(CLOSE_UNAUTHORIZED, "Token inválido ou expirado");
            }
        });

        socket.on("close", () => {
            clearTimeout(authTimeout);
            if (userId) this.unregister(userId, socket);
        });

        socket.on("error", () => socket.terminate());
    }

    private register(userId: string, socket: Connection): void {
        const sockets = this.connections.get(userId) ?? new Set<Connection>();
        sockets.add(socket);
        this.connections.set(userId, sockets);
    }

    private unregister(userId: string, socket: Connection): void {
        const sockets = this.connections.get(userId);
        if (!sockets) return;

        sockets.delete(socket);
        if (sockets.size === 0) this.connections.delete(userId);
    }

    private checkHeartbeat(): void {
        for (const sockets of this.connections.values()) {
            for (const socket of sockets) {
                if (!socket.isAlive) {
                    socket.terminate();
                    continue;
                }
                socket.isAlive = false;
                socket.ping();
            }
        }
    }
}
