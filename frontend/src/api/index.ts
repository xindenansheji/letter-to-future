import axios from 'axios'

const api = axios.create({
  baseURL: 'http://124.220.134.91:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
      if (window.location.pathname.startsWith('/admin/dashboard')) {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

export function submitLetter(data: {
  recipient_email: string
  sender_name?: string
  content: string
  send_at: string
}) {
  return api.post('/letters', data)
}

export function adminLogin(data: { username: string; password: string }) {
  return api.post('/admin/login', data)
}

export function getLetters(page = 1, pageSize = 20) {
  return api.get('/admin/letters', { params: { page, pageSize } })
}

export function getLetterDetail(id: number) {
  return api.get(`/admin/letters/${id}`)
}

export function deleteLetter(id: number) {
  return api.delete(`/admin/letters/${id}`)
}

export default api