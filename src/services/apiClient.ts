import axios, { AxiosError } from 'axios'
import type { ServiceError } from '../types/common'

export const API_BASE_URL = 'https://dummyjson.com'

/** Shared Axios instance for every service. */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12_000,
  headers: { Accept: 'application/json' },
})

/** Typed error thrown by the service layer so the UI never has to inspect Axios internals. */
export class ApiError extends Error implements ServiceError {
  readonly status?: number
  readonly retryable: boolean

  constructor(message: string, options: { status?: number; retryable?: boolean } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status
    this.retryable = options.retryable ?? true
  }
}

/** True when a request was intentionally cancelled (e.g. component unmounted). */
export function isRequestCancelled(error: unknown): boolean {
  return axios.isCancel(error) || (error instanceof AxiosError && error.code === AxiosError.ERR_CANCELED)
}

/** Converts any thrown value into a human-friendly ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (error instanceof AxiosError) {
    if (error.code === AxiosError.ECONNABORTED || error.code === AxiosError.ETIMEDOUT) {
      return new ApiError('The server took too long to respond. Please try again.')
    }
    if (!error.response) {
      return new ApiError('Network error – check your internet connection and try again.')
    }
    const { status } = error.response
    if (status === 404) return new ApiError('The requested resource was not found.', { status, retryable: false })
    if (status === 429) return new ApiError('Too many requests. Please wait a moment and retry.', { status })
    if (status >= 500) return new ApiError(`The data service is unavailable right now (HTTP ${status}).`, { status })
    return new ApiError(`Request failed with status ${status}.`, { status })
  }

  if (error instanceof Error) return new ApiError(error.message)
  return new ApiError('An unexpected error occurred.')
}
