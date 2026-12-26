import rawData from '../../analysis/mysuru_locations.json';
import type { MissionTarget, MysuruDataset, MysuruLocation } from '../types/world';

export const MYSURU_DATA: MysuruDataset = rawData as MysuruDataset;

export function getLocationById(id: string): MysuruLocation | undefined {
  return MYSURU_DATA.locations.find((loc) => loc.id === id);
}

export const FAST_TRAVEL_IDS = [
  'mysuru_palace',
  'devaraja_market',
  'st_philomenas_church',
  'mysuru_zoo',
  'karanji_lake',
  'krs_brindavan',
] as const;

export const STARTER_MISSIONS: MissionTarget[] = [
  {
    id: 'palace_pak',
    title: 'Deliver Mysuru Pak to Jaya Marthanda Gate',
    kannada: 'ಮೈಸೂರು ಪಾಕ್ ಡೆಲಿವರಿ',
    targetPos: [88, 0],
    reward: 250,
    timeLimit: 75,
    kind: 'delivery',
  },
  {
    id: 'devaraja_flowers',
    title: 'Jasmine Garland Run: Devaraja Market',
    kannada: 'ಮಲ್ಲಿಗೆ ಹೂವು ಸಾಗಾಟ',
    targetPos: [-86, -135],
    reward: 300,
    timeLimit: 80,
    kind: 'delivery',
  },
  {
    id: 'philomena_bell',
    title: "Heritage Tour: St. Philomena's Cathedral",
    kannada: 'ಸಂತ ಫಿಲೋಮಿನಾ ಪ್ರವಾಸ',
    targetPos: [84, -305],
    reward: 350,
    timeLimit: 90,
    kind: 'heritage',
  },
  {
    id: 'zoo_express',
    title: 'KSRTC Express Fare to Mysuru Zoo',
    kannada: 'ಮೃಗಾಲಯ ಆಟೋ ಸವಾರಿ',
    targetPos: [285, 115],
    reward: 400,
    timeLimit: 95,
    kind: 'oddjob',
  },
  {
    id: 'krs_sprint',
    title: 'Brindavan Sunset Sprint: KRS Dam',
    kannada: 'ಕೆ.ಆರ್.ಎಸ್. ರೇಸ್',
    targetPos: [-355, -365],
    reward: 600,
    timeLimit: 110,
    kind: 'race',
  },
];

export const PARODY_SHOP_SIGNS = [
  { title: 'MYLARI DOSAE CORNER', kn: 'ಮೈಲಾರಿ ದೋಸೆ', bg: '#f6c84c', fg: '#2b190c' },
  { title: 'CHAMUNDI FILTER KAAPI', kn: 'ಚಾಮುಂಡಿ ಕಾಫಿ', bg: '#9b2c1d', fg: '#fff6e1' },
  { title: 'ROYAL SILK & SANDAL', kn: 'ರಾಯಲ್ ರೇಷ್ಮೆ', bg: '#1e5b4f', fg: '#f8e08e' },
  { title: 'KAVERI FRESH MART', kn: 'ಕಾವೇರಿ ಮಾರ್ಟ್', bg: '#214c78', fg: '#f7f7f2' },
  { title: 'WADIYAR SWEETS', kn: 'ಒಡೆಯರ್ ಸ್ವೀಟ್ಸ್', bg: '#d97b18', fg: '#1b1109' },
] as const;
