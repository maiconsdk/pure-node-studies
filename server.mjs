import { createServer } from "node:http";
import fs from "node:fs/promises";
import { Router } from "./src/Router.mjs";
import { customRequest } from "./src/customRequest.mjs";
import { customResponse } from "./src/customResponse.mjs";
import { dirExists } from "./src/helpers/dirExists.mjs";

const router = new Router();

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

const createProduct = async (req, res) => {
  const body = req.body || null;

  if (!body || Object.keys(body).length === 0) {
    res.status(400).json({
      message: "Nenhum dado foi enviado.",
    });

    return;
  }

  const currentDirExists = await dirExists(
    `./storage/products/${req.body.category}`,
  );

  if (!currentDirExists) {
    try {
      await fs.mkdir(`./storage/products/${req.body.category}`, {
        recursive: true,
      });
    } catch (error) {
      res.status(500).json({
        message: `Erro ao tentar criar o diretório ${req.body.category}`,
      });
    }
  }

  try {
    await fs.writeFile(
      `./storage/products/${req.body.category}/${req.body.slug.toLowerCase()}.json`,
      JSON.stringify(req.body),
    );
  } catch (error) {
    res.status(500).json({
      message: `Erro ao tentar criar o arquivo ${req.body.slug}.json em ./storage/products/${req.body.category}`,
    });
  }

  res.status(201).json({
    message: "Arquivo criado com sucesso.",
  });
};

const getProducts = async (req, res) => {
  try {
    const folders = await fs.readdir("./storage/products", { recursive: true });
    const files = folders.filter((folder) => folder.endsWith(".json"));
    const data = [];

    for (const file of files) {
      const fileData = await fs.readFile(`./storage/products/${file}`, "utf-8");
      data.push(JSON.parse(fileData));
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: `Erro ao tentar ler produtos: ${error}`,
    });
  }
};

const getProduct = async (req, res) => {
  if (!req.query) {
    res.status(400).json({
      message: "Nenhuma parâmetro de pesquisa foi enviado.",
    });

    return;
  }

  const category = req.query.get("category");
  const slug = req.query.get("slug");

  if (!category || !slug) {
    res.status(400).json({
      message: `Os parâmetros category e slug são obrigatórios.`,
    });
    return;
  }

  try {
    const file = await fs.readFile(
      `./storage/products/${category}/${slug}.json`,
      "utf-8",
    );

    res.json(JSON.parse(file));
  } catch (error) {
    res.status(400).json({
      message: `Erro ao tentar buscar produto.`,
    });
  }
};

router.get("/", (req, res) => res.end("Home"));

router.get("/products", getProducts);
router.post("/products", createProduct);
router.get("/product", getProduct);

app.listen(3000);
console.log(`Server ${process.env.API_BASE_URL}`);
