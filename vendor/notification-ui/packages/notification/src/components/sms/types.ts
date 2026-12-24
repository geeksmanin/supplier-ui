export interface SMSAccount {
  id: string;
  tenant_code: string;
  business_code?: string;
  connection_name: string;
  provider: string;
  api_url: string;
  auth_key: string;
  sender_id: string;
  route: string;
  country: string;
  is_default: boolean;
  is_active: boolean;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface SMSTemplate {
  id: string;
  tenant_code: string;
  account_id: string;
  name: string;
  dlt_template_id: string;
  content: string;
  is_active: boolean;
  created_at?: string;
}

export interface SMSMessageLog {
  id: string;
  account_id: string;
  recipient_phone: string;
  template_name?: string;
  dlt_template_id?: string;
  content?: string;
  provider_message_id?: string;
  status: string;
  error_details?: string;
  response_raw?: string;
  created_at?: string;
}

export interface SMSAccountFormState {
  connection_name: string;
  provider: string;
  api_url: string;
  auth_key: string;
  sender_id: string;
  route: string;
  country: string;
  is_default: boolean;
  is_active: boolean;
}

export interface SMSTemplateFormState {
  account_id: string;
  name: string;
  dlt_template_id: string;
  content: string;
  is_active: boolean;
}

export interface SendSMSPayload {
  account_id?: string;
  to: string;
  template_id?: string;
  template_name?: string;
  dlt_template_id?: string;
  message?: string;
  variables?: Record<string, string>;
}

export const DEFAULT_YOURBULKSMS_URL = 'http://control.yourbulksms.com/api/sendhttp.php';

export const SYNCHX_OTP_TEMPLATE_PRESET = {
  name: 'synchx_otp',
  dlt_template_id: '1777179689130854318',
  content:
    '{#num#} is your OTP for SynchX. Valid for 10 mins. Do not share it with anyone. Synchx Team will never ask for it. @contact.synchx.in',
};
