// MODELO ABERTO: a carga é definida por THROUGHPUT (iterações por unidade de tempo).
// O k6 inicia novas iterações na taxa configurada independentemente de as anteriores terem terminado.
import { OPEN_MODEL } from '../config/config.js';
import { catalogBrowsingThresholds } from '../config/thresholds.js';
import { catalogBrowsing } from '../flows/catalogBrowsing.js';

export const options = {
  scenarios: {
    catalog_browsing_open: {
      executor: 'constant-arrival-rate',
      rate: OPEN_MODEL.rate, // iterações iniciadas...
      timeUnit: OPEN_MODEL.timeUnit, // ...por unidade de tempo
      duration: OPEN_MODEL.duration,
      preAllocatedVUs: OPEN_MODEL.preAllocatedVUs,
      maxVUs: OPEN_MODEL.maxVUs,
    },
  },
  thresholds: catalogBrowsingThresholds,
};

export default function () {
  catalogBrowsing();
}
