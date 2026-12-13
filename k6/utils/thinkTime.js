// THINK TIME: simula o tempo que um usuário real leva entre uma ação e outra.
import { sleep } from 'k6';
import { THINK_TIME } from '../config/config.js';

export function thinkTime(min = THINK_TIME.min, max = THINK_TIME.max) {
  sleep(min + Math.random() * (max - min));
}
