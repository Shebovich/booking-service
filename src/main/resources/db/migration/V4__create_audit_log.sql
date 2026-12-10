-- День 5, propagation. Журнал аудита: сюда пишем «что произошло», даже если основная операция откатилась.
-- id генерирует база (identity), поэтому у новой записи в Kotlin id = null и Spring Data вызовет persist без лишнего select.
create table audit_log (
    id         bigint generated always as identity primary key,
    message    text        not null,
    created_at timestamptz not null
);
