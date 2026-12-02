-- Run once in Supabase → SQL editor.
create table topics (
  id   serial primary key,
  name text not null unique
);
create table questions (
  id       serial primary key,
  topic_id int not null references topics(id) on delete cascade,
  text     text not null
);
create index on questions(topic_id);

-- Public can only read; organizers edit through the Supabase dashboard.
alter table topics    enable row level security;
alter table questions enable row level security;
create policy "public read" on topics    for select using (true);
create policy "public read" on questions for select using (true);

insert into topics (name) values
  ('Travel'), ('Food'), ('Childhood'), ('Dreams & Goals'), ('Hobbies');

insert into questions (topic_id, text)
select t.id, q.text from topics t join (values
  ('Travel', 'What is the best trip you have ever taken?'),
  ('Travel', 'Where would you go tomorrow if money were no issue?'),
  ('Travel', 'Beach, mountains or city — and why?'),
  ('Travel', 'What is the strangest thing that happened to you while traveling?'),
  ('Travel', 'Which place surprised you the most?'),
  ('Travel', 'Do you plan every detail or just go?'),
  ('Travel', 'What is a place everyone loves that you did not?'),
  ('Travel', 'What souvenir do you still keep?'),
  ('Travel', 'Would you rather travel alone or with friends?'),
  ('Travel', 'Which country would you like to live in for a year?'),
  ('Food', 'What dish reminds you of home?'),
  ('Food', 'What is your go-to comfort food?'),
  ('Food', 'What food could you never give up?'),
  ('Food', 'What is the most unusual thing you have ever eaten?'),
  ('Food', 'Can you cook one dish really well? Which one?'),
  ('Food', 'Sweet or savory breakfast?'),
  ('Food', 'Which food did you hate as a kid but love now?'),
  ('Food', 'If you opened a restaurant, what would it serve?'),
  ('Food', 'What is the best meal you have ever had?'),
  ('Food', 'Coffee, tea or neither?'),
  ('Childhood', 'What did you want to be when you grew up?'),
  ('Childhood', 'What was your favorite game as a kid?'),
  ('Childhood', 'Which cartoon or book shaped you?'),
  ('Childhood', 'What is a childhood memory that always makes you smile?'),
  ('Childhood', 'Were you a quiet kid or a troublemaker?'),
  ('Childhood', 'What was your first pet, or the pet you wanted?'),
  ('Childhood', 'Which teacher do you still remember and why?'),
  ('Childhood', 'What toy would you buy again today?'),
  ('Childhood', 'What did summers look like for you growing up?'),
  ('Childhood', 'What is something you believed as a kid that was totally wrong?'),
  ('Dreams & Goals', 'What is one thing you want to learn this year?'),
  ('Dreams & Goals', 'What would you do if you knew you could not fail?'),
  ('Dreams & Goals', 'What does a perfect ordinary day look like for you?'),
  ('Dreams & Goals', 'What is on the top of your bucket list?'),
  ('Dreams & Goals', 'What are you most proud of so far?'),
  ('Dreams & Goals', 'Where do you see yourself in five years?'),
  ('Dreams & Goals', 'What habit would you like to build?'),
  ('Dreams & Goals', 'If you could master any skill instantly, which one?'),
  ('Dreams & Goals', 'What small thing would make your life noticeably better?'),
  ('Dreams & Goals', 'Who inspires you and why?'),
  ('Hobbies', 'What do you do to relax?'),
  ('Hobbies', 'What hobby have you always wanted to try?'),
  ('Hobbies', 'What could you talk about for an hour without preparation?'),
  ('Hobbies', 'What was the last thing you got really excited about?'),
  ('Hobbies', 'Favorite book, movie or series of the last year?'),
  ('Hobbies', 'Do you play any sport or instrument?'),
  ('Hobbies', 'Weekend: adventure or sofa?'),
  ('Hobbies', 'What hobby did you drop and miss?'),
  ('Hobbies', 'What is a skill you taught yourself?'),
  ('Hobbies', 'What is the nerdiest thing you love?')
) as q(topic, text) on q.topic = t.name;
