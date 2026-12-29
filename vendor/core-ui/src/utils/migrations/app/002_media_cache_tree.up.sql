ALTER TABLE media_cache ADD COLUMN file_name TEXT NOT NULL DEFAULT '';
ALTER TABLE media_cache ADD COLUMN folder_path TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_media_cache_folder ON media_cache(folder_path, last_accessed_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_cache_filename ON media_cache(file_name);
