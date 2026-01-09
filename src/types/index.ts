export type IDType = 
  | "Driver's License"
  | "Passport"
  | "Student ID"
  | "Work ID"
  | "Other";

export type IDStatus = "active" | "claimed";

export const ID_TYPES: IDType[] = [
  "Driver's License",
  "Passport",
  "Student ID",
  "Work ID",
  "Other",
];

export interface FoundIDWithUser {
  id: string;
  userId: string;
  idType: string;
  nameOnId: string;
  locationFound: string;
  dateFound: Date;
  description: string | null;
  imageUrl: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
  };
}
