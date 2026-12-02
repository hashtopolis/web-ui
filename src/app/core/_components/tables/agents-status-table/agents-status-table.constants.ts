export enum AgentsStatusTableCol {
  ID,
  STATUS,
  NAME,
  AGENT_STATUS,
  WORKING_ON,
  ASSIGNED,
  LAST_ACTIVITY,
  GPU_UTILISATION,
  GPU_TEMPERATURE,
  CPU_UTILISATION,
  CONNECTIVITY
}

export const AgentsStatusTableColumnLabel = {
  [AgentsStatusTableCol.ID]: 'ID',
  [AgentsStatusTableCol.NAME]: 'Name',
  [AgentsStatusTableCol.STATUS]: 'Status',
  [AgentsStatusTableCol.AGENT_STATUS]: 'Agent Status',
  [AgentsStatusTableCol.CONNECTIVITY]: 'Connectivity',
  [AgentsStatusTableCol.WORKING_ON]: 'Currently working on',
  [AgentsStatusTableCol.ASSIGNED]: 'Assigned to',
  [AgentsStatusTableCol.LAST_ACTIVITY]: 'Last Activity',
  [AgentsStatusTableCol.GPU_UTILISATION]: 'Average GPU Utilisation',
  [AgentsStatusTableCol.GPU_TEMPERATURE]: 'Max GPU Temperature',
  [AgentsStatusTableCol.CPU_UTILISATION]: 'Average CPU Utilisation'
};

/** Preserve the visible order, placing newly enabled Connectivity beside Agent Status. */
export function orderAgentStatusColumns(selected: number[], previous: number[]): number[] {
  const columns = previous.filter((column) => selected.includes(column));
  for (const column of selected) {
    if (!columns.includes(column) && column !== AgentsStatusTableCol.CONNECTIVITY) columns.push(column);
  }
  if (selected.includes(AgentsStatusTableCol.CONNECTIVITY) && !columns.includes(AgentsStatusTableCol.CONNECTIVITY)) {
    const anchor = [AgentsStatusTableCol.AGENT_STATUS, AgentsStatusTableCol.NAME, AgentsStatusTableCol.ID].find(
      (column) => columns.includes(column)
    );
    columns.splice(anchor === undefined ? 0 : columns.indexOf(anchor) + 1, 0, AgentsStatusTableCol.CONNECTIVITY);
  }
  return columns;
}
