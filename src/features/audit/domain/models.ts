export interface Audit {
  id: string;
  actorId: string;
  actorName?: string | null;
  actorEmail?: string | null;
  action: string;
  targetId: string;
  targetLabel?: string | null;
  createdAt: string;
  details: unknown;
}
