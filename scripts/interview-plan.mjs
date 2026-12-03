#!/usr/bin/env node
import process from "node:process";

const BASE_DIMENSIONS = [
  {
    id: "business_model",
    question: "How does the business make money today, and which revenue stream matters most?",
    why: "The website should support the real business model, not a generic brochure assumption."
  },
  {
    id: "products_services",
    question: "What are the main products or services, and which ones should the website prioritize?",
    why: "The offer determines navigation, page structure, and the primary call to action."
  },
  {
    id: "unique_selling_proposition",
    question: "What do customers say makes this business different from the alternatives they consider?",
    why: "Positioning must come from evidence, not from a slogan invented during design."
  },
  {
    id: "target_audience",
    question: "Who is the main customer the business wants more of, and what do they need?",
    why: "Audience determines message hierarchy, proof, and conversion paths."
  },
  {
    id: "customer_problems",
    question: "What problem or hesitation brings customers to the business?",
    why: "The site must answer the real objection before asking for action."
  },
  {
    id: "market_positioning",
    question: "Who are the main alternatives or competitors, and how does the business compare?",
    why: "Positioning is relative; it cannot be assessed in isolation."
  },
  {
    id: "brand_perception",
    question: "How do customers describe the business today, and how should they describe it after the website?",
    why: "The gap between current and desired perception shapes brand and content decisions."
  },
  {
    id: "website_objectives",
    question: "What should the website achieve in the next six to twelve months?",
    why: "Objectives define success and prevent the site from becoming a decorative brochure."
  },
  {
    id: "primary_conversion",
    question: "What is the single most important action a visitor should take?",
    why: "One primary conversion keeps the interface and content focused."
  },
  {
    id: "functional_requirements",
    question: "Which functions are genuinely required, such as booking, ordering, payments, or a blog?",
    why: "Features must be justified by the business, not added by habit."
  }
];

const PLAYBOOKS = {
  cafe: {
    label: "café or coffee shop",
    probes: [
      {
        id: "atmosphere",
        question: "What atmosphere or experience should a first-time visitor expect?",
        why: "Cafés sell a place and a feeling as much as a product."
      },
      {
        id: "menu",
        question: "What belongs on the menu, and how often does it change?",
        why: "Menu freshness and structure determine whether the site needs a managed menu."
      },
      {
        id: "dine_in",
        question: "Is the priority dine-in, takeaway, or both?",
        why: "The primary conversion differs between a seat, a pickup order, and a walk-in."
      },
      {
        id: "location",
        question: "How do customers find the location, and what nearby context helps them?",
        why: "Local discovery and directions are usually central for a café."
      }
    ]
  },
  restaurant: {
    label: "restaurant",
    probes: [
      {
        id: "menu_categories",
        question: "How is the menu organized, and which categories are the signature offer?",
        why: "Menu structure drives navigation and the hierarchy of the food offer."
      },
      {
        id: "ordering",
        question: "Do customers order online, by phone, or only at the table?",
        why: "Ordering determines whether the site needs a transactional path."
      },
      {
        id: "reservations",
        question: "Are reservations required, recommended, or not offered?",
        why: "Reservation behaviour changes the primary call to action and trust signals."
      },
      {
        id: "delivery",
        question: "Is delivery offered directly or through third-party platforms?",
        why: "Delivery affects content, links, fees, and operational expectations."
      }
    ]
  },
  clinic: {
    label: "clinic or healthcare practice",
    probes: [
      {
        id: "services",
        question: "Which treatments or services are offered, and which are the priority services?",
        why: "Patients need to confirm the clinic actually provides the care they need."
      },
      {
        id: "doctors",
        question: "Which practitioners, qualifications, and specialities should be shown?",
        why: "Credentials and named practitioners are core trust signals in healthcare."
      },
      {
        id: "trust_signals",
        question: "Which licences, certifications, patient policies, or safety signals can be shown truthfully?",
        why: "Healthcare decisions depend on credibility and clear patient protection."
      },
      {
        id: "appointment_booking",
        question: "Should patients book directly, request an appointment, or contact the clinic first?",
        why: "The booking model determines the primary conversion and privacy requirements."
      }
    ]
  },
  retail: {
    label: "retail or product business",
    probes: [
      {
        id: "product_catalog",
        question: "How many products are there, and how often does the catalogue change?",
        why: "Catalogue size and churn decide whether a simple site or an e-commerce system is justified."
      },
      {
        id: "availability",
        question: "Do customers need live stock, variants, or pricing on the site?",
        why: "Availability expectations affect the commerce and content requirements."
      },
      {
        id: "shipping",
        question: "How are shipping, pickup, and delivery handled?",
        why: "Fulfilment rules are part of the conversion promise."
      },
      {
        id: "returns",
        question: "What return, exchange, or warranty policy applies?",
        why: "Customers need the policy before they trust a purchase."
      }
    ]
  },
  service: {
    label: "professional or local service business",
    probes: [
      {
        id: "service_process",
        question: "What happens from first enquiry to completed job?",
        why: "The site should mirror the real sales and delivery process."
      },
      {
        id: "credentials",
        question: "Which qualifications, licences, insurance, or guarantees can be shown?",
        why: "Service buyers need credible proof before making contact."
      },
      {
        id: "service_area",
        question: "Which areas are served, and are there travel or eligibility limits?",
        why: "Coverage determines whether a lead is relevant."
      },
      {
        id: "enquiry_booking",
        question: "Should enquiries arrive as a form, a call, a message, or a booked consultation?",
        why: "The enquiry path must match how the business can respond."
      }
    ]
  },
  generic: {
    label: "general business",
    probes: []
  }
};

const ALIASES = {
  cafe: "cafe",
  "café": "cafe",
  coffee: "cafe",
  "coffee-shop": "cafe",
  restaurant: "restaurant",
  restoran: "restaurant",
  "rumah-makan": "restaurant",
  clinic: "clinic",
  klinik: "clinic",
  healthcare: "clinic",
  "dental-clinic": "clinic",
  retail: "retail",
  shop: "retail",
  store: "retail",
  toko: "retail",
  service: "service",
  services: "service",
  consultant: "service",
  agency: "service",
  salon: "service",
  generic: "generic",
  other: "generic"
};

function usage() {
  console.error(`Usage:
  node scripts/interview-plan.mjs --category <category> [--known id,id,...] [--format next|plan]

Categories: cafe, restaurant, clinic, retail, service, generic.
--known lists dimensions already answered so they are not asked again.
--format next (default) prints the next question; plan prints the full remaining plan as JSON.`);
}

function parseArgs(argv) {
  const options = { category: "generic", known: [], format: "next" };
  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value === "--help" || value === "-h") {
      usage();
      process.exit(0);
    }
    const next = argv[i + 1];
    if (value === "--category" && next) {
      options.category = next;
      i += 1;
    } else if (value === "--known" && next) {
      options.known = next.split(",").map((item) => item.trim()).filter(Boolean);
      i += 1;
    } else if (value === "--format" && next) {
      options.format = next;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${value}`);
    }
  }
  return options;
}

function normalizeCategory(value) {
  const key = String(value).toLowerCase().trim().replace(/\s+/g, "-");
  return ALIASES[key] ?? (PLAYBOOKS[key] ? key : "generic");
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const category = normalizeCategory(options.category);
  const playbook = PLAYBOOKS[category];
  const known = new Set(options.known);
  const remainingBase = BASE_DIMENSIONS.filter((dimension) => !known.has(dimension.id));
  const categorySpecific = playbook.probes.filter((probe) => !known.has(probe.id));
  const plan = [...remainingBase, ...categorySpecific];

  if (options.format === "plan") {
    console.log(
      JSON.stringify(
        {
          category,
          label: playbook.label,
          known: [...known],
          remaining: plan,
          note:
            plan.length === 0
              ? "All planned dimensions are covered. Ask a follow-up only if an answer is ambiguous."
              : "Adapt this plan to the conversation. Skip irrelevant items and follow up when an answer is vague."
        },
        null,
        2
      )
    );
    return;
  }

  if (plan.length === 0) {
    console.log("All planned dimensions are covered. Ask a follow-up only if an answer is ambiguous.");
    return;
  }
  const next = plan[0];
  console.log(next.question);
  console.log(`Why: ${next.why}`);
  console.log(`Dimension: ${next.id} (${playbook.label})`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
