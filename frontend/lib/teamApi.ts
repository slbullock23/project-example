import { apiFetch } from "./api";

// ── Types ─────────────────────────────────────────────────────────────────────

export type TeamOut = {
  id: number;
  name: string;
  description: string | null;
  invite_code: string;
  approval_threshold: number;
  created_at: string;
  member_count: number;
  pending_review_count: number;
  my_role: "owner" | "member" | "board" | null;
};

export type TeamMemberOut = {
  user_id: number;
  username: string;
  role: "owner" | "member" | "board";
  joined_at: string;
};

export type TeamDetailOut = {
  team: TeamOut;
  members: TeamMemberOut[];
};

export type ConfigReviewOut = {
  id: number;
  configuration_id: number;
  team_id: number;
  submitted_by: string;
  status: "pending" | "approved" | "rejected";
  submitted_at: string;
  vote_count: number;
  approve_count: number;
  run_name: string;
  iteration: number;
};

export type ReviewVoteOut = {
  voter_username: string;
  vote: "approve" | "reject";
  comment: string | null;
  voted_at: string;
};

export type ReviewDetailOut = {
  review: ConfigReviewOut;
  votes: ReviewVoteOut[];
};

// ── API ───────────────────────────────────────────────────────────────────────

export const teamApi = {
  createTeam: (payload: { name: string; description?: string; approval_threshold: number }) =>
    apiFetch<TeamOut>("/teams", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listMyTeams: () => apiFetch<TeamOut[]>("/teams"),

  getTeam: (teamId: number) => apiFetch<TeamDetailOut>(`/teams/${teamId}`),

  joinTeam: (invite_code: string) =>
    apiFetch<TeamOut>("/teams/join", {
      method: "POST",
      body: JSON.stringify({ invite_code }),
    }),

  changeMemberRole: (teamId: number, userId: number, role: string) =>
    apiFetch<TeamMemberOut>(`/teams/${teamId}/members/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  removeMember: (teamId: number, userId: number) =>
    apiFetch<void>(`/teams/${teamId}/members/${userId}`, { method: "DELETE" }),

  submitReview: (teamId: number, configuration_id: number) =>
    apiFetch<ConfigReviewOut>(`/teams/${teamId}/reviews`, {
      method: "POST",
      body: JSON.stringify({ configuration_id }),
    }),

  listReviews: (teamId: number, status?: string) =>
    apiFetch<ConfigReviewOut[]>(
      `/teams/${teamId}/reviews${status ? `?status=${status}` : ""}`
    ),

  getReview: (teamId: number, reviewId: number) =>
    apiFetch<ReviewDetailOut>(`/teams/${teamId}/reviews/${reviewId}`),

  castVote: (teamId: number, reviewId: number, vote: string, comment?: string) =>
    apiFetch<ConfigReviewOut>(`/teams/${teamId}/reviews/${reviewId}/vote`, {
      method: "POST",
      body: JSON.stringify({ vote, comment }),
    }),
};
