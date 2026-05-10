/**
 * Static tooltips for explaining flood metrics to users.
 */
export const FLOOD_TOOLTIPS = [
  {
    _id: "69389b75e5510e1c2f393040",
    key: "flood_weather_info",
    title: "Flood & Weather Info (Easy to Understand)",
    content: `Weather:
- Temperature: 15°C – How hot or cold it is right now.
- Rainfall Today: 0 mm – How much rain has fallen today.
- Average Humidity: 63% – The amount of moisture in the air.
- Max Rain: 0 mm – The heaviest rain expected in a single hour.
- Hourly Forecast: Clear skies, temperatures between 11°C - 24°C, humidity 32% - 80%.

Flood Probability:
- Probability: 78% – High chance of flooding today. Think: out of 100 similar days, 78 might have floods.
- Severity Level: High – Flooding could cause serious problems with roads, homes, and safety.
- Risk Type: Severe – Take precautions immediately.

Safe Zones:
- Central Emergency Shelter: 0.5 km, Capacity: 5000 people
- Community Center North: 1.2 km, Capacity: 3000 people
- Hospital District: 0.8 km, Capacity: 2000 people
- School Complex Zone: 1.0 km, Capacity: 4000 people
- Recreation Ground: 1.5 km, Capacity: 6000 people

Meaning: If flooding happens, go to the nearest safe zone listed above.`
  },
  {
    _id: "69389b75e5510e1c2f393041",
    key: "flood_probability",
    title: "Flood Probability Explained",
    content: `Probability shows how likely flooding is in your area.
- 0-30%: Low chance – Flooding unlikely today.
- 31-70%: Medium chance – Some risk, stay alert.
- 71-100%: High chance – Take action, flooding is likely.

Example: 78% probability means that in similar conditions, 78 times out of 100, flooding occurs.`
  },
  {
    _id: "69389b75e5510e1c2f393042",
    key: "flood_severity",
    title: "Flood Severity Levels",
    content: `Severity tells you how dangerous a flood can be:
- Low: Minor flooding, maybe wet streets.
- Medium: Could block some roads, small damages.
- High: Serious flooding, roads and homes affected, potential danger to people.

Always follow alerts if severity is Medium or High.`
  },
  {
    _id: "69389b75e5510e1c2f393043",
    key: "flood_risk_type",
    title: "Flood Risk Types",
    content: `Risk type tells you the type of flooding danger:
- Minor Risk: Little impact, normal precautions.
- Moderate Risk: Some areas affected, be careful.
- Severe Risk: Major flooding, immediate precautions required, evacuate if needed.`
  },
  {
    _id: "69389b75e5510e1c2f393044",
    key: "safe_zones",
    title: "Safe Zones & Evacuation",
    content: `Safe zones are places to go during floods.
- Look at distance from your current location.
- Check the capacity to ensure it can accommodate people safely.
- Use directions to reach the nearest zone quickly.

Example:
- Central Emergency Shelter: 0.5 km away, Capacity: 5000 people
- Community Center North: 1.2 km away, Capacity: 3000 people

Always go to the closest safe zone if flooding occurs.`
  }
];
