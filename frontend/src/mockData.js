// Realistic mock data for demo / screenshot mode.
// Only imported when VITE_DEMO=true — never ships in a production build
// unless that env var is explicitly set.

const now = new Date();
function daysAgo(d) {
  return new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();
}

export const mockConfig = { org: 'acme-corp' };

export const mockBillingSummary = {
  seat_breakdown: {
    total: 47,
    added_this_cycle: 3,
    pending_invitation: 1,
    pending_cancellation: 0,
    active_this_cycle: 41,
    inactive_this_cycle: 6,
  },
  seat_management_setting: 'assign_selected',
  public_code_suggestions: 'block',
};

// 35,000 credits used in 7 days → projected ~150,000 vs allowance 141,000
// → triggers the "projected exceeds allowance" warning
export const mockAiCredits = {
  timePeriod: { year: now.getFullYear(), month: now.getMonth() + 1 },
  organization: 'acme-corp',
  usageItems: [
    {
      product: 'Copilot', sku: 'Copilot AI Credits', model: 'GPT-4.1',
      unitType: 'credits', pricePerUnit: 0.01,
      grossQuantity: 14200, grossAmount: 142,
      discountQuantity: 0,  discountAmount: 0,
      netQuantity: 14200,   netAmount: 142,
    },
    {
      product: 'Copilot', sku: 'Copilot AI Credits', model: 'Claude Sonnet 4.5',
      unitType: 'credits', pricePerUnit: 0.01,
      grossQuantity: 9800, grossAmount: 98,
      discountQuantity: 0, discountAmount: 0,
      netQuantity: 9800,   netAmount: 98,
    },
    {
      product: 'Copilot', sku: 'Copilot AI Credits', model: 'GPT-4o',
      unitType: 'credits', pricePerUnit: 0.01,
      grossQuantity: 6500, grossAmount: 65,
      discountQuantity: 0, discountAmount: 0,
      netQuantity: 6500,   netAmount: 65,
    },
    {
      product: 'Copilot', sku: 'Copilot AI Credits', model: 'o3-mini',
      unitType: 'credits', pricePerUnit: 0.01,
      grossQuantity: 3200, grossAmount: 32,
      discountQuantity: 0, discountAmount: 0,
      netQuantity: 3200,   netAmount: 32,
    },
    {
      product: 'Copilot', sku: 'Copilot AI Credits', model: 'Gemini 2.5 Pro',
      unitType: 'credits', pricePerUnit: 0.01,
      grossQuantity: 1300, grossAmount: 13,
      discountQuantity: 0, discountAmount: 0,
      netQuantity: 1300,   netAmount: 13,
    },
  ],
};

// Includes Actions spend from Copilot Code Review — the point of the rollup widget
export const mockSkuRollup = {
  usageItems: [
    {
      product: 'Copilot', sku: 'Copilot AI Credits',
      unitType: 'credits', grossQuantity: 35000, netAmount: 350,
    },
    {
      product: 'Actions', sku: 'Compute - Ubuntu 2-core',
      unitType: 'minutes', grossQuantity: 1850, netAmount: 18.50,
    },
    {
      product: 'Packages', sku: 'Data Transfer Out',
      unitType: 'GB', grossQuantity: 42.1, netAmount: 4.21,
    },
  ],
};

function seat(login, avatarId, daysAgoN, editor = 'vscode/1.89.0/copilot/1.220.0') {
  return {
    created_at: daysAgo(90),
    updated_at: daysAgo(1),
    pending_cancellation_date: null,
    last_activity_at: daysAgoN !== null ? daysAgo(daysAgoN) : null,
    last_activity_editor: daysAgoN !== null ? editor : null,
    assignee: {
      login,
      avatar_url: `https://avatars.githubusercontent.com/u/${avatarId}?v=4`,
    },
  };
}

export const mockSeats = {
  total_seats: 47,
  seats: [
    seat('alice.chen',         1,  0),
    seat('bob.martinez',       2,  1),
    seat('carol.okonkwo',      3,  0),
    seat('david.kim',          4,  2),
    seat('eve.nakamura',       5,  0),
    seat('frank.patel',        6,  3,  'jetbrains/2024.1/copilot/1.5.5'),
    seat('grace.liu',          7,  1),
    seat('henry.silva',        8,  0),
    seat('iris.johnson',       9,  4),
    seat('jack.anderson',      10, 2),
    seat('kate.williams',      11, 0),
    seat('liam.brown',         12, 5),
    seat('mia.jones',          13, 1),
    seat('noah.garcia',        14, 0),
    seat('olivia.rodriguez',   15, 3,  'neovim/0.10.0/copilot/1.18.0'),
    seat('peter.wilson',       16, 7),
    seat('quinn.taylor',       17, 2),
    seat('rosa.thomas',        18, 0),
    seat('sam.jackson',        19, 6),
    seat('tina.white',         20, 1),
    seat('uma.harris',         21, 14, 'vscode/1.89.0/copilot/1.220.0'),
    seat('victor.martin',      22, 0),
    seat('wendy.lee',          23, 22),
    seat('xavier.walker',      24, 3),
    seat('yuki.hall',          25, 0),
    seat('zara.allen',         26, 8),
    seat('aaron.young',        27, 1),
    seat('bella.hernandez',    28, 0),
    seat('carlos.king',        29, 19),
    seat('diana.wright',       30, 5),
    seat('ethan.lopez',        31, 0),
    seat('fiona.scott',        32, 2),
    seat('george.green',       33, 12),
    seat('hana.adams',         34, 0),
    seat('ivan.baker',         35, 1),
    seat('julia.gonzalez',     36, 28),
    seat('kevin.nelson',       37, 0),
    // Inactive / stale seats — cost cleanup candidates
    seat('legacy.userA',       38, 45),
    seat('legacy.userB',       39, 62),
    seat('offboarded.dev',     40, null),
    seat('old.contractor',     41, 91),
    seat('temp.worker',        42, 38),
    seat('unused.license',     43, 33),
    // Remaining seats
    seat('dev.alpha',          44, 0),
    seat('dev.beta',           45, 3),
    seat('dev.gamma',          46, 1),
    seat('dev.delta',          47, 5),
  ],
};

export const mockHistorical = {
  timePeriod: { year: 2025, month: 12 },
  organization: 'acme-corp',
  usageItems: [
    { product: 'Copilot', sku: 'Premium Requests', model: 'GPT-4', unitType: 'requests', pricePerUnit: 0.04, grossQuantity: 8200, grossAmount: 328, discountQuantity: 0, discountAmount: 0, netQuantity: 8200, netAmount: 328 },
    { product: 'Copilot', sku: 'Premium Requests', model: 'Claude 3.5 Sonnet', unitType: 'requests', pricePerUnit: 0.04, grossQuantity: 5100, grossAmount: 204, discountQuantity: 0, discountAmount: 0, netQuantity: 5100, netAmount: 204 },
  ],
};
