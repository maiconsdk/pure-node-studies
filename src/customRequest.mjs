export async function customRequest(request) {
  const url = new URL(request.url, process.env.API_BASE_HOST);

  request.query = url.searchParams;
  request.pathname = url.pathname;

  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const body = Buffer.concat(chunks).toString("utf-8");

  if (request.headers["content-type"] === "application/json") {
    request.body = JSON.parse(body);
  } else {
    request.body = body;
  }

  return request;
}
