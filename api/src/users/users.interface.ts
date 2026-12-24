export interface NewUser {
  email: string;
  passwordHash: string;
}

export interface PublicUser {
  id: string;
  email: string;
}

export interface UserWithPassword extends PublicUser {
  passwordHash: string;
}

export interface UsersRepository {
  create(user: NewUser): Promise<PublicUser | null>;
  findByEmail(email: string): Promise<UserWithPassword | null>;
}
