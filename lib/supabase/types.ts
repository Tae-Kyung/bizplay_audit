export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      audit_employees: {
        Row: {
          id: string
          employee_number: string
          name: string
          department: string
          position: string
          email: string | null
          phone: string | null
          card_number: string | null
          daily_limit: number
          monthly_limit: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          employee_number: string
          name: string
          department: string
          position: string
          email?: string | null
          phone?: string | null
          card_number?: string | null
          daily_limit?: number
          monthly_limit?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          employee_number?: string
          name?: string
          department?: string
          position?: string
          email?: string | null
          phone?: string | null
          card_number?: string | null
          daily_limit?: number
          monthly_limit?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      audit_merchants: {
        Row: {
          id: string
          business_number: string
          name: string
          category: string
          mcc_code: string
          address: string | null
          phone: string | null
          is_flagged: boolean
          flag_reason: string | null
          latitude: number | null
          longitude: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_number: string
          name: string
          category: string
          mcc_code: string
          address?: string | null
          phone?: string | null
          is_flagged?: boolean
          flag_reason?: string | null
          latitude?: number | null
          longitude?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_number?: string
          name?: string
          category?: string
          mcc_code?: string
          address?: string | null
          phone?: string | null
          is_flagged?: boolean
          flag_reason?: string | null
          latitude?: number | null
          longitude?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      audit_transactions: {
        Row: {
          id: string
          employee_id: string
          merchant_id: string
          card_number: string
          amount: number
          currency: string
          transaction_date: string
          approval_number: string
          mcc_code: string
          description: string | null
          receipt_url: string | null
          receipt_hash: string | null
          status: string
          risk_score: number
          category: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          merchant_id: string
          card_number: string
          amount: number
          currency?: string
          transaction_date: string
          approval_number: string
          mcc_code: string
          description?: string | null
          receipt_url?: string | null
          receipt_hash?: string | null
          status?: string
          risk_score?: number
          category?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          merchant_id?: string
          card_number?: string
          amount?: number
          currency?: string
          transaction_date?: string
          approval_number?: string
          mcc_code?: string
          description?: string | null
          receipt_url?: string | null
          receipt_hash?: string | null
          status?: string
          risk_score?: number
          category?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      audit_detection_results: {
        Row: {
          id: string
          transaction_id: string
          rule_id: string
          rule_name: string
          score_delta: number
          detail: string | null
          created_at: string
        }
        Insert: {
          id?: string
          transaction_id: string
          rule_id: string
          rule_name: string
          score_delta: number
          detail?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          transaction_id?: string
          rule_id?: string
          rule_name?: string
          score_delta?: number
          detail?: string | null
          created_at?: string
        }
      }
      audit_cross_check_results: {
        Row: {
          id: string
          transaction_id: string
          check_type: string
          source_value: string | null
          target_value: string | null
          is_matched: boolean
          detail: string | null
          created_at: string
        }
        Insert: {
          id?: string
          transaction_id: string
          check_type: string
          source_value?: string | null
          target_value?: string | null
          is_matched?: boolean
          detail?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          transaction_id?: string
          check_type?: string
          source_value?: string | null
          target_value?: string | null
          is_matched?: boolean
          detail?: string | null
          created_at?: string
        }
      }
      audit_actions: {
        Row: {
          id: string
          transaction_id: string
          action_type: string
          actor_id: string
          actor_name: string
          comment: string | null
          previous_status: string | null
          new_status: string
          created_at: string
        }
        Insert: {
          id?: string
          transaction_id: string
          action_type: string
          actor_id: string
          actor_name: string
          comment?: string | null
          previous_status?: string | null
          new_status: string
          created_at?: string
        }
        Update: {
          id?: string
          transaction_id?: string
          action_type?: string
          actor_id?: string
          actor_name?: string
          comment?: string | null
          previous_status?: string | null
          new_status?: string
          created_at?: string
        }
      }
      audit_rules: {
        Row: {
          id: string
          rule_code: string
          name: string
          description: string | null
          category: string
          score_delta: number
          is_active: boolean
          params: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          rule_code: string
          name: string
          description?: string | null
          category: string
          score_delta?: number
          is_active?: boolean
          params?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          rule_code?: string
          name?: string
          description?: string | null
          category?: string
          score_delta?: number
          is_active?: boolean
          params?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// ---------------------------------------------------------------------------
// Helper type aliases
// ---------------------------------------------------------------------------

export type Transaction =
  Database['public']['Tables']['audit_transactions']['Row']
export type TransactionInsert =
  Database['public']['Tables']['audit_transactions']['Insert']
export type TransactionUpdate =
  Database['public']['Tables']['audit_transactions']['Update']

export type Employee =
  Database['public']['Tables']['audit_employees']['Row']
export type EmployeeInsert =
  Database['public']['Tables']['audit_employees']['Insert']
export type EmployeeUpdate =
  Database['public']['Tables']['audit_employees']['Update']

export type Merchant =
  Database['public']['Tables']['audit_merchants']['Row']
export type MerchantInsert =
  Database['public']['Tables']['audit_merchants']['Insert']
export type MerchantUpdate =
  Database['public']['Tables']['audit_merchants']['Update']

export type DetectionResult =
  Database['public']['Tables']['audit_detection_results']['Row']
export type DetectionResultInsert =
  Database['public']['Tables']['audit_detection_results']['Insert']
export type DetectionResultUpdate =
  Database['public']['Tables']['audit_detection_results']['Update']

export type CrossCheckResult =
  Database['public']['Tables']['audit_cross_check_results']['Row']
export type CrossCheckResultInsert =
  Database['public']['Tables']['audit_cross_check_results']['Insert']
export type CrossCheckResultUpdate =
  Database['public']['Tables']['audit_cross_check_results']['Update']

export type AuditAction =
  Database['public']['Tables']['audit_actions']['Row']
export type AuditActionInsert =
  Database['public']['Tables']['audit_actions']['Insert']
export type AuditActionUpdate =
  Database['public']['Tables']['audit_actions']['Update']

export type Rule = Database['public']['Tables']['audit_rules']['Row']
export type RuleInsert =
  Database['public']['Tables']['audit_rules']['Insert']
export type RuleUpdate =
  Database['public']['Tables']['audit_rules']['Update']
