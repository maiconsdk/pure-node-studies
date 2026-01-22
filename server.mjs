import { createServer } from "node:http";

const app = createServer((req, res) => {
  console.log(req.method, req.url);

  const url = new URL(req.url || "/", process.env.API_BASE_HOST);

  if (url.pathname.includes("/users")) {
    res.statusCode = 200;
    res.end("users");
    return;
  }

  if (url.pathname.includes("/products")) {
    res.statusCode = 200;

    const hasQuery = url.searchParams.get("search");

    res.end(`Produtos${hasQuery ? ": search -> " + hasQuery : ""}`);
    return;
  }

  if (url.pathname === "/") {
    res.statusCode = 200;

    res.end("Hello World");
    return;
  }

  res.statusCode = 404;
  res.end("Página não encontrada");
  return;
});

app.listen(3000);

console.log(`Server ${process.env.API_BASE_URL}`);
