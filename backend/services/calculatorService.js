const CONFIG = require("../config/config");

/**
 * Calculates required instances for a given RPS and raw capacity
 * applying the 70% target utilisation rule.
 */
function calculateRequiredInstances(rps, rawCapacity) {
  if (!rps || rps <= 0) return CONFIG.MIN_INSTANCES;
  const effectiveCapacity = rawCapacity * CONFIG.TARGET_UTILISATION;
  const needed = Math.ceil(rps / effectiveCapacity);
  return Math.max(CONFIG.MIN_INSTANCES, needed);
}

/**
 * Finds the cheapest VM tier (Small, Medium, Large) for a given RPS
 */
function findOptimalVMTier(rps) {
  const tiers = Object.values(CONFIG.VM_TIERS);
  let bestOption = null;

  for (const tier of tiers) {
    const instances = calculateRequiredInstances(rps, tier.capacityRps);
    const hourlyCost = instances * tier.hourlyRate;
    const monthlyComputeCost = hourlyCost * CONFIG.HOURS_PER_MONTH;

    if (!bestOption || monthlyComputeCost < bestOption.monthlyComputeCost) {
      bestOption = {
        tierName: tier.name,
        rawCapacityPerVm: tier.capacityRps,
        effectiveCapacityPerVm: tier.capacityRps * CONFIG.TARGET_UTILISATION,
        hourlyRatePerVm: tier.hourlyRate,
        instancesRequired: instances,
        totalHourlyCost: hourlyCost,
        monthlyComputeCost,
      };
    }
  }

  return bestOption;
}

/**
 * Main Cost Calculator & Recommendation Engine
 */
function analyzeWorkload(input) {
  const {
    users = 100,
    peakRps = 120,
    avgRps = 60,
    storageGb = 50,
    transferGb = 100,
    trafficPattern = "steady", // "steady" | "spiky" | "growing"
    customizationNeeded = true,
    hasDevOpsTeam = false,
  } = input;

  // 1. Common Base Infrastructure Cost (Storage + Data Transfer)
  const storageCost = storageGb * CONFIG.STORAGE_RATE_PER_GB;
  const transferCost = transferGb * CONFIG.TRANSFER_RATE_PER_GB;
  const baseInfraCost = storageCost + transferCost;

  // 2. Compute Costs across all 5 Cloud Models
  const peakVM = findOptimalVMTier(peakRps);
  const avgVM = findOptimalVMTier(avgRps);

  // Option 1: IaaS On-Demand (Sized for Peak)
  const iaasOnDemandTotal = peakVM.monthlyComputeCost + baseInfraCost;

  // Option 2: IaaS Reserved (40% discount on Peak Compute)
  const reservedCompute =
    peakVM.monthlyComputeCost * (1 - CONFIG.RESERVED_IAAS_DISCOUNT);
  const iaasReservedTotal = reservedCompute + baseInfraCost;

  // Option 3: IaaS Auto-Scaled (Sized for Average + 15% scaling overhead buffer)
  const autoScaleCompute = Math.round(avgVM.monthlyComputeCost * 1.15);
  const iaasAutoScaleTotal = autoScaleCompute + baseInfraCost;

  // Option 4: PaaS (Managed Platform)
  const paasInstances = calculateRequiredInstances(
    peakRps,
    CONFIG.PAAS_CAPACITY_RPS
  );
  const paasCompute =
    paasInstances * CONFIG.PAAS_HOURLY_RATE * CONFIG.HOURS_PER_MONTH;
  const paasTotal = paasCompute + baseInfraCost;

  // Option 5: SaaS (Per-user licensing; includes standard storage/transfer)
  const saasTotal = users * CONFIG.SAAS_PER_USER_MONTHLY;

  const costComparison = [
    {
      id: "iaas_ondemand",
      name: "IaaS (On-Demand)",
      computeCost: peakVM.monthlyComputeCost,
      baseInfraCost,
      totalMonthlyCost: iaasOnDemandTotal,
      details: `${peakVM.instancesRequired}x ${peakVM.tierName} VM (Peak sized)`,
    },
    {
      id: "iaas_reserved",
      name: "IaaS (Reserved 1-Yr)",
      computeCost: Math.round(reservedCompute),
      baseInfraCost,
      totalMonthlyCost: Math.round(iaasReservedTotal),
      details: `${peakVM.instancesRequired}x ${peakVM.tierName} VM (40% off compute)`,
    },
    {
      id: "iaas_autoscale",
      name: "IaaS (Auto-Scaled)",
      computeCost: autoScaleCompute,
      baseInfraCost,
      totalMonthlyCost: iaasAutoScaleTotal,
      details: `Avg ${avgVM.instancesRequired}x ${avgVM.tierName} VM (Dynamic)`,
    },
    {
      id: "paas",
      name: "PaaS (Managed)",
      computeCost: paasCompute,
      baseInfraCost,
      totalMonthlyCost: paasTotal,
      details: `${paasInstances}x Managed App Units`,
    },
    {
      id: "saas",
      name: "SaaS (Per-User)",
      computeCost: saasTotal,
      baseInfraCost: 0,
      totalMonthlyCost: saasTotal,
      details: `${users} users @ ₹${CONFIG.SAAS_PER_USER_MONTHLY}/user`,
    },
  ];

  // Sort options to find the cheapest one
  const sortedOptions = [...costComparison].sort(
    (a, b) => a.totalMonthlyCost - b.totalMonthlyCost
  );
  const cheapestOption = sortedOptions[0];

  // 3. Explainable Recommendation Logic
  let recommendedServiceModel = "PaaS";
  let recommendedPricingModel = "Pay-As-You-Go";
  const reasons = [];

  if (!customizationNeeded && saasTotal <= paasTotal) {
    recommendedServiceModel = "SaaS";
    recommendedPricingModel = "Per-User Subscription";
    reasons.push("No custom code or OS-level control is required.");
    reasons.push(
      `SaaS is the most economical at ₹${saasTotal.toLocaleString()}/month for ${users} users.`
    );
  } else if (!hasDevOpsTeam && peakRps <= 500) {
    recommendedServiceModel = "PaaS";
    recommendedPricingModel = "Managed Auto-Scale";
    reasons.push(
      "Lack of a dedicated DevOps team makes server patching and VM management risky."
    );
    reasons.push(
      "PaaS automates runtime scaling while supporting custom application logic."
    );
  } else {
    recommendedServiceModel = "IaaS";
    if (trafficPattern === "steady") {
      recommendedPricingModel = "Reserved Instances (40% Savings)";
      reasons.push(
        "Traffic is predictable/steady, making Reserved IaaS ideal for a 40% compute discount."
      );
    } else {
      recommendedPricingModel = "Auto-Scaling Group";
      reasons.push(
        "Spiky/variable traffic benefits from Auto-Scaled IaaS to avoid paying for idle peak capacity."
      );
    }
    reasons.push(
      `Optimal VM size selected: ${peakVM.tierName} (${peakVM.rawCapacityPerVm} RPS raw / ${peakVM.effectiveCapacityPerVm} RPS @ 70% target).`
    );
  }

  return {
    summary: {
      recommendedServiceModel,
      recommendedPricingModel,
      cheapestOption: cheapestOption.name,
      cheapestMonthlyCost: cheapestOption.totalMonthlyCost,
      potentialMonthlySavings:
        iaasOnDemandTotal - cheapestOption.totalMonthlyCost,
      reasons,
    },
    breakdown: {
      storageCost,
      transferCost,
      baseInfraCost,
      optimalVMTier: peakVM,
    },
    costComparison,
  };
}

module.exports = {
  calculateRequiredInstances,
  findOptimalVMTier,
  analyzeWorkload,
};
