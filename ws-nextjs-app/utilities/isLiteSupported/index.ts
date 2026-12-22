import { UGC_PAGE } from '#app/routes/utils/pageTypes';

// Send forms need JavaScript to submit, which Lite pages don't load
export default (pageType: string) => pageType !== UGC_PAGE;
