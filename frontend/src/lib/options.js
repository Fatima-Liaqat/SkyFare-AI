// Allowed values for the prediction form (same as the dataset / backend validation)
export const OPTIONS = {
  airline: ["spicejet", "airasia", "vistara", "go_first", "indigo", "air_india"],
  source_city: ["delhi", "mumbai", "bangalore", "kolkata", "hyderabad", "chennai"],
  destination_city: ["delhi", "mumbai", "bangalore", "kolkata", "hyderabad", "chennai"],
  departure_time: ["early_morning", "morning", "afternoon", "evening", "night", "late_night"],
  arrival_time: ["early_morning", "morning", "afternoon", "evening", "night", "late_night"],
  stops: ["zero", "one", "two_or_more"],
  travel_class: ["economy", "business"],
};

const SPECIAL = { zero: "Non-stop (0)", one: "1 stop", two_or_more: "2 or more stops" };

// "air_india" -> "Air india"
export const pretty = (v) => SPECIAL[v] || v.charAt(0).toUpperCase() + v.slice(1).replace(/_/g, " ");
