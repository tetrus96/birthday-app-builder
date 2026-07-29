import "./lib/error-capture";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type NodeHandler = {
  fetch: (request: Request) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<NodeHandler> | undefined;

async function getServerEntry(): Promise<NodeHandler> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => ((m as { default?: NodeHandler }).default ?? (m as unknown as NodeHandler)),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(): Response {
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request) {
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request);
      return response;
    } catch (error) {
      console.error(error);
      return brandedErrorResponse();
    }
  },
};