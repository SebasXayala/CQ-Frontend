// src/config/api.ts

// Configuración centralizada de la API
const getBackendUrl = (): string => {
  // URL del backend con fallback
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://k22ynemwt1.execute-api.us-east-2.amazonaws.com/api/v1/';
  
  console.log('Backend URL configured as:', backendUrl);
  return backendUrl;
};

// Headers comunes para todas las peticiones
const getCommonHeaders = (token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

// Helper para hacer peticiones con manejo de errores consistente
const apiRequest = async (endpoint: string, options: RequestInit = {}, token?: string) => {
  const url = `${getBackendUrl()}${endpoint}`;
  console.log('Making API request to:', url);
  
  const config: RequestInit = {
    ...options,
    headers: {
      ...getCommonHeaders(token),
      ...options.headers,
    },
  };
  
  try {
    const response = await fetch(url, config);
    
    console.log(`API Response [${endpoint}]:`, response.status, response.statusText);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error [${endpoint}]:`, errorText);
      
      let errorMessage = `Error ${response.status}`;
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        errorMessage = errorText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }
    
    const data = await response.json();
    console.log(`API Success [${endpoint}]:`, data);
    return data;
    
  } catch (error: any) {
    console.error(`API Request failed [${endpoint}]:`, error);
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('No se puede conectar al servidor. Verifica tu conexión a internet.');
    }
    
    throw error;
  }
};

export { getBackendUrl, getCommonHeaders, apiRequest };
