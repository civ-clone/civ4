import { advanceTable } from './advanceTable';
import { instance as advanceRegistryInstance } from '@civ-clone/core-science/AdvanceRegistry';

advanceRegistryInstance.register(...advanceTable.map(({ advance }) => advance));
