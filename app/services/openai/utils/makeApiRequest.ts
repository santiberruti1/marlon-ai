const API_URL = process.env.EXPO_PUBLIC_API_URL;
export const makeApiRequest = async <T>(endpoint: string, payload: any): Promise<T> => {
  try {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    return data.body as T;
  } catch (error) {
    console.error(`Error in ${endpoint}:`, error);
    throw error;
  }
};
