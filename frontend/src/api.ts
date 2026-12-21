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
export interface NotePayload {
  title: string;
  content: string;
  isPinned?: boolean;
  isArchived?: boolean;
}
type ApiResponse = [number, unknown] | string;
export async function POSTRequestHandler<T>(
  endpoint: string,
  data: T,
): Promise<ApiResponse> {
  try {
    const response = await fetch(API_URL + endpoint, {
      method: "POST",
      credentials: "include",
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
): Promise<ApiResponse> {
  try {
    const response = await fetch(API_URL + endpoint, {
      credentials: "include",
    });
    return [response.status, await response.json()];
  } catch (err: unknown) {
    return err instanceof Error ? err.message : "Something went wrong";
  }
}
export async function PATCHRequestHandler(
  endpoint: string,
  data: NotePayload,
): Promise<ApiResponse> {
  try{
    const response=await fetch(API_URL+endpoint,{
      method:"PATCH",
      credentials:"include",
      headers:{
        "Content-Type":"application/json"
      },body:JSON.stringify(data)
    })
    return [response.status, await response.json()];
  }catch(err:unknown){
    return err instanceof Error ? err.message : "Something went wrong";
  }
}
