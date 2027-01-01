import { enablePanel } from '../../settings/panel.ts';
import { keepInAddress } from '../../settings/remember.ts';
import { must } from '../must.ts';

keepInAddress(must(document, '.switches', HTMLElement));

const inHeader = document.querySelector<HTMLElement>('.look');
if (inHeader) {
  enablePanel(inHeader);
}
