export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: { page: number; limit: number; total: number };
}
export interface ProjectAssignment {
  projectId: string | Project;
  roles: string[];
  permissions: string[];
}
export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  accessStatus?: "Pending" | "Approved" | "Rejected" | "Suspended";
  profession?: string;
  department?: string;
  phone?: string;
  contribution?: string;
  allProjects?: boolean;
  projectIds?: Array<string | Project>;
  projectAssignments?: ProjectAssignment[];
  isActive?: boolean;
}
export interface Client {
  _id: string;
  clientCode: string;
  clientType: string;
  companyName: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  status: string;
}
export interface Project {
  _id: string;
  projectCode: string;
  projectName: string;
  projectType?: string;
  location?: string;
  address?: string;
  clientId: Client | string;
  startDate?: string;
  plannedEndDate?: string;
  actualEndDate?: string;
  contractValue: number;
  originalBudget: number;
  revisedBudget: number;
  status: string;
  priority: string;
  progressPercentage: number;
  plannedProgress: number;
}
export interface Activity {
  _id: string;
  activityName: string;
  category?: string;
  sequence: number;
  plannedStartDate?: string;
  plannedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;
  status: string;
  progressPercentage: number;
  quantity?: number;
  completedQuantity?: number;
  unit?: string;
  responsiblePerson?: unknown;
  dependency?: Array<{ _id: string; activityName: string; status: string }>;
}
export interface WorkUpdate {
  _id: string;
  updateCode: string;
  date: string;
  floor?: string;
  workDone: string;
  quantityCompleted: number;
  unit?: string;
  progressPercentage: number;
  workersCount: number;
  status: string;
  activityId: Activity;
  createdBy?: User;
  remarks?: string;
}
export interface BoqItem {
  _id: string;
  itemCode: string;
  description: string;
  category?: string;
  unit: string;
  quantity: number;
  rate: number;
  amount: number;
  completedQuantity: number;
  remainingQuantity: number;
  approvedVariationQuantity: number;
}
export interface Measurement {
  _id: string;
  measurementCode: string;
  date: string;
  description?: string;
  quantity: number;
  unit?: string;
  location?: string;
  floor?: string;
  status: string;
  boqItemId: BoqItem;
}
export interface Bill {
  _id: string;
  invoiceNumber: string;
  billType: string;
  billDate: string;
  dueDate?: string;
  subtotal: number;
  vat: number;
  tax: number;
  advanceRecovery: number;
  retention: number;
  discount?: number;
  otherDeduction?: number;
  netPayable: number;
  paidAmount: number;
  status: string;
  items?: any[];
}
export interface Payment {
  _id: string;
  paymentCode: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  transactionReference?: string;
  invoiceId?: any;
}
export interface Expense {
  _id: string;
  expenseCode: string;
  category: string;
  amount: number;
  date: string;
  description?: string;
  vendor?: string;
  status: string;
}
export interface StockRow {
  balance: number;
  material: {
    _id: string;
    materialCode: string;
    name: string;
    unit: string;
    reorderLevel: number;
  };
  warehouse: { _id: string; warehouseCode: string; name: string; type: string };
}
export interface ProjectOverview {
  project: Project;
  finance: {
    billed: number;
    received: number;
    due: number;
    expense: number;
    estimatedProfit: number;
    retention: number;
    advanceRecovered: number;
  };
  activityStats: Array<{ _id: string; count: number }>;
  recentActivities: Activity[];
}
export interface DashboardData {
  cards: {
    clients: number;
    projects: number;
    running: number;
    completed: number;
    delayed: number;
    contractValue: number;
    totalBilled: number;
    totalReceived: number;
    totalDue: number;
    totalExpenses: number;
    totalProfit: number;
  };
  monthlyRevenue: Array<{
    _id: { year: number; month: number };
    revenue: number;
  }>;
}
export interface AuthStatus {
  databaseConnected: boolean;
  hasUsers: boolean;
  seedAdminExists: boolean;
  devBootstrapAvailable: boolean;
  environment: string;
}
