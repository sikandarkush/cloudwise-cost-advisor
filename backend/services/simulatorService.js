const CONFIG = require("../config/config");
const { calculateRequiredInstances } = require("./calculatorService");

// Default 24-hour realistic web traffic profile (RPS from 12 AM to 11 PM)
const DEFAULT_HOURLY_TRAFFIC = [
  40, 30, 25, 20, 25, 45,     // 00:00 - 05:00 (Night low)
  80, 140, 210, 260, 290, 310,// 06:00 - 11:00 (Morning surge)
  340, 320, 280, 270, 290, 330,// 12:00 - 17:00 (Afternoon peak)
  380, 410, 360, 250, 150, 80 // 18:00 - 23:00 (Evening spike & cool down)
];

/**
 * Simulates 24-hour traffic comparing Static Peak Provisioning vs Auto-Scaling (with 1-hr delay)
 */
function simulate24HourScaling({
  hourlyTraffic = DEFAULT_HOURLY_TRAFFIC,
  vmTierKey = "MEDIUM",
}) {
  const selectedTier = CONFIG.VM_TIERS[vmTierKey] || CONFIG.VM_TIERS.MEDIUM;
  const rawCap = selectedTier.capacityRps;
  const effectiveCap = rawCap * CONFIG.TARGET_UTILISATION; // 70% threshold
  const hourlyRate = selectedTier.hourlyRate;

  // Ensure exactly 24 hours
  const traffic =
    Array.isArray(hourlyTraffic) && hourlyTraffic.length === 24
      ? hourlyTraffic
      : DEFAULT_HOURLY_TRAFFIC;

  // 1. Static Provisioning (Sized for the highest hour of the day)
  const maxRps = Math.max(...traffic);
  const staticInstances = calculateRequiredInstances(maxRps, rawCap);
  const staticHourlyCost = staticInstances * hourlyRate;
  const staticTotal24hCost = staticHourlyCost * 24;

  // 2. Dynamic Auto-Scaling (With 1-hour scale-up delay)
  let autoScaleTotal24hCost = 0;
  let slaBreachHours = 0;
  let currentRunningInstances = calculateRequiredInstances(traffic[0], rawCap);

  const timeline = traffic.map((rps, hour) => {
    const targetInstances = calculateRequiredInstances(rps, rawCap);

    // Apply 1-hour scale-up delay:
    // If target > currentRunning, new instances won't be ready until next hour.
    // Scale-down happens immediately at the start of the hour.
    const activeInstancesThisHour =
      targetInstances > currentRunningInstances
        ? currentRunningInstances
        : targetInstances;

    const maxSafeCapacity = activeInstancesThisHour * effectiveCap;
    const hardLimitCapacity = activeInstancesThisHour * rawCap;

    // SLA breach occurs if traffic exceeds hard raw capacity of active VMs
    const isSlaBreach = rps > hardLimitCapacity;
    if (isSlaBreach) {
      slaBreachHours += 1;
    }

    const hourAutoCost = activeInstancesThisHour * hourlyRate;
    autoScaleTotal24hCost += hourAutoCost;

    const utilizationPercent = Math.min(
      100,
      Math.round((rps / hardLimitCapacity) * 100)
    );

    const record = {
      hour: `${String(hour).padStart(2, "0")}:00`,
      rps,
      staticInstances,
      autoInstances: activeInstancesThisHour,
      targetInstances,
      staticCost: staticHourlyCost,
      autoCost: hourAutoCost,
      utilizationPercent,
      isSlaBreach,
    };

    // After 1 hour passes, scale-up completes for the next hour
    currentRunningInstances = targetInstances;

    return record;
  });

  const dailySavings = staticTotal24hCost - autoScaleTotal24hCost;
  const monthlyProjectedSavings = dailySavings * 30;
  const savingsPercentage =
    staticTotal24hCost > 0
      ? Math.round((dailySavings / staticTotal24hCost) * 100)
      : 0;

  return {
    vmTierUsed: selectedTier.name,
    summary: {
      peakRps: maxRps,
      staticInstances,
      staticTotal24hCost,
      autoScaleTotal24hCost,
      dailySavings,
      monthlyProjectedSavings,
      savingsPercentage,
      slaBreachHours,
      scaleUpDelayHours: CONFIG.SCALE_UP_DELAY_HOURS,
    },
    timeline,
  };
}

module.exports = {
  DEFAULT_HOURLY_TRAFFIC,
  simulate24HourScaling,
};

