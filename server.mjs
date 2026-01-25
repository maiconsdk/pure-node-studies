import { createServer } from "node:http";
import { Router } from "./src/Router.mjs";
import { customRequest } from "./src/customRequest.mjs";
import { customResponse } from "./src/customResponse.mjs";
import { dbConnection } from "./src/database/database.mjs";

const router = new Router();

const db = dbConnection();

db.exec(/*sql*/ `
  CREATE TABLE IF NOT EXISTS "products" (
    "id" INTEGER PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT UNIQUE NOT NULL,
    "price" FLOAT NOT NULL
  )
`);

const app = createServer(async (request, response) => {
  const req = await customRequest(request);
  const res = customResponse(response);

  const handler = router.routes[req.method][req.pathname];

  if (!handler) {
    res.status(404).end("Página não encontrada");
    return;
  }

  handler(req, res);
  return;
});

router.get("/", (req, res) => res.end("Home"));

router.get("/products", (req, res) => {
  try {
    const products =
      db
        .prepare(
          /*sql*/ `SELECT
    "name", "slug", "price" FROM "products"`,
        )
        .all() || [];

    res.status(200).json({
      data: products,
      message: "Produtos retornados com sucesso.",
    });
  } catch (error) {
    res.status(500).json({
      data: [],
      message: "Houve um erro ao tentar buscar os produtos.",
    });
  }
});

router.post("/products", (req, res) => {
  if (!req.body) {
    res.status(400).json({
      message: "Nenhum dado foi informado.",
    });

    return;
  }

  try {
    const insert = db.prepare(/*sql*/ `INSERT OR IGNORE INTO "products"
    ("name", "slug", "price") VALUES (?, ?, ?)`);

    const products = Array.isArray(req.body) ? req.body : [req.body];
    products.map((product) => {
      const { name, slug, price } = req.body;
      insert.run(name, slug, price);
    });

    res.status(201).json({
      message:
        products.length > 1
          ? "Produtos criados com sucesso."
          : "Produto criado com sucesso.",
    });
  } catch (error) {
    res.status(500).json(`${error}`);
  }
});

router.get("/product", (req, res) => {
  if (!req.query || !req.query.get("id")) {
    res.status(400).json({
      message: "Nenhum id válido de usuário foi informado.",
    });

    return;
  }

  const id = req.query.get("id");
  try {
    const product = db
      .prepare(/*sql*/ `SELECT * FROM "products" WHERE "id" = ?`)
      .get(id);

    if (!product) {
      res.status(200).json({
        data: [],
        message: "Nenhum produto retornado.",
      });

      return;
    }

    res.status(200).json({
      data: product,
      message: "Produto encontrado com sucesso.",
    });
  } catch (error) {
    res.status(500).json({
      data: [],
      message: "Houve um erro ao tentar buscar o produto informado.",
    });
  }
});

app.listen(3000);
console.log(`Server ${process.env.API_BASE_URL}`);
