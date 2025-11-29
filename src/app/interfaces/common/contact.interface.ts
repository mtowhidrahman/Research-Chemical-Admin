export interface Contact {
  _id?: string;
  readOnly?: boolean;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  message?: string;
  emailSent?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  select?: boolean;
}
