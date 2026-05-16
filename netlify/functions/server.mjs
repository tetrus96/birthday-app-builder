import server from "../../dist/server/server.js";

export default async (request) => {
    const url = new URL(request.url);

    // Deixa a Netlify servir assets estáticos diretamente
    if (url.pathname.startsWith("/assets/") ||
        url.pathname.startsWith("/_build/") ||
        url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf)$/)) {
        return new Response("Not found", { status: 404 });
    }

    return server.fetch(request, {}, {});
};

export const config = {
    path: "/*",
};