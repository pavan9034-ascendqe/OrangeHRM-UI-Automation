import { expect, type APIRequestContext } from '@playwright/test';
import { API_BASE } from '../constants/routes';

type Row = Record<string, unknown>;

/**
 * Test-data housekeeping through the application's own REST API v2, using the logged-in session cookie.
 * Used only to remove leftovers of OUR fixed test data before and after a test (the demo is shared,
 * so a failed earlier run must not break the next one). Tests never assert through the API.
 */
export class OrangeHrmApi {
  constructor(private readonly request: APIRequestContext) {}

  private async list(path: string, params: Record<string, string | number> = {}): Promise<Row[]> {
    const res = await this.request.get(`${API_BASE}${path}`, { params: { limit: 0, ...params } });
    expect(res.ok(), `GET ${path} -> ${res.status()}`).toBeTruthy();
    return ((await res.json()).data ?? []) as Row[];
  }

  private async remove(path: string, ids: unknown[]): Promise<number> {
    if (ids.length === 0) return 0;
    const res = await this.request.delete(`${API_BASE}${path}`, { data: { ids } });
    expect(res.ok(), `DELETE ${path} -> ${res.status()}`).toBeTruthy();
    return ids.length;
  }

  /** Current employees with exactly this Employee Id. */
  async deleteEmployeeById(employeeId: string): Promise<number> {
    const rows = await this.list('/pim/employees', { nameOrId: employeeId, includeEmployees: 'onlyCurrent' });
    return this.remove('/pim/employees', rows.filter((e) => e.employeeId === employeeId).map((e) => e.empNumber));
  }

  /** Current employees with this first and last name and NO Employee Id (records created by hiring a candidate). */
  async deleteHiredEmployee(firstName: string, lastName: string): Promise<number> {
    const rows = await this.list('/pim/employees', { nameOrId: `${firstName} ${lastName}`, includeEmployees: 'onlyCurrent' });
    const ids = rows
      .filter((e) => e.firstName === firstName && e.lastName === lastName && !e.employeeId)
      .map((e) => e.empNumber);
    return this.remove('/pim/employees', ids);
  }

  async deleteJobTitle(title: string): Promise<number> {
    const rows = await this.list('/admin/job-titles');
    return this.remove('/admin/job-titles', rows.filter((r) => r.title === title).map((r) => r.id));
  }

  async deleteLocation(name: string): Promise<number> {
    const rows = await this.list('/admin/locations', { name });
    return this.remove('/admin/locations', rows.filter((r) => r.name === name).map((r) => r.id));
  }

  /** Deletes every leave type whose name starts with the prefix (also those left by an earlier failed run). */
  async deleteLeaveTypesStartingWith(prefix: string): Promise<number> {
    const rows = await this.list('/leave/leave-types');
    return this.remove('/leave/leave-types', rows.filter((r) => String(r.name).startsWith(prefix)).map((r) => r.id));
  }

  async deleteVacancy(name: string): Promise<number> {
    const rows = await this.list('/recruitment/vacancies');
    return this.remove('/recruitment/vacancies', rows.filter((r) => r.name === name).map((r) => r.id));
  }

  async deleteCandidateByEmail(email: string): Promise<number> {
    const rows = await this.list('/recruitment/candidates');
    return this.remove('/recruitment/candidates', rows.filter((r) => r.email === email).map((r) => r.id));
  }
}
