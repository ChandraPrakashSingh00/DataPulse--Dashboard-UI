import type { ApiUser, ApiUsersResponse, User, UsersResult, UserStatus } from '../types/user'
import { DAY_MS, today } from '../utils/date'
import { seededUnit } from '../utils/random'
import { ApiError, apiClient, toApiError } from './apiClient'

export const USERS_ENDPOINT = '/users'
export const USERS_LIMIT = 100

/** How far back derived join dates may go. */
const JOIN_WINDOW_DAYS = 365

/**
 * The API has no account status – derive one that is stable per user id.
 * Distribution ≈ 68% Active · 18% Inactive · 14% Pending.
 */
export function deriveStatus(id: number): UserStatus {
  const r = seededUnit(id, 'status')
  if (r < 0.68) return 'Active'
  if (r < 0.86) return 'Inactive'
  return 'Pending'
}

/**
 * The API has no sign-up date – derive one within the last year, weighted
 * towards recent months so the growth curve looks like a healthy product.
 * (1 − √u gives a linearly decreasing density over "days ago".)
 */
export function deriveJoinedAt(id: number, anchor: Date = today()): string {
  const daysAgo = Math.floor(JOIN_WINDOW_DAYS * (1 - Math.sqrt(seededUnit(id, 'joined'))))
  const minutes = Math.floor(seededUnit(id, 'joined-time') * 24 * 60)
  return new Date(anchor.getTime() - daysAgo * DAY_MS + minutes * 60_000).toISOString()
}

/** Maps the raw API payload to the UI model, dropping sensitive fields. */
export function mapApiUser(user: ApiUser, anchor: Date): User {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: `${user.firstName} ${user.lastName}`.trim(),
    username: user.username,
    email: user.email,
    phone: user.phone,
    image: user.image,
    age: user.age,
    gender: user.gender,
    role: user.role,
    department: user.company?.department ?? 'Unassigned',
    companyName: user.company?.name ?? '',
    jobTitle: user.company?.title ?? '',
    city: user.address?.city ?? '',
    state: user.address?.state ?? '',
    country: user.address?.country ?? '',
    university: user.university ?? '',
    status: deriveStatus(user.id),
    joinedAt: deriveJoinedAt(user.id, anchor),
  }
}

function isUsersResponse(data: unknown): data is ApiUsersResponse {
  if (typeof data !== 'object' || data === null) return false
  const candidate = data as Partial<ApiUsersResponse>
  return Array.isArray(candidate.users) && typeof candidate.total === 'number'
}

/**
 * Fetches users from DummyJSON.
 * @throws {ApiError} normalised, user-presentable error (cancellations are re-thrown untouched).
 */
export async function fetchUsers(signal?: AbortSignal): Promise<UsersResult> {
  try {
    const { data } = await apiClient.get<unknown>(USERS_ENDPOINT, {
      params: { limit: USERS_LIMIT },
      signal,
    })

    if (!isUsersResponse(data)) {
      throw new ApiError('Received an unexpected response from the users API.', { retryable: true })
    }

    const anchor = today()
    return {
      users: data.users.map((user) => mapApiUser(user, anchor)),
      total: data.total,
    }
  } catch (error) {
    if (signal?.aborted) throw error
    throw toApiError(error)
  }
}
