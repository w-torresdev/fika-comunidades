-- 1. Extensão para busca fuzzy rápida (títulos de livros e nomes de clubes)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX idx_book_title_trgm ON "Book" USING GIN ("title" gin_trgm_ops);
CREATE INDEX idx_club_name_trgm  ON "Club" USING GIN ("name" gin_trgm_ops);

-- 2. Integridade exclusiva em Reaction (deve apontar para Post OU Comment, nunca ambos ou nenhum)
ALTER TABLE "Reaction"
  ADD CONSTRAINT chk_reaction_target
  CHECK (("postId" IS NOT NULL AND "commentId" IS NULL) OR ("postId" IS NULL AND "commentId" IS NOT NULL));

-- 3. Faixa válida de nota em Review (1 a 5 estrelas)
ALTER TABLE "Review"
  ADD CONSTRAINT chk_review_rating
  CHECK ("rating" >= 1 AND "rating" <= 5);

-- 4. Consistência de página/capítulo positivo em progresso e spoilers
ALTER TABLE "UserBook"
  ADD CONSTRAINT chk_user_book_page_non_negative
  CHECK ("currentPage" >= 0 AND ("currentChapter" IS NULL OR "currentChapter" >= 0));

ALTER TABLE "Post"
  ADD CONSTRAINT chk_post_spoiler_values
  CHECK (("spoilerPage" IS NULL OR "spoilerPage" > 0) AND ("spoilerChapter" IS NULL OR "spoilerChapter" > 0));
