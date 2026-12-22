import type { VehicleCategory } from '../types/booking';

export const FLEET_CATEGORIES: VehicleCategory[] = [
  {
    id: 'saloon',
    name: 'Saloon',
    shortLabel: 'Standard Saloon',
    maxPassengers: 4,
    maxSuitcases: 2,
    maxHandLuggage: 2,
    idealFor: 'Solo travellers, couples, and business trips',
    description:
      'A practical, economical four-door car from the GO CAB UK fleet. Best suited for light-to-moderate luggage on direct airport transfers and everyday UK trips.',
    exampleModels: 'Typical UK category: Toyota Corolla, Skoda Octavia, or similar',
    imageSrc: '/src/assets/images/fleet_saloon_1797707585281.jpg',
    imageWebpSrc: '/src/assets/images/fleet_saloon_1797707585281.webp',
    imageAlt: 'Silver saloon private hire car shown on a clean light grey background',
  },
  {
    id: 'estate',
    name: 'Estate',
    shortLabel: 'Estate Car',
    maxPassengers: 4,
    maxSuitcases: 4,
    maxHandLuggage: 2,
    idealFor: 'Passengers with extra suitcases, prams, or bulky bags',
    description:
      'Offers the same seating capacity as a saloon with an extended rear boot for additional checked luggage, folding pushchairs, or long-stay holiday packing.',
    exampleModels: 'Typical UK category: Skoda Octavia Estate, Ford Focus Estate, or similar',
    imageSrc: '/src/assets/images/fleet_estate_1797707585079.jpg',
    imageWebpSrc: '/src/assets/images/fleet_estate_1797707585079.webp',
    imageAlt: 'Slate grey estate car with rear boot space suitable for airport luggage',
  },
  {
    id: 'mpv-6',
    name: 'MPV 6 Seater',
    shortLabel: 'MPV (6 Passengers)',
    maxPassengers: 6,
    maxSuitcases: 4,
    maxHandLuggage: 4,
    idealFor: 'Small families and airport groups travelling together',
    description:
      'A flexible multi-purpose vehicle providing extra headroom and seating for up to six passengers. Let us know exact suitcase counts so we match the right boot configuration.',
    exampleModels: 'Typical UK category: Volkswagen Sharan, SEAT Alhambra, or similar',
    imageSrc: '/src/assets/images/fleet_mpv6_1797707585795.jpg',
    imageWebpSrc: '/src/assets/images/fleet_mpv6_1797707585795.webp',
    imageAlt: 'Dark navy blue 6-seater MPV people carrier for family transfers',
  },
  {
    id: 'mpv-7',
    name: 'MPV 7 Seater',
    shortLabel: 'MPV (7 Passengers)',
    maxPassengers: 7,
    maxSuitcases: 5,
    maxHandLuggage: 4,
    idealFor: 'Larger families and multi-bag airport journeys',
    description:
      'Designed to keep a family or small party in one vehicle rather than splitting across two cars. Luggage space varies when all seven seats are occupied.',
    exampleModels: 'Typical UK category: Ford Galaxy, Mercedes V-Class (standard class), or similar',
    imageSrc: '/src/assets/images/fleet_mpv7_1797707585476.jpg',
    imageWebpSrc: '/src/assets/images/fleet_mpv7_1797707585476.webp',
    imageAlt: 'Silver 7-seater MPV people carrier for group airport transfers',
  },
  {
    id: 'mpv-8',
    name: 'MPV 8 Seater',
    shortLabel: 'MPV / Minibus (8 Passengers)',
    maxPassengers: 8,
    maxSuitcases: 8,
    maxHandLuggage: 8,
    idealFor: 'Group holidays, sports bags, and event travel',
    description:
      'Our largest standard vehicle category for up to eight passengers plus full holiday luggage. Availability is confirmed manually across our own fleet for your pickup region and date.',
    exampleModels: 'Typical UK category: Volkswagen Transporter Shuttle, Ford Tourneo Custom, or similar',
    imageSrc: '/src/assets/images/fleet_mpv8_1797707586664.jpg',
    imageWebpSrc: '/src/assets/images/fleet_mpv8_1797707586664.webp',
    imageAlt: 'White 8-seater passenger transfer minibus van for group travel',
  },
];

export const getVehicleLabel = (id: string): string => {
  if (id === 'recommend') return 'Recommend the right vehicle';
  return FLEET_CATEGORIES.find((v) => v.id === id)?.name ?? 'Saloon';
};
