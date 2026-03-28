const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ApiOptions extends RequestInit {
  token?: string;
}

export async function apiFetch(endpoint: string, options: ApiOptions = {}) {
  const { token, ...fetchOptions } = options;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      headers,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || `API error: ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.error('[v0] API error:', error);
    throw error;
  }
}

// Auth API calls
export const authAPI = {
  register: (email: string, password: string, name: string, roll_number: string) =>
    apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, roll_number }),
    }),
  
  login: (email: string, password: string) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  
  getMe: (token: string) =>
    apiFetch('/auth/me', { token }),
};

// Attendance API calls
export const attendanceAPI = {
  get: (token: string) =>
    apiFetch('/attendance', { token }),
  
  add: (token: string, subject: string, date: string, status: string) =>
    apiFetch('/attendance', {
      method: 'POST',
      token,
      body: JSON.stringify({ subject, date, status }),
    }),
};

// Marks API calls
export const marksAPI = {
  get: (token: string) =>
    apiFetch('/marks', { token }),
  
  add: (token: string, subject: string, code: string, exam_type: string, marks_obtained: number, total_marks: number) =>
    apiFetch('/marks', {
      method: 'POST',
      token,
      body: JSON.stringify({ subject, code, exam_type, marks_obtained, total_marks }),
    }),
};

// Timetable API calls
export const timetableAPI = {
  get: (token: string) =>
    apiFetch('/timetable', { token }),
  
  add: (token: string, day: string, start_time: string, end_time: string, subject: string, code: string, classroom: string) =>
    apiFetch('/timetable', {
      method: 'POST',
      token,
      body: JSON.stringify({ day, start_time, end_time, subject, code, classroom }),
    }),

  seed: (token: string) =>
    apiFetch('/timetable/seed', {
      method: 'POST',
      token,
    }),
};

// Performance API calls
export const performanceAPI = {
  get: (token: string) =>
    apiFetch('/performance', { token }),
};

// Calendar API calls
export const calendarAPI = {
  get: (token: string) =>
    apiFetch('/calendar', { token }),
  
  add: (token: string, date: string, event_type: string, title: string, description?: string) =>
    apiFetch('/calendar', {
      method: 'POST',
      token,
      body: JSON.stringify({ date, event_type, title, description }),
    }),
};

// Prediction API calls
export const predictionAPI = {
  predict: (token: string, subject: string) =>
    apiFetch('/predict', {
      method: 'POST',
      token,
      body: JSON.stringify({ subject }),
    }),
};
