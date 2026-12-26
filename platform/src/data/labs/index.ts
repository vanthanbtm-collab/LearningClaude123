import type { PracticeLab } from '../../types/studio';
import { M1_LABS } from './m1-labs';
import { M2_LABS } from './m2-labs';
import { M3_LABS } from './m3-labs';
import { M4_LABS } from './m4-labs';
import { M5_LABS } from './m5-labs';
import { C1098_LABS } from './c1098-labs';

export { C1098_LABS };

export const ALL_LABS: PracticeLab[] = [
  ...M1_LABS,
  ...M2_LABS,
  ...M3_LABS,
  ...M4_LABS,
  ...M5_LABS,
  ...C1098_LABS,
];
