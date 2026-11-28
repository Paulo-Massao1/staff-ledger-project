export type UserRole = "employee" | "hr" | "admin";

export type ApiError = {
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
};

export type ApiResponse<T> = {
  data: T;
  requestId?: string;
};

export type PaginatedResponse<T> = ApiResponse<T[]> & {
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export type EmployeeMutationInput = {
  firstName: string;
  lastName: string;
  workEmail: string;
  phone?: string;
  departmentId: string;
  title: string;
  hireDate: string;
  status: "active" | "inactive";
};

export type EmploymentChangeInput = {
  employeeId: string;
  effectiveDate: string;
  title?: string;
  annualSalary?: number;
  reason: string;
};
