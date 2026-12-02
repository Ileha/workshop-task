-- Tables for the local SQLite database. server.py runs this, then seed.sql.
create table topics (
  id   integer primary key,
  name text not null unique
);
create table questions (
  id       integer primary key,
  topic_id integer not null references topics(id) on delete cascade,
  text     text not null
);
create index questions_topic_id on questions(topic_id);
