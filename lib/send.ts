// main function to handle all api send requests
export async function send(method: string, url: string, body?: object) {
  const respose = await fetch(url, {
    method,
    headers: { "Content-type": "application/json" },
    body: JSON.stringify(body), // body must be text
  });
  const data = await respose.json();
  if (!respose.ok) {
    throw new Error(data.error);
  }
  return data;
}
