import { startFromAddress } from '../../settings/remember.ts';
import { must } from '../must.ts';

startFromAddress(must(document, '.switches', HTMLElement));
