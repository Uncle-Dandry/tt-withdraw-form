import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
} from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''
const API_TIMEOUT_MS = 10_000

interface ApiErrorPayload {
  message?: string
  code?: string
  details?: unknown
}

export class AxiosApiError extends Error {
  status: number | null
  code?: string
  details?: unknown
  isNetworkError: boolean

  constructor({
    message,
    status,
    code,
    details,
    isNetworkError,
  }: {
    message: string
    status: number | null
    code?: string
    details?: unknown
    isNetworkError?: boolean
  }) {
    super(message)

    this.name = 'AxiosApiError'
    this.status = status
    this.code = code
    this.details = details
    this.isNetworkError = isNetworkError ?? false
  }
}

const toApiError = (error: AxiosError<ApiErrorPayload>) => {
  const payload = error.response?.data

  return new AxiosApiError({
    message: payload?.message ?? error.message ?? 'Request failed',
    status: error.response?.status ?? null,
    code: payload?.code,
    details: payload?.details ?? payload ?? error,
    isNetworkError: !error.response,
  })
}

export const axiosApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

axiosApiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => Promise.reject(toApiError(error)),
)

export const axiosApiRequest = async <TResponse, TBody = unknown>(
  config: AxiosRequestConfig<TBody>,
) => {
  const response = await axiosApiClient.request<
    TResponse,
    AxiosResponse<TResponse>,
    TBody
  >(config)

  return response.data
}

export const isAxiosApiError = (error: unknown): error is AxiosApiError => (
  error instanceof AxiosApiError
)

export const shouldRetryAxiosRequest = (error: unknown) => (
  isAxiosApiError(error) &&
  (error.isNetworkError || (error.status != null && error.status >= 500))
)
