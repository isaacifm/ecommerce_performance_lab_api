// MODELO FECHADO: a carga é definida pela QUANTIDADE DE USUÁRIOS VIRTUAIS (executor ramping-vus).
// Um novo ciclo do VU só começa quando o anterior termina, então o throughput depende do tempo de resposta.
import { CLOSED_MODEL } from '../config/config.js';
import { purchaseJourneyThresholds } from '../config/thresholds.js';
import { prepareTestData } from './setup.js';
import { purchaseJourney } from '../flows/purchaseJourney.js';

export const options = {
  scenarios: {
    purchase_journey_closed: {
      executor: 'ramping-vus',
      startVUs: 0,
      // RAMP-UP -> PLATÔ -> RAMP-DOWN
      stages: [
        { duration: CLOSED_MODEL.rampUp, target: CLOSED_MODEL.vus }, // ramp-up
        { duration: CLOSED_MODEL.steady, target: CLOSED_MODEL.vus }, // carga constante
        { duration: CLOSED_MODEL.rampDown, target: 0 }, // ramp-down
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: purchaseJourneyThresholds,
};

export function setup() {
  return prepareTestData();
}

export default function (data) {
  purchaseJourney(data);
}
