export interface User {
  _id: string
  name: string
  email: string
  avatar: string
  morningMotivation: boolean
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  user: User
}

export interface ProfileResponse {
  user: User
}
