export function customResponse(response) {
  response.status = (statusCode) => {
    response.statusCode = statusCode;
    return response;
  };

  response.json = (value) => {
    try {
      response.setHeader("Content-Type", "application/json");
      response.end(JSON.stringify(value));
    } catch {
      response.status(500).json({
        message: "Erro ao tentar converter o valor em um json válido.",
      });

      return response;
    }
  };

  return response;
}
