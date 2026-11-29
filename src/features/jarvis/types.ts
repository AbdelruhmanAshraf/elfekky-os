export type AgentStatus = "active" | "standby" | "busy" | "offline";

export interface AgentItem {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  statusText: string;
  color: string;
  icon: string;
  activity: string;
  tasksCompleted: number;
  memoryUsage: string;
  latency: string;
}

export type FeedTagType = "LIVE" | "WARN" | "TIP" | "ALERT";

export interface FeedItem {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  tag: string;
  tagType: FeedTagType;
  time: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface TimelineTask {
  id: string;
  time: string;
  title: string;
  status: "done" | "active" | "upcoming";
  eta: string;
  progressPercent: number;
}

export interface LlmProvider {
  id: string;
  name: string;
  status: "connected" | "not_linked" | "standby";
  statusLabel: string;
  color: string;
  model: string;
  latency?: string;
}

export interface SystemStats {
  cpu: number;
  ram: number;
  disk: number;
  temperature: string;
  uptime: string;
  networkLatency: string;
  weather: {
    temp: string;
    condition: string;
    location: string;
  };
}
