export interface Item {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface Snippet extends Item {
  title: string;
  language: string;
  code: string;
  tags: string[];
}

export interface Project extends Item {
  name: string;
}

export type TaskStatus = "todo" | "doing" | "done";
export type Priority = "low" | "normal" | "high";

export interface Task extends Item {
  projectId: string;
  title: string;
  note: string;
  status: TaskStatus;
  priority: Priority;
  /** YYYY-MM-DD, or empty. */
  due: string;
}

export type Stage = "new" | "exploring" | "planned" | "dropped";

export interface Idea extends Item {
  title: string;
  note: string;
  stage: Stage;
}

export type ReviewStatus = "open" | "changes" | "approved";

export interface Review extends Item {
  repo: string;
  number: number;
  title: string;
  author: string;
  status: ReviewStatus;
  /** File path to note. The empty path is the note on the whole pull request. */
  notes: Record<string, string>;
}

export interface Workspace {
  snippets: Snippet[];
  projects: Project[];
  tasks: Task[];
  ideas: Idea[];
  reviews: Review[];
}

export type Collection = keyof Workspace;
export type Fields<C extends Collection> = Omit<Workspace[C][number], keyof Item>;
