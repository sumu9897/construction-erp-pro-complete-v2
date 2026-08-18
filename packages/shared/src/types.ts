export const projectStatuses = ['Planning','Not Started','Running','On Hold','Delayed','Completed','Cancelled'] as const;
export type ProjectStatus = typeof projectStatuses[number];

export const activityStatuses = ['Not Started','Planned','In Progress','Completed','Delayed','On Hold','Cancelled'] as const;
export type ActivityStatus = typeof activityStatuses[number];

export const billTypes = ['Client Invoice','RA Bill','Running Bill','Final Bill','Contractor Bill','Subcontractor Bill'] as const;
export type BillType = typeof billTypes[number];

export type Money = number;

export interface RunningBillLineInput {
  boqQuantity: number;
  previousQuantity: number;
  currentQuantity: number;
  rate: number;
  approvedVariationQuantity?: number;
}
