export const SITE_DOMAIN = 'https://gocabuk.co.uk';
export const DEFAULT_OG_IMAGE = `${SITE_DOMAIN}/src/assets/images/hero_uk_transfer_1797707585356.jpg`;

export const SITE_CONFIG = {
  brandName: 'GO CAB UK',
  domain: SITE_DOMAIN,
  tagline: 'Affordable Rides. Across the UK.',
  heroImage: '/src/assets/images/hero_uk_transfer_1797707585356.jpg',
  heroImageWebp: '/src/assets/images/hero_uk_transfer_1200.webp',
  heroImageWebpMobile: '/src/assets/images/hero_uk_transfer_720.webp',
  heroImageWebpSmall: '/src/assets/images/hero_uk_transfer_480.webp',
  heroImageAvif: '/src/assets/images/hero_uk_transfer_1200.avif',
  heroImageAvifMobile: '/src/assets/images/hero_uk_transfer_720.avif',
  heroImageAvifSmall: '/src/assets/images/hero_uk_transfer_480.avif',
  heroImageAlt:
    'Dark blue private hire saloon parked outside a modern UK airport terminal arrivals area',
  defaultOgImage: DEFAULT_OG_IMAGE,
  defaultOgImageAlt:
    'Dark blue private hire saloon parked outside a modern UK airport terminal arrivals area',
  contactPlaceholders: {
    email: 'booking@gocabuk.co.uk',
    corporateEmail: 'booking@gocabuk.co.uk',
    phoneNotice: 'UK contact telephone number to be added before launch',
    addressNotice: 'Registered UK business address to be published prior to launch',
    hoursNotice: 'Booking enquiries reviewed manually during published launch hours',
  },
  navLinks: [
    { label: 'Home', path: '/' },
    { label: 'Airport Transfers', path: '/airport-transfers' },
    { label: 'Destinations', path: '/destinations' },
    { label: 'Our Fleet', path: '/our-fleet' },
    { label: 'Our Services', path: '/our-services' },
    { label: 'Corporate Travel', path: '/corporate-travel' },
    { label: 'About Us', path: '/about-us' },
    { label: 'Contact Us', path: '/contact-us' },
  ],
} as const;
