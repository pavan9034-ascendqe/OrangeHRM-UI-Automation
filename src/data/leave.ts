/** ORG-UI-004 (dates in the demo format yyyy-dd-mm) */
/** ORG-UI-004 creates its own leave type with a unique name per run: "AQE Leave yyyyMMdd-HHmmss". */
export const LEAVE_TYPE_PREFIX = 'AQE Leave';

export const LEAVE = {
  period: '2027-01-01 - 2027-31-12',
  periodFrom: '2027-01-01',
  periodTo: '2027-31-12',
  invalidEntitlementDecimals: '10.555',
  entitlement: '10',
  fromDate: '2027-17-02',
  toDateBeforeFrom: '2027-15-02',
  toDate: '2027-19-02',
  comment: 'Annual family vacation - assigned by HR',
  partialDayOptions: ['All Days', 'Start Day Only', 'End Day Only', 'Start and End Day'],
};
