const REGIONS = {
  "1": { name: "Central", rain: "moderate", rainMm: 32, note: "Rainfall outlook is variable." },
  "2": { name: "Eastern", rain: "good", rainMm: 48, note: "Rainfall outlook is relatively favourable." },
  "3": { name: "Northern", rain: "low", rainMm: 18, note: "Rainfall outlook is below the demo seasonal average." },
  "4": { name: "Western", rain: "good", rainMm: 55, note: "Rainfall outlook is relatively favourable." }
};

const CROPS = {
  "1": { name: "Maize", demand: "medium", advice: "Plant at the onset of reliable rains; avoid planting into a dry spell." },
  "2": { name: "Beans", demand: "medium", advice: "Use well-drained soil and avoid waterlogging during flowering." },
  "3": { name: "Cassava", demand: "low", advice: "Establish with adequate moisture; it tolerates later dry periods better than many crops." },
  "4": { name: "Sorghum", demand: "low", advice: "A useful lower-water option; plant when there is enough moisture for establishment." },
  "5": { name: "Groundnuts", demand: "low", advice: "Plant in moist, well-drained soil; avoid prolonged waterlogging." },
  "6": { name: "Rice", demand: "high", advice: "Rice needs dependable water. Confirm irrigation or a reliable wetland water supply first." }
};

function response(text, end = false) {
  return `${end ? "END" : "CON"} ${text}`;
}

function evaluate(region, crop, water) {
  // DEMO ONLY: these are synthetic seasonal indicators, not a live forecast.
  const rainScore = region.rainMm >= 40 ? 2 : region.rainMm >= 25 ? 1 : 0;
  const waterScore = water === "1" ? 2 : water === "2" ? 1 : 0;
  const demandPenalty = crop.demand === "high" ? 2 : crop.demand === "medium" ? 1 : 0;
  const score = rainScore + waterScore - demandPenalty;

  let status, action;
  if (score >= 2) {
    status = "GOOD PREPAREDNESS";
    action = "Conditions look more favourable in this simulation. Prepare land and use certified seed.";
  } else if (score >= 0) {
    status = "CAUTION";
    action = "Plant cautiously. Check local rainfall, soil moisture and advice from your extension worker before sowing.";
  } else {
    status = "HIGH WATER RISK";
    action = "Delay water-demanding planting if possible, conserve water, or consider a lower-water crop.";
  }

  return [
    `${crop.name}: ${status}.`,
    `${region.name}: ${region.note}`,
    `Water access: ${water === "1" ? "Reliable" : water === "2" ? "Seasonal" : "Limited"}.`,
    action,
    crop.advice,
    "Demo estimate only; not a live forecast. Ask an extension worker before planting."
  ].join(" ");
}

function handleUssd({ text = "", phoneNumber = "" } = {}) {
  const parts = String(text).split("*").filter((_, i, a) => !(a.length === 1 && a[0] === ""));
  if (!text) {
    return response("AquaResilience Farmer\n1. Check crop planting\n2. Water preparedness");
  }

  if (parts[0] === "1") {
    if (parts.length === 1) {
      return response("Select your region:\n1. Central\n2. Eastern\n3. Northern\n4. Western");
    }
    const region = REGIONS[parts[1]];
    if (!region) return response("Invalid region. Dial again and choose 1-4.", true);

    if (parts.length === 2) {
      return response("Which crop do you want to plant?\n1. Maize\n2. Beans\n3. Cassava\n4. Sorghum\n5. Groundnuts\n6. Rice");
    }
    const crop = CROPS[parts[2]];
    if (!crop) return response("Invalid crop. Dial again and choose 1-6.", true);

    if (parts.length === 3) {
      return response("How reliable is your water access?\n1. Reliable source\n2. Seasonal source\n3. Limited/no source");
    }
    if (!["1", "2", "3"].includes(parts[3])) {
      return response("Invalid answer. Choose 1, 2 or 3.", true);
    }
    return response(evaluate(region, crop, parts[3]), true);
  }

  if (parts[0] === "2") {
    if (parts.length === 1) {
      return response("Water preparedness:\n1. Reliable source\n2. Seasonal source\n3. Limited/no source");
    }
    const tips = {
      "1": "Protect your water point, keep storage clean and monitor supply regularly.",
      "2": "Store water safely, repair leaks and plan use during dry weeks.",
      "3": "Prioritise essential water use, identify a backup source and seek local water support."
    };
    return tips[parts[1]]
      ? response(tips[parts[1]] + " Demo guidance only.", true)
      : response("Invalid choice. Choose 1, 2 or 3.", true);
  }

  return response("Invalid option. Dial again.\n1. Check crop planting\n2. Water preparedness", true);
}

module.exports = { handleUssd, evaluate, REGIONS, CROPS };
