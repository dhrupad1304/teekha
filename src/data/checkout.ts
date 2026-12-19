import type { Address } from "../types";

export const SAVED_ADDRESSES: Address[] = [
  {
    id: "addr-home",
    name: "Aarav Mehta",
    phone: "9876543210",
    line1: "Flat 1204, Tower B, Palm Grove Residency",
    line2: "Off Link Road, Andheri West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400053",
    tag: "Home",
  },
  {
    id: "addr-work",
    name: "Aarav Mehta",
    phone: "9876543210",
    line1: "3rd Floor, Indiqube Orion",
    line2: "24th Main Road, HSR Layout",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560102",
    tag: "Work",
  },
];

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export const UPI_APPS = [
  { id: "gpay", name: "Google Pay", short: "G", color: "#1A73E8" },
  { id: "phonepe", name: "PhonePe", short: "Pe", color: "#5F259F" },
  { id: "paytm", name: "Paytm", short: "P", color: "#00BAF2" },
] as const;

export const POPULAR_BANKS = [
  { id: "sbi", name: "State Bank of India", short: "SBI" },
  { id: "hdfc", name: "HDFC Bank", short: "HDFC" },
  { id: "icici", name: "ICICI Bank", short: "ICICI" },
  { id: "axis", name: "Axis Bank", short: "Axis" },
  { id: "kotak", name: "Kotak Mahindra Bank", short: "Kotak" },
  { id: "pnb", name: "Punjab National Bank", short: "PNB" },
] as const;

export const ALL_BANKS = [
  "Airtel Payments Bank", "AU Small Finance Bank", "Axis Bank", "Bandhan Bank", "Bank of Baroda",
  "Bank of India", "Bank of Maharashtra", "Canara Bank", "Central Bank of India", "City Union Bank",
  "CSB Bank", "DBS Bank India", "Dhanlaxmi Bank", "Federal Bank", "HDFC Bank", "HSBC India",
  "ICICI Bank", "IDBI Bank", "IDFC FIRST Bank", "Indian Bank", "Indian Overseas Bank",
  "IndusInd Bank", "Jammu & Kashmir Bank", "Karnataka Bank", "Karur Vysya Bank",
  "Kotak Mahindra Bank", "Punjab & Sind Bank", "Punjab National Bank", "RBL Bank",
  "South Indian Bank", "Standard Chartered", "State Bank of India", "Tamilnad Mercantile Bank",
  "UCO Bank", "Union Bank of India", "Yes Bank",
];

/** Mocked saved cards. Only masked data, never a full number. */
export const SAVED_CARDS = [
  { id: "card-1", brand: "visa" as const, last4: "4242", name: "Aarav Mehta", expiry: "08/29", bank: "HDFC Bank" },
  { id: "card-2", brand: "rupay" as const, last4: "1180", name: "Aarav Mehta", expiry: "11/27", bank: "SBI" },
];

export const COD_LIMIT = 5000;
