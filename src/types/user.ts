/* ------------------------------------------------------------------ */
/*  Raw API contracts – https://dummyjson.com/users                    */
/* ------------------------------------------------------------------ */

export type ApiUserRole = 'admin' | 'moderator' | 'user'

export interface ApiCoordinates {
  lat: number
  lng: number
}

export interface ApiAddress {
  address: string
  city: string
  state: string
  stateCode: string
  postalCode: string
  coordinates: ApiCoordinates
  country: string
}

export interface ApiHair {
  color: string
  type: string
}

export interface ApiBank {
  cardExpire: string
  cardNumber: string
  cardType: string
  currency: string
  iban: string
}

export interface ApiCompany {
  department: string
  name: string
  title: string
  address: ApiAddress
}

export interface ApiCrypto {
  coin: string
  wallet: string
  network: string
}

/** A single user exactly as returned by the DummyJSON API. */
export interface ApiUser {
  id: number
  firstName: string
  lastName: string
  maidenName: string
  age: number
  gender: string
  email: string
  phone: string
  username: string
  password: string
  birthDate: string
  image: string
  bloodGroup: string
  height: number
  weight: number
  eyeColor: string
  hair: ApiHair
  ip: string
  address: ApiAddress
  macAddress: string
  university: string
  bank: ApiBank
  company: ApiCompany
  ein: string
  ssn: string
  userAgent: string
  crypto: ApiCrypto
  role: ApiUserRole
}

/** Paginated list envelope returned by `/users`. */
export interface ApiUsersResponse {
  users: ApiUser[]
  total: number
  skip: number
  limit: number
}

/* ------------------------------------------------------------------ */
/*  App domain model                                                   */
/* ------------------------------------------------------------------ */

export const USER_STATUSES = ['Active', 'Inactive', 'Pending'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

/**
 * The shape the UI works with. Sensitive API fields (password, SSN, bank…) are
 * deliberately dropped during mapping. `status` and `joinedAt` are not provided
 * by the API, so they are derived deterministically from the user id.
 */
export interface User {
  id: number
  firstName: string
  lastName: string
  fullName: string
  username: string
  email: string
  phone: string
  image: string
  age: number
  gender: string
  role: ApiUserRole
  department: string
  companyName: string
  jobTitle: string
  city: string
  state: string
  country: string
  university: string
  status: UserStatus
  /** ISO timestamp – derived mock field. */
  joinedAt: string
}

/** Result of a successful users fetch. */
export interface UsersResult {
  users: User[]
  /** Total number of users the API reports (may exceed the fetched page). */
  total: number
}

/* ------------------------------------------------------------------ */
/*  Table state                                                        */
/* ------------------------------------------------------------------ */

export type SortDirection = 'asc' | 'desc'

export type UserSortKey = 'fullName' | 'email' | 'department' | 'role' | 'status' | 'joinedAt'

export interface UserSort {
  key: UserSortKey
  direction: SortDirection
}

export type StatusFilter = UserStatus | 'all'

export interface UserFilters {
  search: string
  department: string
  status: StatusFilter
  role: ApiUserRole | 'all'
}
