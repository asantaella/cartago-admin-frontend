const ENDPOINT = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";

export async function adminRequest(
  method: string,
  path: string,
  options?: {
    headers?: Record<string, string>;
    body?: any;
  }
): Promise<{ ok: boolean; status: number; body: any }> {
  const requestOptions: RequestInit = {
    method,
    credentials: "include", // Incluir cookies para autenticación
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  };

  if (options?.body) {
    requestOptions.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${ENDPOINT}/admin${path}`, requestOptions);
    
    let body: any;
    const contentType = response.headers.get("Content-Type");
    
    if (contentType && contentType.includes("application/pdf")) {
      body = await response.blob();
    } else {
      const text = await response.text();
      try {
        body = JSON.parse(text);
      } catch {
        body = text;
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      body,
    };
  } catch (error) {
    console.error("Admin request error:", error);
    throw error;
  }
}
