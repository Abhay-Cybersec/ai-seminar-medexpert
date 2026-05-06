const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const preferredPort = Number(process.env.PORT || 8010);

function contentType(filePath) {
    if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
    if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
    if (filePath.endsWith(".js")) return "application/javascript; charset=utf-8";
    return "application/octet-stream";
}

function createServer(port) {
    const server = http.createServer((request, response) => {
        const requestUrl = decodeURIComponent(request.url.split("?")[0]);
        const route = requestUrl === "/" ? "/medexpert.html" : requestUrl;
        const filePath = path.normalize(path.join(root, route));

        if (!filePath.startsWith(root)) {
            response.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
            response.end("Forbidden");
            return;
        }

        fs.readFile(filePath, (error, data) => {
            if (error) {
                response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
                response.end("Not found");
                return;
            }

            response.writeHead(200, { "content-type": contentType(filePath) });
            response.end(data);
        });
    });

    server.on("error", (error) => {
        if (error.code === "EADDRINUSE") {
            createServer(port + 1);
            return;
        }

        console.error(error.message);
        process.exit(1);
    });

    server.listen(port, "127.0.0.1", () => {
        console.log(`MedExpert is running at http://127.0.0.1:${port}/medexpert.html`);
    });
}

createServer(preferredPort);
