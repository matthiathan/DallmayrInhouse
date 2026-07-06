export type Role =
  | 'admin'
  | 'ops_manager'
  | 'warehouse_manager'
  | 'warehouse_staff'
  | 'service_manager'
  | 'technician'
  | 'road_technician'
  | 'dispatch_staff'
  | 'driver'
  | 'read_only';

export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
}

export interface UserRole {
  user_id: string;
  role: Role;
}

export interface UserBranchAccess {
  user_id: string;
  branch_id: string;
}
