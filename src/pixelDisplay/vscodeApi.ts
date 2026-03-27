import { isBrowserRuntime } from './runtime';

declare function acquireVsCodeApi(): { postMessage(msg: unknown): void };

type BrowserWindow = Window & {
  __PIXEL_BROWSER_HOST__?: { handleMessage: (msg: unknown) => void };
};

export const vscode: { postMessage(msg: unknown): void } = isBrowserRuntime
  ? {
      postMessage: (msg: unknown) => {
        const host = (window as BrowserWindow).__PIXEL_BROWSER_HOST__;
        if (host) {
          host.handleMessage(msg);
          return;
        }
        console.log('[vscode.postMessage]', msg);
      },
    }
  : (acquireVsCodeApi() as { postMessage(msg: unknown): void });
