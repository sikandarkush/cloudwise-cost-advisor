// Central configuration for CloudWise Cost & Recommendation Engine
const CLOUD_CONFIG = {
  // System & Scaling Constraints
  TARGET_UTILISATION: 0.70, // 70% safe utilisation threshold
  MIN_INSTANCES: 1,
  SCALE_UP_DELAY_HOURS: 1,
  HOURS_PER_MONTH: 720, // 30 days * 24 hours

  // Storage & Network Rates (INR)
  STORAGE_RATE_PER_GB: 2,   // ₹2 / GB-month
  TRANSFER_RATE_PER_GB: 5,  // ₹5 / GB

  // IaaS Virtual Machine Rate Card
  VM_TIERS: {
    SMALL: {
      name: "Small",
      capacityRps: 100,
      hourlyRate: 4, // ₹4 / hour
    },
    MEDIUM: {
      name: "Medium",
      capacityRps: 200,
      hourlyRate: 8, // ₹8 / hour
    },
    LARGE: {
      name: "Large",
      capacityRps: 400,
      hourlyRate: 16, // ₹16 / hour
    },
  },

  // Discount & Managed Service Rates
  RESERVED_IAAS_DISCOUNT: 0.40, // 40% discount on On-Demand IaaS compute
  PAAS_HOURLY_RATE: 6,          // ₹6 / hour per instance
  PAAS_CAPACITY_RPS: 150,       // Effective baseline capacity per PaaS unit
  SAAS_PER_USER_MONTHLY: 150,   // ₹150 / user / month
};

module.exports = CLOUD_CONFIG;
