export const ROLES = ["Admin", "User"] as const;
export const STATUSES = ["Active", "Inactive"] as const;

export type Role = (typeof ROLES)[number];
export type Status = (typeof STATUSES)[number];

export type Address = {
  street: string;
  number: string;
  city: string;
  postalCode: string;
};

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: Role;
  status: Status;
  profilePictureUrl: string | null;
  address: Address;
};

export type PaginatedUsers = {
  data: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
