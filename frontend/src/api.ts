const API_URL = "http://localhost:3000";

export interface SignupPayload {
  email: string;
  password: string;
  name: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
type ApiResponse = [number, unknown] | string;
export async function POSTRequestHandler<T>(
  endpoint: string,
  data: T,
  credentials: "include" | undefined = undefined,
): Promise<ApiResponse> {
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
): Promise<ApiResponse> {
  try {
    const response = await fetch(API_URL + endpoint, {
      credentials,
    });
    return [response.status, await response.json()];
  } catch (err: unknown) {
    return err instanceof Error ? err.message : "Something went wrong";
  }
}
