const token = () => localStorage.getItem('im_token')

async function req(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (token()) headers.Authorization = 'Bearer ' + token()
  const isForm = body instanceof FormData
  if (body && !isForm) headers['Content-Type'] = 'application/json'
  const res = await fetch('/api' + path, { method, headers, body: body && !isForm ? JSON.stringify(body) : body })
  let data = {}
  try { data = await res.json() } catch { /* empty body */ }
  if (!res.ok) throw Object.assign(new Error(data.detail || `Request failed (${res.status})`), { status: res.status })
  return data
}

export const api = {
  health: () => req('/health'),
  signup: (b) => req('/auth/signup', { method: 'POST', body: b }),
  login: (b) => req('/auth/login', { method: 'POST', body: b }),
  me: () => req('/me'),
  saveProgress: (p) => req('/progress', { method: 'PUT', body: p }),
  resume: (file) => { const f = new FormData(); f.append('file', file); return req('/resume', { method: 'POST', body: f }) },
  startInterview: (b) => req('/interview/start', { method: 'POST', body: b }),
  answer: (b) => req('/interview/answer', { method: 'POST', body: b }),
  report: (b) => req('/interview/report', { method: 'POST', body: b }),
  hint: (b) => req('/hint', { method: 'POST', body: b }),
  evaluate: (b) => req('/evaluate', { method: 'POST', body: b }),
}
export const setToken = (t) => (t ? localStorage.setItem('im_token', t) : localStorage.removeItem('im_token'))
export const hasToken = () => !!token()
