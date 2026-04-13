export type UserRole = 'employee' | 'manager' | 'admin';

export interface AuthUser {
  id: string;
  email?: string | null;
}

export interface UserRecord {
  id: string;
  email?: string | null;
  role?: UserRole;
  created_at?: string;
  updated_at?: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  plot_number: string;
  area: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface DevicePermitRecord {
  id: string;
  client_id: string;
  insurance_submit: string;
  insurance_receive: string;
  insurance_date: string;
  insurance_payment: string;
  water_meter_submit: string;
  water_meter_payment: string;
  supervision_submit: string;
  supervision_receive: string;
  supervision_export: string;
  mining_submit: string;
  mining_payment: string;
  total_expense: string;
  paid_to_office: string;
  amount_due: string;
  created_at?: string;
  updated_at?: string;
}

export interface ExcavationPermitRecord {
  id: string;
  client_id: string;
  submission: string;
  fee_payment: string;
  supervision_submit: string;
  created_at?: string;
  updated_at?: string;
}

export type PermitType = 'device' | 'excavation';

export interface PermitFileRecord {
  id: string;
  permit_id: string;
  permit_type: PermitType;
  file_name: string;
  file_url: string;
  uploaded_by: string;
  created_at?: string;
}

export interface PermitLogRecord {
  id: string;
  permit_id: string;
  permit_type: PermitType;
  user_id: string;
  user_name: string;
  field_name: string;
  field_label: string;
  old_value: string;
  new_value: string;
  created_at?: string;
}
