const response = await fetch(`${process.env.API_BASE_URL}/products`, {
  method: "GET",
});

const data = await response.text();
console.log(response);
console.log(data);
