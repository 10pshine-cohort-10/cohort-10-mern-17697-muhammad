const API_URL = "http://localhost:3000";
export async function POSTRequestHandler(
  endpoint: string,
  data: any,
  credentials: "include" | undefined = undefined,
) {
  try {
    const response = await fetch(API_URL + endpoint, {
      method: "POST",
      credentials,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return [response.status, await response.json()];
  } catch (err: unknown) {
    return err instanceof Error ? err.message : "Something went wrong";
  }
}
export async function GETRequestHandler(
  endpoint: string,
  credentials: "include" | undefined = undefined,
) {
  try {
    const response = await fetch(API_URL + endpoint, {
      credentials,
    });
    return [response.status, await response.json()];
  } catch (err: unknown) {
    return err instanceof Error ? err.message : "Something went wrong";
  }
}
