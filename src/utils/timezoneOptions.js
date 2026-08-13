// Timezone options for the account "Primary Timezone" picker.
//
// The raw IANA database has ~340 zones, most of them historical aliases
// (America/Indiana/Knox, America/Indianapolis, ...) that are noise in a
// business setting. This is the short list people actually pick from, keyed by
// the primary city they would search for. `alt` holds extra search keywords
// (other big cities in the zone, abbreviations) so typing "boston", "est" or
// "delhi" finds the right entry.

// Pinned to the top of the list, in this order.
const FREQUENT = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Rome',
  'Asia/Kolkata',
  'Asia/Hong_Kong',
  'Asia/Shanghai',
];

const AMERICAS = 'Americas';
const EMEA = 'Europe & Africa';
const APAC = 'Asia & Pacific';
const OTHER = 'Other';

// value, city, zone label, country, extra search keywords
const ZONES = [
  {
    value: 'Pacific/Honolulu',
    city: 'Honolulu',
    zone: 'Hawaii Time',
    country: 'United States',
    region: AMERICAS,
    alt: 'hst hawaii',
  },
  {
    value: 'America/Anchorage',
    city: 'Anchorage',
    zone: 'Alaska Time',
    country: 'United States',
    region: AMERICAS,
    alt: 'akst alaska',
  },
  {
    value: 'America/Los_Angeles',
    city: 'Los Angeles',
    zone: 'US Pacific Time',
    country: 'United States',
    region: AMERICAS,
    alt: 'pt pst pdt pacific san francisco seattle portland las vegas',
  },
  {
    value: 'America/Phoenix',
    city: 'Phoenix',
    zone: 'US Mountain Time (no DST)',
    country: 'United States',
    region: AMERICAS,
    alt: 'arizona mst',
  },
  {
    value: 'America/Denver',
    city: 'Denver',
    zone: 'US Mountain Time',
    country: 'United States',
    region: AMERICAS,
    alt: 'mt mst mdt mountain salt lake city albuquerque',
  },
  {
    value: 'America/Chicago',
    city: 'Chicago',
    zone: 'US Central Time',
    country: 'United States',
    region: AMERICAS,
    alt: 'ct cst cdt central dallas houston austin minneapolis nashville',
  },
  {
    value: 'America/New_York',
    city: 'New York',
    zone: 'US Eastern Time',
    country: 'United States',
    region: AMERICAS,
    alt: 'et est edt eastern nyc boston atlanta miami philadelphia washington dc',
  },
  {
    value: 'America/Toronto',
    city: 'Toronto',
    zone: 'Eastern Time',
    country: 'Canada',
    region: AMERICAS,
    alt: 'ontario montreal ottawa',
  },
  {
    value: 'America/Vancouver',
    city: 'Vancouver',
    zone: 'Pacific Time',
    country: 'Canada',
    region: AMERICAS,
    alt: 'british columbia',
  },
  {
    value: 'America/Halifax',
    city: 'Halifax',
    zone: 'Atlantic Time',
    country: 'Canada',
    region: AMERICAS,
    alt: 'nova scotia',
  },
  {
    value: 'America/Mexico_City',
    city: 'Mexico City',
    zone: 'Central Time',
    country: 'Mexico',
    region: AMERICAS,
    alt: 'guadalajara monterrey',
  },
  {
    value: 'America/Bogota',
    city: 'Bogota',
    zone: 'Colombia Time',
    country: 'Colombia',
    region: AMERICAS,
    alt: 'bogota',
  },
  {
    value: 'America/Lima',
    city: 'Lima',
    zone: 'Peru Time',
    country: 'Peru',
    region: AMERICAS,
    alt: '',
  },
  {
    value: 'America/Santiago',
    city: 'Santiago',
    zone: 'Chile Time',
    country: 'Chile',
    region: AMERICAS,
    alt: '',
  },
  {
    value: 'America/Argentina/Buenos_Aires',
    city: 'Buenos Aires',
    zone: 'Argentina Time',
    country: 'Argentina',
    region: AMERICAS,
    alt: '',
  },
  {
    value: 'America/Sao_Paulo',
    city: 'Sao Paulo',
    zone: 'Brasilia Time',
    country: 'Brazil',
    region: AMERICAS,
    alt: 'sao paulo rio de janeiro',
  },
  {
    value: 'America/Puerto_Rico',
    city: 'San Juan',
    zone: 'Atlantic Time',
    country: 'Puerto Rico',
    region: AMERICAS,
    alt: '',
  },

  {
    value: 'Europe/London',
    city: 'London',
    zone: 'UK Time (GMT/BST)',
    country: 'United Kingdom',
    region: EMEA,
    alt: 'gmt bst england britain manchester',
  },
  {
    value: 'Europe/Dublin',
    city: 'Dublin',
    zone: 'Ireland Time',
    country: 'Ireland',
    region: EMEA,
    alt: '',
  },
  {
    value: 'Europe/Lisbon',
    city: 'Lisbon',
    zone: 'Western European Time',
    country: 'Portugal',
    region: EMEA,
    alt: 'porto',
  },
  {
    value: 'Europe/Madrid',
    city: 'Madrid',
    zone: 'Central European Time',
    country: 'Spain',
    region: EMEA,
    alt: 'cet barcelona',
  },
  {
    value: 'Europe/Paris',
    city: 'Paris',
    zone: 'Central European Time',
    country: 'France',
    region: EMEA,
    alt: 'cet',
  },
  {
    value: 'Europe/Brussels',
    city: 'Brussels',
    zone: 'Central European Time',
    country: 'Belgium',
    region: EMEA,
    alt: 'cet antwerp',
  },
  {
    value: 'Europe/Amsterdam',
    city: 'Amsterdam',
    zone: 'Central European Time',
    country: 'Netherlands',
    region: EMEA,
    alt: 'cet holland',
  },
  {
    value: 'Europe/Berlin',
    city: 'Berlin',
    zone: 'Central European Time',
    country: 'Germany',
    region: EMEA,
    alt: 'cet munich frankfurt hamburg dusseldorf',
  },
  {
    value: 'Europe/Zurich',
    city: 'Zurich',
    zone: 'Central European Time',
    country: 'Switzerland',
    region: EMEA,
    alt: 'cet geneva',
  },
  {
    value: 'Europe/Rome',
    city: 'Rome',
    zone: 'Central European Time',
    country: 'Italy',
    region: EMEA,
    alt: 'cet milan naples florence',
  },
  {
    value: 'Europe/Vienna',
    city: 'Vienna',
    zone: 'Central European Time',
    country: 'Austria',
    region: EMEA,
    alt: 'cet',
  },
  {
    value: 'Europe/Prague',
    city: 'Prague',
    zone: 'Central European Time',
    country: 'Czechia',
    region: EMEA,
    alt: 'cet czech republic',
  },
  {
    value: 'Europe/Warsaw',
    city: 'Warsaw',
    zone: 'Central European Time',
    country: 'Poland',
    region: EMEA,
    alt: 'cet krakow',
  },
  {
    value: 'Europe/Stockholm',
    city: 'Stockholm',
    zone: 'Central European Time',
    country: 'Sweden',
    region: EMEA,
    alt: 'cet',
  },
  {
    value: 'Europe/Oslo',
    city: 'Oslo',
    zone: 'Central European Time',
    country: 'Norway',
    region: EMEA,
    alt: 'cet',
  },
  {
    value: 'Europe/Copenhagen',
    city: 'Copenhagen',
    zone: 'Central European Time',
    country: 'Denmark',
    region: EMEA,
    alt: 'cet',
  },
  {
    value: 'Europe/Helsinki',
    city: 'Helsinki',
    zone: 'Eastern European Time',
    country: 'Finland',
    region: EMEA,
    alt: 'eet',
  },
  {
    value: 'Europe/Athens',
    city: 'Athens',
    zone: 'Eastern European Time',
    country: 'Greece',
    region: EMEA,
    alt: 'eet',
  },
  {
    value: 'Europe/Bucharest',
    city: 'Bucharest',
    zone: 'Eastern European Time',
    country: 'Romania',
    region: EMEA,
    alt: 'eet',
  },
  {
    value: 'Europe/Istanbul',
    city: 'Istanbul',
    zone: 'Turkey Time',
    country: 'Turkiye',
    region: EMEA,
    alt: 'turkey ankara',
  },
  {
    value: 'Europe/Kiev',
    city: 'Kyiv',
    zone: 'Eastern European Time',
    country: 'Ukraine',
    region: EMEA,
    alt: 'eet kiev',
  },
  {
    value: 'Europe/Moscow',
    city: 'Moscow',
    zone: 'Moscow Time',
    country: 'Russia',
    region: EMEA,
    alt: '',
  },
  {
    value: 'Atlantic/Reykjavik',
    city: 'Reykjavik',
    zone: 'Greenwich Mean Time',
    country: 'Iceland',
    region: EMEA,
    alt: 'gmt',
  },
  {
    value: 'Africa/Casablanca',
    city: 'Casablanca',
    zone: 'Western European Time',
    country: 'Morocco',
    region: EMEA,
    alt: '',
  },
  {
    value: 'Africa/Lagos',
    city: 'Lagos',
    zone: 'West Africa Time',
    country: 'Nigeria',
    region: EMEA,
    alt: '',
  },
  {
    value: 'Africa/Cairo',
    city: 'Cairo',
    zone: 'Eastern European Time',
    country: 'Egypt',
    region: EMEA,
    alt: '',
  },
  {
    value: 'Africa/Nairobi',
    city: 'Nairobi',
    zone: 'East Africa Time',
    country: 'Kenya',
    region: EMEA,
    alt: '',
  },
  {
    value: 'Africa/Johannesburg',
    city: 'Johannesburg',
    zone: 'South Africa Time',
    country: 'South Africa',
    region: EMEA,
    alt: 'cape town durban',
  },

  {
    value: 'Asia/Jerusalem',
    city: 'Jerusalem',
    zone: 'Israel Time',
    country: 'Israel',
    region: APAC,
    alt: 'tel aviv',
  },
  {
    value: 'Asia/Dubai',
    city: 'Dubai',
    zone: 'Gulf Time',
    country: 'United Arab Emirates',
    region: APAC,
    alt: 'uae abu dhabi',
  },
  {
    value: 'Asia/Riyadh',
    city: 'Riyadh',
    zone: 'Arabia Time',
    country: 'Saudi Arabia',
    region: APAC,
    alt: 'jeddah',
  },
  {
    value: 'Asia/Tehran',
    city: 'Tehran',
    zone: 'Iran Time',
    country: 'Iran',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Karachi',
    city: 'Karachi',
    zone: 'Pakistan Time',
    country: 'Pakistan',
    region: APAC,
    alt: 'lahore islamabad',
  },
  {
    value: 'Asia/Kolkata',
    city: 'Mumbai',
    zone: 'India Time (IST)',
    country: 'India',
    region: APAC,
    alt: 'kolkata calcutta delhi bangalore bengaluru chennai hyderabad pune ist',
  },
  {
    value: 'Asia/Colombo',
    city: 'Colombo',
    zone: 'Sri Lanka Time',
    country: 'Sri Lanka',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Kathmandu',
    city: 'Kathmandu',
    zone: 'Nepal Time',
    country: 'Nepal',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Dhaka',
    city: 'Dhaka',
    zone: 'Bangladesh Time',
    country: 'Bangladesh',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Bangkok',
    city: 'Bangkok',
    zone: 'Indochina Time',
    country: 'Thailand',
    region: APAC,
    alt: 'hanoi ho chi minh vietnam',
  },
  {
    value: 'Asia/Jakarta',
    city: 'Jakarta',
    zone: 'Western Indonesia Time',
    country: 'Indonesia',
    region: APAC,
    alt: 'bali',
  },
  {
    value: 'Asia/Singapore',
    city: 'Singapore',
    zone: 'Singapore Time',
    country: 'Singapore',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Kuala_Lumpur',
    city: 'Kuala Lumpur',
    zone: 'Malaysia Time',
    country: 'Malaysia',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Manila',
    city: 'Manila',
    zone: 'Philippine Time',
    country: 'Philippines',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Hong_Kong',
    city: 'Hong Kong',
    zone: 'Hong Kong Time',
    country: 'Hong Kong SAR',
    region: APAC,
    alt: 'hk',
  },
  {
    value: 'Asia/Shanghai',
    city: 'Shanghai',
    zone: 'China Time',
    country: 'China',
    region: APAC,
    alt: 'beijing shenzhen guangzhou china cst',
  },
  {
    value: 'Asia/Taipei',
    city: 'Taipei',
    zone: 'Taipei Time',
    country: 'Taiwan',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Seoul',
    city: 'Seoul',
    zone: 'Korea Time',
    country: 'South Korea',
    region: APAC,
    alt: '',
  },
  {
    value: 'Asia/Tokyo',
    city: 'Tokyo',
    zone: 'Japan Time',
    country: 'Japan',
    region: APAC,
    alt: 'osaka kyoto',
  },
  {
    value: 'Australia/Perth',
    city: 'Perth',
    zone: 'Western Australia Time',
    country: 'Australia',
    region: APAC,
    alt: '',
  },
  {
    value: 'Australia/Adelaide',
    city: 'Adelaide',
    zone: 'Central Australia Time',
    country: 'Australia',
    region: APAC,
    alt: '',
  },
  {
    value: 'Australia/Brisbane',
    city: 'Brisbane',
    zone: 'Eastern Australia (no DST)',
    country: 'Australia',
    region: APAC,
    alt: 'queensland gold coast',
  },
  {
    value: 'Australia/Sydney',
    city: 'Sydney',
    zone: 'Eastern Australia Time',
    country: 'Australia',
    region: APAC,
    alt: 'melbourne canberra',
  },
  {
    value: 'Pacific/Auckland',
    city: 'Auckland',
    zone: 'New Zealand Time',
    country: 'New Zealand',
    region: APAC,
    alt: 'wellington',
  },
  {
    value: 'Pacific/Fiji',
    city: 'Suva',
    zone: 'Fiji Time',
    country: 'Fiji',
    region: APAC,
    alt: '',
  },

  {
    value: 'UTC',
    city: 'UTC',
    zone: 'Coordinated Universal Time',
    country: '',
    region: OTHER,
    alt: 'gmt zulu utc',
  },
];

const REGION_ORDER = [AMERICAS, EMEA, APAC, OTHER];

const BY_VALUE = {};
ZONES.forEach((z) => {
  z.search = [z.city, z.zone, z.country, z.alt, z.value.replace(/[_/]/g, ' ')]
    .join(' ')
    .toLowerCase();
  BY_VALUE[z.value] = z;
});

// Intl formatters are expensive to construct, so keep one per zone.
const timeFormatters = {};
const offsetFormatters = {};

function timeIn(zone, now) {
  try {
    if (!timeFormatters[zone]) {
      timeFormatters[zone] = new Intl.DateTimeFormat(undefined, {
        timeZone: zone,
        hour: 'numeric',
        minute: '2-digit',
      });
    }
    return timeFormatters[zone].format(now);
  } catch (e) {
    return '';
  }
}

// "GMT-4" style offset. shortOffset is newer, so degrade quietly without it.
function offsetIn(zone, now) {
  try {
    if (!offsetFormatters[zone]) {
      offsetFormatters[zone] = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        timeZoneName: 'shortOffset',
      });
    }
    const part = offsetFormatters[zone]
      .formatToParts(now)
      .find((p) => p.type === 'timeZoneName');
    return part ? part.value : '';
  } catch (e) {
    return '';
  }
}

function toItem(z, now, pinned) {
  return {
    value: z.value,
    city: z.city,
    zone: z.zone,
    country: z.country,
    search: z.search,
    pinned: !!pinned,
    time: timeIn(z.value, now),
    offset: offsetIn(z.value, now),
  };
}

/**
 * Search matcher for the picker. Every term has to hit the start of some word
 * in the entry, so "est" finds Eastern Time without also dragging in Bucharest
 * and Western European Time. Pinned copies are skipped while a query is active
 * so results aren't listed twice.
 */
export function matchesTimezone(item, query) {
  const q = (query || '').trim().toLowerCase().replace(/[_/]/g, ' ');
  if (!q) return true;
  if (item.pinned) return false;
  const words = (item.search || '').split(' ').filter(Boolean);
  return q
    .split(/\s+/)
    .every((term) => words.some((w) => w.indexOf(term) === 0));
}

/**
 * Build the grouped picker items: the frequently-used zones first, then each
 * region. Pass the currently saved value so a zone outside this curated list
 * (e.g. one saved before) still shows up instead of rendering blank.
 */
export function buildTimezoneItems(now, currentValue) {
  const at = now || new Date();
  const items = [{ header: 'Frequently used' }];

  FREQUENT.forEach((v) => {
    if (BY_VALUE[v]) items.push(toItem(BY_VALUE[v], at, true));
  });

  REGION_ORDER.forEach((region) => {
    const inRegion = ZONES.filter((z) => z.region === region);
    if (!inRegion.length) return;
    items.push({ header: region });
    inRegion
      .slice()
      .sort((a, b) => a.city.localeCompare(b.city))
      .forEach((z) => items.push(toItem(z, at, false)));
  });

  if (currentValue && !BY_VALUE[currentValue]) {
    items.push({ header: 'Current setting' });
    items.push(
      toItem(
        {
          value: currentValue,
          city: currentValue,
          zone: '',
          country: '',
          search: currentValue.toLowerCase(),
        },
        at,
        false
      )
    );
  }

  return items;
}
