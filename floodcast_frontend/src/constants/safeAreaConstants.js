import { ShieldCheck, Cross, BookOpen, Shield, Zap, Users, Landmark } from "lucide-react";

export const CATEGORY_GROUPS = [
  {
    id: "all",
    label: "All",
    icon: ShieldCheck,
    color: "text-slate-600",
    activeBg: "bg-slate-800 text-white",
  },
  {
    id: "healthcare",
    label: "Hospitals",
    icon: Cross,
    color: "text-red-500",
    activeBg: "bg-red-500 text-white",
    geoapifyCategories: ["healthcare.hospital", "healthcare.clinic_or_praxis"],
  },
  {
    id: "education",
    label: "Schools",
    icon: BookOpen,
    color: "text-blue-500",
    activeBg: "bg-blue-500 text-white",
    geoapifyCategories: ["education.school", "education.college", "education.university"],
  },
  {
    id: "police",
    label: "Police",
    icon: Shield,
    color: "text-indigo-500",
    activeBg: "bg-indigo-500 text-white",
    geoapifyCategories: ["service.police"],
  },
  {
    id: "fire",
    label: "Fire / Rescue",
    icon: Zap,
    color: "text-orange-500",
    activeBg: "bg-orange-500 text-white",
    geoapifyCategories: ["service.fire_station", "emergency.ambulance_station"],
  },
  {
    id: "ngo",
    label: "Relief / NGO",
    icon: Users,
    color: "text-pink-500",
    activeBg: "bg-pink-500 text-white",
    geoapifyCategories: [
      "service.social_facility.shelter",
      "service.social_facility",
      "activity.community_center",
      "emergency.assembly_point",
      "office.non_profit",
      "office.charity",
    ],
  },
  {
    id: "civic",
    label: "Civic / Mosque",
    icon: Landmark,
    color: "text-amber-500",
    activeBg: "bg-amber-500 text-white",
    geoapifyCategories: [
      "office.government",
      "religion.place_of_worship.islam",
      "public_transport.bus",
    ],
  },
];

export const ALL_GEOAPIFY_CATEGORIES = CATEGORY_GROUPS.filter(g => g.id !== "all")
  .flatMap(g => g.geoapifyCategories);

export const ALWAYS_PUBLIC_GROUPS = ["police", "fire", "ngo", "civic"];

export const GOVT_KEYWORDS = [
  // Hospitals
  "dhq", "thq", "bhu", "rhc", "civil hospital", "district hospital",
  "government hospital", "govt hospital", "tehsil hospital", "rural health",
  "basic health", "teaching hospital", "jinnah", "mayo hospital",
  "services hospital", "combined military", "cmh", "lady reading",
  "nishtar", "pims", "holy family", "pakistan institute",
  // Schools
  "government school", "govt school", "government boys", "government girls",
  "government high", "govt high", "govt boys", "govt girls",
  "government primary", "govt primary", "model school", "public school",
  "federal government", "cadet college", "military college",
  "garrison school", "army public",
  // Universities / Colleges
  "university", "uet", "nust", "fast", "comsats", "paf", "pu ",
  "bahauddin", "agriculture university", "medical college",
  // Generic govt markers
  "government", "govt", "public", "municipal", "district", "federal",
  "provincial", "national", "pakistan",
];
