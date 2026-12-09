// GoatCounter counts the first page load by itself (count.js, see docusaurus.config.ts).
// The site is a single-page app, so later in-site navigations are reported here.
import type {ClientModule} from '@docusaurus/types';

type GoatCounter = {count?: (vars: {path: string}) => void};

const clientModule: ClientModule = {
  onRouteDidUpdate({location, previousLocation}) {
    if (!previousLocation || location.pathname === previousLocation.pathname) return;
    const gc = (window as unknown as {goatcounter?: GoatCounter}).goatcounter;
    gc?.count?.({path: location.pathname + location.search});
  },
};

export default clientModule;
