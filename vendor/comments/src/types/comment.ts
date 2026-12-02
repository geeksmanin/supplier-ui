export interface CommentUser {
  id: string;
  name: string;
}

export interface CommentImage {
  url: string;
}

export interface Comment {
  id: string;
  tenant_code: string;
  entity_name: string;
  entity_id: string;
  parent_comment_id?: string | null;
  content: string;
  images?: CommentImage[];
  replies?: Comment[];
  created_at: string;
  created_by: CommentUser;
  updated_at: string;
  updated_by: CommentUser;
}

export interface CreateCommentPayload {
  entity_name: string;
  entity_id: string;
  parent_comment_id?: string;
  content: string;
  images?: CommentImage[];
}
