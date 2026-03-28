// Helper untuk fetch dengan better error handling
export async function apiRequest(
  url: string,
  options: RequestInit = {}
): Promise<any> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    // Get response text first for debugging
    const responseText = await response.text()

    if (!response.ok) {
      // Try to parse as JSON
      let errorData
      try {
        errorData = JSON.parse(responseText)
      } catch {
        errorData = { error: responseText || 'Request failed' }
      }

      console.error('API Error:', {
        url,
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      })

      throw new Error(errorData.error || errorData.details || 'Request failed')
    }

    // Parse successful response
    try {
      return JSON.parse(responseText)
    } catch {
      return { success: true, data: responseText }
    }
  } catch (error) {
    console.error('Network Error:', {
      url,
      error: error instanceof Error ? error.message : String(error),
    })
    throw error
  }
}

// Helper untuk POST request
export async function apiPost(url: string, data: any): Promise<any> {
  return apiRequest(url, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// Helper untuk GET request
export async function apiGet(url: string): Promise<any> {
  return apiRequest(url, {
    method: 'GET',
  })
}

// Helper untuk DELETE request
export async function apiDelete(url: string): Promise<any> {
  return apiRequest(url, {
    method: 'DELETE',
  })
}

// Helper untuk PATCH request
export async function apiPatch(url: string, data: any): Promise<any> {
  return apiRequest(url, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}
