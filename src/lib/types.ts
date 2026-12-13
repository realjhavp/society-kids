export type ProgramKind = "batch" | "camp";
export type FeePeriod = "month" | "one_time";
export type PaymentStatus = "unpaid" | "claimed" | "paid";

export type Payment = {
  id: string;
  enrollment_id: string;
  program_id: string;
  period: string; // "YYYY-MM" for monthly batches, "once" for one-time fees
  amount: number;
  status: "claimed" | "paid";
  ref: string;
  paid_at: string | null;
  created_at: string;
};

export type Coach = { id: string; name: string; phone: string; upi_id: string; upi_name: string; pro_until: string | null };

export type Program = {
  id: string;
  coach_id: string;
  slug: string;
  kind: ProgramKind;
  title: string;
  activity: string;
  society: string;
  venue: string;
  description: string;
  schedule: string;
  start_date: string | null;
  end_date: string | null;
  age_min: number | null;
  age_max: number | null;
  fee_rupees: number;
  fee_period: FeePeriod;
  fee_due_day: number;
  seats: number | null;
  is_open: boolean;
  min_kids: number | null;
  started_at: string | null;
  created_at: string;
};

export type Enrollment = {
  id: string;
  program_id: string;
  access_token: string;
  child_name: string;
  child_age: number | null;
  parent_name: string;
  parent_phone: string;
  flat: string;
  notes: string;
  status: "active" | "cancelled";
  created_at: string;
};

export type PublicProgram = Pick<
  Program,
  | "slug" | "kind" | "title" | "activity" | "society" | "venue" | "description" | "schedule"
  | "start_date" | "end_date" | "age_min" | "age_max" | "fee_rupees" | "fee_period" | "seats" | "is_open"
> & { seats_taken: number; coach_name: string; coach_phone: string; min_kids: number | null; started: boolean };

export type Registration = {
  child_name: string;
  parent_name: string;
  status: "active" | "cancelled";
  created_at: string;
  program_slug: string;
  program_title: string;
  kind: ProgramKind;
  society: string;
  venue: string;
  schedule: string;
  start_date: string | null;
  end_date: string | null;
  fee_rupees: number;
  fee_period: FeePeriod;
  fee_due_day: number;
  coach_name: string;
  coach_phone: string;
  upi_id: string;
  upi_name: string;
  min_kids: number | null;
  started_at: string | null;
  kids_count: number;
};

export type RegistrationPayment = Pick<Payment, "period" | "amount" | "status" | "ref" | "paid_at">;
