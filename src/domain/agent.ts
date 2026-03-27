export type AgentStatus = 'idle' | 'active' | 'waiting' | 'offline';
export type AgentFocus = 'write' | 'read' | 'think' | 'review';

export interface AgentSnapshot {
  id: string;
  name: string;
  title: string;
  seatId: string;
  status: AgentStatus;
  focus: AgentFocus;
  toolLabel: string;
  accent: string;
}
