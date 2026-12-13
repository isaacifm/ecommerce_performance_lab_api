// Teste combinando os dois modelos em paralelo:
// - Jornada de compra com modelo FECHADO (ramping-vus + stages)
// - Navegação no catálogo com modelo ABERTO e rampa de throughput (ramping-arrival-rate + stages)
import { CLOSED_MODEL, OPEN_MODEL, MIXED_MODEL } from '../config/config.js';
import { purchaseJourneyThresholds, catalogBrowsingThresholds } from '../config/thresholds.js';
import { prepareTestData } from './setup.js';
import { purchaseJourney } from '../flows/purchaseJourney.js';
import { catalogBrowsing } from '../flows/catalogBrowsing.js';

export const options = {
  scenarios: {
    purchase_journey_closed: {
      executor: 'ramping-vus',
      exec: 'purchase',
      startVUs: 0,
      stages: [
        { duration: CLOSED_MODEL.rampUp, target: CLOSED_MODEL.vus },
        { duration: CLOSED_MODEL.steady, target: CLOSED_MODEL.vus },
        { duration: CLOSED_MODEL.rampDown, target: 0 },
      ],
      gracefulRampDown: '30s',
    },
    catalog_browsing_open: {
      executor: 'ramping-arrival-rate',
      exec: 'browse',
      startRate: 0,
      timeUnit: OPEN_MODEL.timeUnit,
      preAllocatedVUs: OPEN_MODEL.preAllocatedVUs,
      maxVUs: OPEN_MODEL.maxVUs,
      stages: [
        { duration: CLOSED_MODEL.rampUp, target: MIXED_MODEL.browseRate }, // ramp-up de throughput
        { duration: CLOSED_MODEL.steady, target: MIXED_MODEL.browseRate }, // throughput constante
        { duration: CLOSED_MODEL.rampDown, target: 0 }, // ramp-down de throughput
      ],
    },
  },
  thresholds: {
    ...purchaseJourneyThresholds,
    ...catalogBrowsingThresholds,
    // Threshold por cenário
    'http_req_duration{scenario:purchase_journey_closed}': ['p(95)<800'],
    'http_req_duration{scenario:catalog_browsing_open}': ['p(95)<500'],
  },
};

export function setup() {
  return prepareTestData();
}

export function purchase(data) {
  purchaseJourney(data);
}

export function browse() {
  catalogBrowsing();
}
