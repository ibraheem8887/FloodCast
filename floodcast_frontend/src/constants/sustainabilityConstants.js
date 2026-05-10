import React from "react";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

/**
 * Configuration for sustainability risk categories.
 */
export const SUSTAINABILITY_CATEGORIES = {
  Safe: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    badge: "bg-emerald-100 text-emerald-700",
    icon: CheckCircle2,
    advice: "This land is stable and generally safe for construction. A proper engineering survey is still recommended."
  },
  Moderate: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    badge: "bg-amber-100 text-amber-700",
    icon: AlertTriangle,
    advice: "This land has some risk factors. Additional soil or drainage studies are advised before building."
  },
  Unsafe: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    badge: "bg-red-100 text-red-700",
    icon: XCircle,
    advice: "This area has significant concerns for development. Flooding or instability risk is high."
  }
};

/**
 * Tooltip data for the sustainability module.
 */
export const SUSTAINABILITY_TOOLKIT = {
  title: "Building & Growth Guide",
  description: "Whether you are building a new house or a factory, these scores tell you if the land is strong and safe.",
  items: [
    { 
      t: "The Suitability Score (0-10)", 
      d: "Think of this as a 'Construction Pass'. 10 means perfect ground. Numbers below 5 mean it might be a swamp or flood zone.", 
      hint: "Only consider building if the score is above 7." 
    },
    { 
      t: "Ground Stability (Soil)", 
      d: "We check if the ground is rocky and solid or soft like sand. Soft ground can sink when it rains heavily.", 
      hint: "A 'Moderate' soil needs deeper foundations for safety." 
    },
    { 
      t: "Slope (The Hill Check)", 
      d: "If the topography score is low, the land is either too steep or a deep bowl that catches water during rain.", 
      hint: "Check the elevation map to see the high ground spots." 
    },
  ]
};
