import { BlogTopic, TechArticle } from '../types/store';

export const BLOG_TOPICS: BlogTopic[] = [
  'All Stories',
  'Audio Lab',
  'Optics & Imaging',
  'Chipsets & Laptops',
  'Buying Guides',
];

export const TECH_ARTICLES: TechArticle[] = [
  {
    id: 'closed-back-anc-acoustics',
    slug: 'closed-back-anc-acoustics-2026',
    topic: 'Audio Lab',
    publishedAt: 'December 10, 2026',
    readTime: '6 min read',
    author: {
      name: 'Elena Vance',
      role: 'Senior Acoustic Editor',
    },
    title: 'Why Sub-5ms Fast Fuel & Carbon Drivers Changed Everyday Wireless Headsets',
    deck: 'We measured passive seal, phase coherence, and real-world travel fatigue across studio-tuned wireless headphones from Beats and Sony.',
    coverVariant: 'acoustics',
    keyTakeaways: [
      '40-hour battery ceilings have made overnight charging habits mostly obsolete for weekly commuters.',
      'Passive ear-cup clamp geometry still accounts for 60% of high-frequency isolation above 2 kHz.',
      'USB-C lossless bypass bridges the final gap between Bluetooth convenience and desk-DAC clarity.',
    ],
    sections: [
      {
        heading: 'The Death of Battery Anxiety in Personal Audio',
        paragraphs: [
          'Three years ago, carrying a braided 3.5mm backup cable in your backpack was non-negotiable. Today, low-power wireless silicon like the W1 architecture and adaptive 30mm carbon drivers comfortably push real-world playback between 30 and 44 hours on a single cycle.',
        ],
      },
      {
        heading: 'Acoustic Seal vs. Active Cancellation',
        paragraphs: [
          'Active noise cancellation excels at canceling steady low-frequency rumble below 400 Hz—airplane cabins, HVAC ducts, and rail transit. Yet voices, mechanical keyboards, and café clatter sit higher in the spectrum where cushion density and ear-cup articulation decide whether you hear silence or hiss.',
        ],
      },
      {
        heading: 'Choosing Between Studio Neutral and Energetic Tuning',
        paragraphs: [
          'If your day splits between calls, focus playlists, and rough video edits, look for headphones with dual-mode USB-C audio and physical call controls that remain reliable with gloves or while walking.',
        ],
      },
    ],
    benchmark: {
      label: 'Measured Continuous Playback (50% Volume)',
      deviceA: 'Beats Pro Studio',
      scoreA: 44,
      deviceB: 'Sony WH-1000XM5 (ANC)',
      scoreB: 30,
      unit: 'hours',
    },
    mentionedProductIds: ['beats-solo-2', 'beats-pro-studio', 'sony-xm5-midnight'],
  },
  {
    id: 'stacked-sensors-vs-rangefinders',
    slug: 'stacked-sensors-vs-rangefinders',
    topic: 'Optics & Imaging',
    publishedAt: 'December 04, 2026',
    readTime: '7 min read',
    author: {
      name: 'Marcus Takahashi',
      role: 'Camera Systems Lead',
    },
    title: 'Partially Stacked Full-Frame vs. Tactile Rangefinders: Which Camera Travels Better?',
    deck: 'Comparing 6K N-RAW hybrid workhorses with fixed-lens 40MP street cameras over three weeks of mixed documentary assignments.',
    coverVariant: 'optics',
    keyTakeaways: [
      'Partially stacked sensors slash rolling shutter distortion to nearly imperceptible levels in silent electronic shutter mode.',
      'Fixed 23mm f/2 leaf-shutter bodies still fit in a coat pocket and invite far more candid frames.',
      'In-body stabilization has matured enough to make 1/4-second handheld night exposures routine.',
    ],
    sections: [
      {
        heading: 'Readout Speed Is the Real Resolution Upgrade',
        paragraphs: [
          'Megapixel counts plateaued for everyday editorial work years ago. What actually transforms shooting speed is sensor readout latency—how quickly every row of pixels clears before the next frame begins.',
        ],
      },
      {
        heading: 'Why Mechanical Dials Still Matter',
        paragraphs: [
          'Picking up a camera with dedicated shutter speed and exposure compensation dials changes your cadence before the viewfinder even wakes up. You adjust exposure with muscle memory rather than hunting through nested menus.',
        ],
      },
    ],
    benchmark: {
      label: 'Electronic Shutter Readout Speed (Lower Is Faster)',
      deviceA: 'Nikon Z6 III (Stacked)',
      scoreA: 14,
      deviceB: 'Standard Full-Frame CMOS',
      scoreB: 38,
      unit: 'ms',
    },
    mentionedProductIds: ['nikon-z6-iii', 'fujifilm-x100vi'],
  },
  {
    id: 'fanless-arm-vs-carbon-x86',
    slug: 'fanless-arm-vs-carbon-x86',
    topic: 'Chipsets & Laptops',
    publishedAt: 'November 27, 2026',
    readTime: '5 min read',
    author: {
      name: 'Soren Lindqvist',
      role: 'Hardware Architecture Writer',
    },
    title: 'Sub-Kilogram Ultrabooks and Fanless 3nm Silicon: The 2026 Workstation Shift',
    deck: 'Why silent thermal envelopes and 120Hz anti-glare OLED panels have redefined what counts as a primary travel workstation.',
    coverVariant: 'silicon',
    keyTakeaways: [
      'A 980g carbon-fiber chassis changes how often you bring a full keyboard on short trips.',
      '16GB to 32GB unified memory bandwidth keeps local LLM assistants and multi-tab builds fluid without thermal throttling.',
      'High-nit displays (500+ nits) are essential if you regularly work near sunlit windows.',
    ],
    sections: [
      {
        heading: 'Silence as a Feature',
        paragraphs: [
          'Once you spend a month compiling projects or editing multi-track audio on a completely fanless laptop, hearing a thermal spin-up during a quiet morning coffee feels surprisingly jarring.',
        ],
      },
      {
        heading: 'Keyboard Travel vs. Chassis Thickness',
        paragraphs: [
          'Sub-12mm enclosures force ruthless compromises. Only two design teams have managed to preserve crisp key actuation while keeping total pack weight under 1.5 kilograms.',
        ],
      },
    ],
    benchmark: {
      label: 'Web & Video Mixed Battery Endurance',
      deviceA: 'MacBook Air 15" M4',
      scoreA: 18,
      deviceB: 'ThinkPad X1 Carbon G13',
      scoreB: 16,
      unit: 'hours',
    },
    mentionedProductIds: ['macbook-air-m4', 'thinkpad-x1-carbon'],
  },
  {
    id: 'minimal-carry-ecosystem',
    slug: 'minimal-carry-ecosystem-guide',
    topic: 'Buying Guides',
    publishedAt: 'November 18, 2026',
    readTime: '4 min read',
    author: {
      name: 'Nadia Patel',
      role: 'Consumer Tech Editor',
    },
    title: 'The Four-Device Carry: Building a Cohesive USB-C Tech Kit That Fits One Sling',
    deck: 'How to pair a clean flagship phone, titanium expedition watch, compact headphones, and single 65W GaN brick without dongle clutter.',
    coverVariant: 'desk-ecosystem',
    keyTakeaways: [
      'Standardizing every portable gadget around USB-C PD removes three redundant cables from your bag.',
      'Dual-frequency L1+L5 GPS watches extend phone battery life on long city or trail days.',
      'Spatial desktop speakers now double as low-latency studio monitors over Wi-Fi 6.',
    ],
    sections: [
      {
        heading: 'Auditing Every Gram in Your Daily Bag',
        paragraphs: [
          'The best tech kit is the one you barely notice carrying. Rather than packing overlapping devices, pick hardware with clean interoperability—shared USB-C power profiles, multipoint Bluetooth handoff, and scratch-resistant matte finishes that age gracefully.',
        ],
      },
      {
        heading: 'Designing a Calm Home Desk Return',
        paragraphs: [
          'When you return to your desk, docking one Thunderbolt cable while a room-tuned spatial speaker anchors your focus environment turns a compact apartment corner into a genuine studio.',
        ],
      },
    ],
    mentionedProductIds: ['nothing-phone-3', 'apple-watch-ultra-2', 'sonos-era-300', 'beats-solo-2'],
  },
];
