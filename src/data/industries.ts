import type { AnyIconKey } from '../components/CategoryIcon';

export interface IndustryItem {
  number: string;
  slug: string;
  title: string;
  summary: string;
  iconKey: AnyIconKey;
  focusAreas: string[];
}

export const INDUSTRIES: IndustryItem[] = [
  {
    number: '01',
    slug: 'hospitality-hotels-resorts',
    title: 'Hospitality, Hotels & Resorts',
    summary:
      'Direct-booking digital strategies, cinema-grade property films, and seasonal campaigns for resorts, boutique hotels, and lakeside retreats across Pokhara and Kathmandu.',
    iconKey: 'mountain',
    focusAreas: [
      'Property cinematography & room showcase reels',
      'Direct booking Meta & Google Search ad funnels',
      'Seasonal domestic & international tourist campaigns',
      'Travel creator & lifestyle influencer stays',
    ],
  },
  {
    number: '02',
    slug: 'nightlife-clubs-entertainment',
    title: 'Nightlife, Clubs & Entertainment',
    summary:
      'High-energy visual identity, artist lineup announcements, weekend crowd-building reels, and rapid turnaround event coverage built for Nepal’s premier nightlife venues.',
    iconKey: 'disc',
    focusAreas: [
      'Artist lineup visuals & motion announcement teasers',
      'Same-night recap reels & atmosphere photography',
      'VIP table & guestlist conversion campaigns',
      'Weekend calendar management across Instagram & TikTok',
    ],
  },
  {
    number: '03',
    slug: 'automotive-ev-mobility',
    title: 'Automotive, EV & Mobility',
    summary:
      'Launch films, showroom test-drive lead generation, EV buyer education, and motorsport community activations for two-wheelers, four-wheelers, and electric vehicles.',
    iconKey: 'compass',
    focusAreas: [
      'Vehicle launch films & cinema-grade road reels',
      'Test-drive & showroom inquiry lead generation ads',
      'EV range, charging & ownership education series',
      'Ride events, rallies & motorsport media exposure',
    ],
  },
  {
    number: '04',
    slug: 'restaurants-cafes-dining',
    title: 'Restaurants, Cafes & Dining',
    summary:
      'Appetite-driven food photography, chef storytelling, menu launch reels, and geo-targeted local ads that turn social scrolls into weekend table reservations.',
    iconKey: 'utensils',
    focusAreas: [
      'High-impact food, beverage & ambience reels',
      'Local radius Meta ads for weekend footfall',
      'Food creator tasting collaborations',
      'Festive menu launches & loyalty storytelling',
    ],
  },
  {
    number: '05',
    slug: 'events-festivals-runs',
    title: 'Events, Summits & Community Runs',
    summary:
      'End-to-end event branding, registration funnels, sponsor visibility packages, and real-time multi-camera festival coverage across Nepal.',
    iconKey: 'ticket',
    focusAreas: [
      'Event identity, stage graphics & registration websites',
      'Countdown campaigns & early-bird ticket ad funnels',
      'Real-time event reels, live stories & aftermovies',
      'Creator & media partner amplification',
    ],
  },
  {
    number: '06',
    slug: 'retail-consumer-corporate',
    title: 'FMCG, Retail & Consumer Brands',
    summary:
      'Consistent brand building, product showcase reels, recipe and lifestyle storytelling, and full-funnel digital distribution for everyday consumer brands in Nepal.',
    iconKey: 'shoppingBag',
    focusAreas: [
      'Product portfolio storytelling & lifestyle reels',
      'Always-on Facebook, Instagram, TikTok & YouTube growth',
      'Festive Dashain, Tihar & New Year campaign bursts',
      'Conversion-ready brand websites & retail ad funnels',
    ],
  },
];
