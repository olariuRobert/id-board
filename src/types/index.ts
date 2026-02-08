export type IDType = 
  | "Driver's License"
  | "Passport"
  | "Student ID"
  | "Work ID"
  | "Other";

export type IDStatus = "active" | "claimed";
export type ListingType = "found" | "lost";

export const ID_TYPES: IDType[] = [
  "Driver's License",
  "Passport",
  "Student ID",
  "Work ID",
  "Other",
];

export const LISTING_TYPES: { value: ListingType; label: string }[] = [
  { value: "found", label: "Found ID" },
  { value: "lost", label: "Lost ID" },
];

export interface FoundIDWithUser {
  id: string;
  userId: string;
  listingType: ListingType;
  idType: string;
  nameOnId: string;
  county: string;
  city: string;
  locationFound: string;
  dateFound: Date | string;
  description: string | null;
  imageUrl: string | null;
  status: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  user: {
    id: string;
    name: string;
    email?: string;
  };
}
