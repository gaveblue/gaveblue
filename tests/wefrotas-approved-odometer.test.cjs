const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ui = fs.readFileSync(path.join(__dirname, '../wefrotas/wefrotas.js'), 'utf8');
function fragment(start, end) {
  const from = ui.indexOf('    function ' + start + '(');
  const until = ui.indexOf(end, from);
  assert.ok(from >= 0 && until > from);
  return ui.slice(from, until);
}
function setup(finance = [], central = []) {
  const refreshes = [];
  const context = vm.createContext({
    allFinanceEntries: finance, centralPendingRecords: central,
    getCentralPendingRecordId: r => String(r.$id || r.id || ''),
    getCentralPendingStatus: r => ({ className: ['aprovado','importado'].includes(r?.status) ? 'approved' : 'pending' }),
    isFinanceGroupEntry: e => ['combustivel_agrupado','despesa_agrupada'].includes(e.entryType),
    isFuelEntry: e => e.entryType === 'combustivel',
    getEntryImmediateVehicleId: e => e.vehicleId || e.orderVehicleId || '',
    getFinanceEntryDate: e => e.data || '',
    renderHomeCards: () => refreshes.push('home'),
    renderVehicles: () => refreshes.push('vehicles'),
    renderReports: () => refreshes.push('reports'),
    renderCentralPendingRecords() {}, renderPushIndividualRecipients() {},
    centralPendingRefreshRequest: null, centralPendingLoaded: false,
    getCentralPendingServerVersion: t => Date.parse(t) || 0,
    getCentralPendingContextKey: () => 'test',
    trackCentralPendingRefreshChange() {}
  });
  vm.runInContext(fragment('getVehicleCurrentKm', '    function getVehicleFuelKmRange('), context);
  vm.runInContext(fragment('applyCentralPendingRealtimeEvent', '    async function persistApprovedCentralFinance('), context);
  return { context, refreshes };
}
const fuel = (id, km, data, extras = {}) => ({ id, vehicleId: 'argo', entryType: 'combustivel', km, data, ...extras });
test('lower later expense does not hide the approved 42,483 km reading', () => {
  const { context } = setup([
    fuel('central-ok', 42483, '2026-11-30'),
    { id: 'service', orderVehicleId: 'argo', entryType: 'despesa', km: 40001, data: '2026-12-04' }
  ], [{ id: 'ok', status: 'aprovado' }]);
  assert.equal(context.getVehicleCurrentKm('argo'), 42483);
});
test('raw, pending and rejected Central records cannot advance an odometer', () => {
  const { context } = setup([
    fuel('base', 12000, '2026-11-01'),
    fuel('central-pending', 18000, '2026-12-01'),
    fuel('old-rejected', 25000, '2026-12-02')
  ], [
    { id: 'pending', status: 'pendente', km: 18000 },
    { id: 'rejected', status: 'rejeitado', lancamentoFinanceiroId: 'old-rejected', km: 25000 },
    { id: 'raw', status: 'pendente', km: 99999 }
  ]);
  assert.equal(context.getVehicleCurrentKm('argo'), 12000);
});
test('approved event refreshes mileage views; pending and stale events do not advance reading', () => {
  const { context, refreshes } = setup([fuel('base', 12000, '2026-11-01')], []);
  context.applyCentralPendingRealtimeEvent({ payload: { id: 'new', status: 'pendente', km: 13000, $updatedAt: '2026-12-01T10:00:00Z' } });
  assert.equal(context.getVehicleCurrentKm('argo'), 12000);
  assert.deepEqual(refreshes, []);
  context.applyCentralPendingRealtimeEvent({ payload: { id: 'new', status: 'aprovado', km: 13000, $updatedAt: '2026-12-01T10:01:00Z' } });
  assert.deepEqual(refreshes, ['home','vehicles','reports']);
  assert.equal(context.getVehicleCurrentKm('argo'), 12000, 'wait for committed Finance snapshot');
  context.allFinanceEntries.push(fuel('central-new', 13000, '2026-12-01'));
  assert.equal(context.getVehicleCurrentKm('argo'), 13000);
  context.applyCentralPendingRealtimeEvent({ payload: { id: 'new', status: 'pendente', $updatedAt: '2026-12-01T10:00:00Z' } });
  assert.equal(context.getVehicleCurrentKm('argo'), 13000);
});
test('grouped originals retain physical vehicle and aggregate is ignored', () => {
  const { context } = setup([
    fuel('a', 10000, '2026-11-01', { groupedIntoId: 'g' }),
    fuel('a2', 11000, '2026-11-02', { groupedIntoId: 'g' }),
    fuel('g', 20000, '2026-11-02', { entryType: 'combustivel_agrupado' }),
    fuel('reserve', 80000, '2026-11-03', { vehicleId: 'reserve', orderVehicleId: 'argo' }),
    fuel('unidentified', 90000, '2026-11-04', { vehicleId: '', orderVehicleId: 'argo' }),
    fuel('invalid', -5, '2026-12-01'),
    fuel('fraction', 20000.5, '2026-12-01')
  ]);
  assert.equal(context.getVehicleCurrentKm('argo'), 11000);
  assert.equal(context.getVehicleCurrentKm('reserve'), 80000);
  assert.equal(context.getVehicleCurrentKm('unknown'), null);
});
test('approved record from older history remains usable and historical approval cannot reduce KM', () => {
  const { context } = setup([
    fuel('central-historical', 21000, '2026-10-01'),
    fuel('central-later', 22000, '2026-11-01'),
    fuel('central-out-of-order', 20500, '2026-12-01')
  ], [{id:'out-of-order',status:'aprovado'}]);
  assert.equal(context.getVehicleCurrentKm('argo'), 22000);
});
