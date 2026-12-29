// main function to handle all api send requests
export async function send(method: string, url: string, body?: object) {
  const response = await fetch(url, {
    method,
    headers: { "Content-type": "application/json" },
    body: JSON.stringify(body), // body must be text
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error);
  }
  return data;
}