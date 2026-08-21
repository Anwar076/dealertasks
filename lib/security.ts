export function assertTenantAccess(currentOrganizationId: string, resourceOrganizationId: string) {
  if (currentOrganizationId !== resourceOrganizationId) {
    throw new Error("FORBIDDEN");
  }
}
