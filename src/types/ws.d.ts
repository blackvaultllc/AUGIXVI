/**
 * Minimal typings for the `ws` WebSocket client — only the
 * slice edgeTts.server.ts's Node transport uses. The package
 * ships no types of its own in this tree; the full @types/ws
 * surface is far larger than the road needs.
 */
declare module "ws" {
  export class WebSocket {
    constructor(url: string, options?: { headers?: Record<string, string> });
    send(data: string): void;
    close(): void;
    terminate(): void;
    on(event: "open", listener: () => void): this;
    on(event: "message", listener: (data: unknown, isBinary: boolean) => void): this;
    on(event: "close", listener: () => void): this;
    on(event: "error", listener: (err: Error) => void): this;
  }
  export default WebSocket;
}
