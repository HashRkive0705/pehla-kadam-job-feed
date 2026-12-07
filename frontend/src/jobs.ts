export type Job = {
  id: string
  title: string
  company: string
  city: string
  experience: string
  posted_on: string
  url: string
}

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, '')

export async function fetchJobs(params: URLSearchParams, signal: AbortSignal): Promise<Job[]> {
  const response = await fetch(`${apiBase}/jobs?${params}`, { signal })
  if (!response.ok) throw new Error(`Job feed returned HTTP ${response.status}`)
  return response.json()
}
