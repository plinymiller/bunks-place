create schema if not exists bunks;
grant usage on schema bunks to anon, authenticated, service_role;
create table if not exists bunks.alumni_directory_settings (
  id text primary key,
  "profile_pending_message" text,
  "directory_locked_message" text,
  "data_decay_note" text,
  "yearly_nudge_enabled" boolean,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.alumni_directory_settings enable row level security;
revoke all on bunks.alumni_directory_settings from anon, authenticated;
grant all on bunks.alumni_directory_settings to service_role;
grant select on bunks.alumni_directory_settings to anon, authenticated;
drop policy if exists "public read" on bunks.alumni_directory_settings;
create policy "public read" on bunks.alumni_directory_settings for select to anon, authenticated using (true);
create table if not exists bunks.alumni_events (
  id text primary key,
  "slug" text,
  "title" text,
  "school_slug" text,
  "class_year" numeric,
  "date" text,
  "time_text" text,
  "location_text" text,
  "map_link" text,
  "description" text,
  "rsvp_link" text,
  "cover_photo_url" text,
  "recap_text" text,
  "recap_photo_urls" jsonb,
  "suggested_by" text,
  "visible" boolean,
  "review_status" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.alumni_events enable row level security;
revoke all on bunks.alumni_events from anon, authenticated;
grant all on bunks.alumni_events to service_role;
grant select on bunks.alumni_events to anon, authenticated;
drop policy if exists "public read" on bunks.alumni_events;
create policy "public read" on bunks.alumni_events for select to anon, authenticated using (review_status = 'approved' and coalesce(visible,true));
create table if not exists bunks.alumni_interests (
  id text primary key,
  "name" text,
  "school_slug" text,
  "class_year" numeric,
  "lives_in" text,
  "interest" text,
  "org_slug" text,
  "details" text,
  "contact_via_site" boolean,
  "review_status" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.alumni_interests enable row level security;
revoke all on bunks.alumni_interests from anon, authenticated;
grant all on bunks.alumni_interests to service_role;
create table if not exists bunks.alumni_notes (
  id text primary key,
  "slug" text,
  "author_name" text,
  "school_slug" text,
  "class_year" numeric,
  "kind" text,
  "title" text,
  "body" text,
  "photo_url" text,
  "date_text" text,
  "review_status" text,
  "visibility" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.alumni_notes enable row level security;
revoke all on bunks.alumni_notes from anon, authenticated;
grant all on bunks.alumni_notes to service_role;
create table if not exists bunks.alumni_profiles (
  id text primary key,
  "slug" text,
  "member_id" text,
  "full_name" text,
  "former_names" jsonb,
  "display_name" text,
  "photo_url" text,
  "school_slug" text,
  "class_year" numeric,
  "attended_not_graduated" boolean,
  "also_attended" jsonb,
  "activities" jsonb,
  "lives_in_city" text,
  "lives_in_state" text,
  "lives_in_country" text,
  "region" text,
  "employer" text,
  "job_title" text,
  "industry" text,
  "career_text" text,
  "achievements_text" text,
  "website_url" text,
  "contact_preference" text,
  "visibility" text,
  "show_photo_publicly" boolean,
  "newsletter_opt_in" boolean,
  "email" text,
  "phone" text,
  "mailing_address" text,
  "admin_notes" text,
  "interests" jsonb,
  "review_status" text,
  "last_confirmed_at" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.alumni_profiles enable row level security;
revoke all on bunks.alumni_profiles from anon, authenticated;
grant all on bunks.alumni_profiles to service_role;
create table if not exists bunks.archive_pages (
  id text primary key,
  "title" text,
  "original_url" text,
  "source_url" text,
  "category" text,
  "text" text,
  "text_url" text,
  "photos" jsonb,
  "links" jsonb,
  "status" text,
  "display_title" text,
  "slug" text,
  "section" text,
  "subsection" text,
  "summary" text,
  "summary_source" text,
  "chapter_number" numeric,
  "blocks" jsonb,
  "era_start_year" numeric,
  "era_end_year" numeric,
  "event_date" text,
  "people" jsonb,
  "places" jsonb,
  "tags" jsonb,
  "featured" boolean,
  "date_restored" text,
  "review_status" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.archive_pages enable row level security;
revoke all on bunks.archive_pages from anon, authenticated;
grant all on bunks.archive_pages to service_role;
grant select on bunks.archive_pages to anon, authenticated;
drop policy if exists "public read" on bunks.archive_pages;
create policy "public read" on bunks.archive_pages for select to anon, authenticated using (review_status = 'published' or status = 'unavailable');
create table if not exists bunks.class_notes (
  id text primary key,
  "school" text,
  "class_year" numeric,
  "kind" text,
  "title" text,
  "text" text,
  "photo_uris" jsonb,
  "video_url" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.class_notes enable row level security;
revoke all on bunks.class_notes from anon, authenticated;
grant all on bunks.class_notes to service_role;
create table if not exists bunks.class_years (
  id text primary key,
  "slug" text,
  "school_slug" text,
  "year" numeric,
  "title" text,
  "reunion_text" text,
  "reunion_date" text,
  "reunion_link" text,
  "committee_contact_name" text,
  "cover_photo_url" text,
  "intro" text,
  "visible" boolean,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.class_years enable row level security;
revoke all on bunks.class_years from anon, authenticated;
grant all on bunks.class_years to service_role;
grant select on bunks.class_years to anon, authenticated;
drop policy if exists "public read" on bunks.class_years;
create policy "public read" on bunks.class_years for select to anon, authenticated using (true);
create table if not exists bunks.column_articles (
  id text primary key,
  "column" text,
  "author" text,
  "date" text,
  "year" numeric,
  "title" text,
  "url" text,
  "keywords" text,
  "attribution" text,
  "note" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.column_articles enable row level security;
revoke all on bunks.column_articles from anon, authenticated;
grant all on bunks.column_articles to service_role;
grant select on bunks.column_articles to anon, authenticated;
drop policy if exists "public read" on bunks.column_articles;
create policy "public read" on bunks.column_articles for select to anon, authenticated using (true);
create table if not exists bunks.column_leads (
  id text primary key,
  "column" text,
  "author" text,
  "date" text,
  "year" numeric,
  "weekday" text,
  "page" text,
  "title" text,
  "matched" text,
  "status" text,
  "url" text,
  "source" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.column_leads enable row level security;
revoke all on bunks.column_leads from anon, authenticated;
grant all on bunks.column_leads to service_role;
create table if not exists bunks.comments (
  id text primary key,
  "post_id" text,
  "text" text,
  "author_name" text,
  "author_class_year" numeric,
  "hidden" boolean,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.comments enable row level security;
revoke all on bunks.comments from anon, authenticated;
grant all on bunks.comments to service_role;
create table if not exists bunks.community_orgs (
  id text primary key,
  "name" text,
  "slug" text,
  "logo" text,
  "blurb" text,
  "how_to_help" text,
  "button_label" text,
  "url" text,
  "fallback_contact" text,
  "order" numeric,
  "kind" text,
  "volunteer_url" text,
  "volunteer_note" text,
  "visible" boolean,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.community_orgs enable row level security;
revoke all on bunks.community_orgs from anon, authenticated;
grant all on bunks.community_orgs to service_role;
grant select on bunks.community_orgs to anon, authenticated;
drop policy if exists "public read" on bunks.community_orgs;
create policy "public read" on bunks.community_orgs for select to anon, authenticated using (true);
create table if not exists bunks.distinguished_alumni (
  id text primary key,
  "slug" text,
  "name" text,
  "school_slug" text,
  "class_year" numeric,
  "headline" text,
  "bio" text,
  "achievements_text" text,
  "inducted_year" numeric,
  "photo_url" text,
  "quote" text,
  "hero_slug" text,
  "person_slug" text,
  "visible" boolean,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.distinguished_alumni enable row level security;
revoke all on bunks.distinguished_alumni from anon, authenticated;
grant all on bunks.distinguished_alumni to service_role;
grant select on bunks.distinguished_alumni to anon, authenticated;
drop policy if exists "public read" on bunks.distinguished_alumni;
create policy "public read" on bunks.distinguished_alumni for select to anon, authenticated using (coalesce(visible,true));
create table if not exists bunks.donations (
  id text primary key,
  "donor_name" text,
  "donor_email" text,
  "charity" text,
  "amount" numeric,
  "message" text,
  "status" text,
  "payment_reference" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.donations enable row level security;
revoke all on bunks.donations from anon, authenticated;
grant all on bunks.donations to service_role;
create table if not exists bunks.guest_entries (
  id text primary key,
  "name" text,
  "email" text,
  "hometown" text,
  "message" text,
  "memory_of_bunk" text,
  "entry_type" text,
  "approved" boolean,
  "photo_url" text,
  "collection_id" text,
  "collection_title" text,
  "collection_url" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.guest_entries enable row level security;
revoke all on bunks.guest_entries from anon, authenticated;
grant all on bunks.guest_entries to service_role;
create table if not exists bunks.holiday_overrides (
  id text primary key,
  "theme_id" text,
  "year" numeric,
  "start_date" text,
  "end_date" text,
  "note" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.holiday_overrides enable row level security;
revoke all on bunks.holiday_overrides from anon, authenticated;
grant all on bunks.holiday_overrides to service_role;
grant select on bunks.holiday_overrides to anon, authenticated;
drop policy if exists "public read" on bunks.holiday_overrides;
create policy "public read" on bunks.holiday_overrides for select to anon, authenticated using (true);
create table if not exists bunks.hometown_heroes (
  id text primary key,
  "slug" text,
  "name" text,
  "rank" numeric,
  "grp" text,
  "years_text" text,
  "tagline" text,
  "known_for" text,
  "pages_count" numeric,
  "mentions_count" numeric,
  "counted_on" text,
  "appears_in" jsonb,
  "search_terms" jsonb,
  "person_slug" text,
  "visible" boolean,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.hometown_heroes enable row level security;
revoke all on bunks.hometown_heroes from anon, authenticated;
grant all on bunks.hometown_heroes to service_role;
grant select on bunks.hometown_heroes to anon, authenticated;
drop policy if exists "public read" on bunks.hometown_heroes;
create policy "public read" on bunks.hometown_heroes for select to anon, authenticated using (true);
create table if not exists bunks.members (
  id text primary key,
  "user_id" text,
  "username" text,
  "full_name" text,
  "maiden_name" text,
  "first_name" text,
  "last_name" text,
  "email" text,
  "schools" jsonb,
  "hometown" text,
  "school" text,
  "class_year" numeric,
  "phone" text,
  "street" text,
  "city" text,
  "state" text,
  "zip" text,
  "privacy_agreed" boolean,
  "guidelines_agreed" boolean,
  "newsletter_opt_in" boolean,
  "share_email" boolean,
  "share_phone" boolean,
  "share_location" boolean,
  "status" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.members enable row level security;
revoke all on bunks.members from anon, authenticated;
grant all on bunks.members to service_role;
create table if not exists bunks.nominations (
  id text primary key,
  "nominee_name" text,
  "school_slug" text,
  "class_year" numeric,
  "reason" text,
  "nominator_name" text,
  "review_status" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.nominations enable row level security;
revoke all on bunks.nominations from anon, authenticated;
grant all on bunks.nominations to service_role;
create table if not exists bunks.obituaries (
  id text primary key,
  "name" text,
  "birth_date" text,
  "death_date" text,
  "hometown" text,
  "url" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.obituaries enable row level security;
revoke all on bunks.obituaries from anon, authenticated;
grant all on bunks.obituaries to service_role;
grant select on bunks.obituaries to anon, authenticated;
drop policy if exists "public read" on bunks.obituaries;
create policy "public read" on bunks.obituaries for select to anon, authenticated using (true);
create table if not exists bunks.people (
  id text primary key,
  "name" text,
  "slug" text,
  "years" text,
  "short_bio" text,
  "portrait" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.people enable row level security;
revoke all on bunks.people from anon, authenticated;
grant all on bunks.people to service_role;
grant select on bunks.people to anon, authenticated;
drop policy if exists "public read" on bunks.people;
create policy "public read" on bunks.people for select to anon, authenticated using (true);
create table if not exists bunks.photo_identifications (
  id text primary key,
  "page_id" text,
  "page_slug" text,
  "photo_number" numeric,
  "photo_caption" text,
  "name" text,
  "email" text,
  "hometown" text,
  "identification" text,
  "how_known" text,
  "status" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.photo_identifications enable row level security;
revoke all on bunks.photo_identifications from anon, authenticated;
grant all on bunks.photo_identifications to service_role;
create table if not exists bunks.places (
  id text primary key,
  "name" text,
  "slug" text,
  "short_description" text,
  "photo" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.places enable row level security;
revoke all on bunks.places from anon, authenticated;
grant all on bunks.places to service_role;
grant select on bunks.places to anon, authenticated;
drop policy if exists "public read" on bunks.places;
create policy "public read" on bunks.places for select to anon, authenticated using (true);
create table if not exists bunks.posts (
  id text primary key,
  "kind" text,
  "title" text,
  "text" text,
  "photo_uris" jsonb,
  "caption" text,
  "year_taken" numeric,
  "people" text,
  "school" text,
  "class_year" numeric,
  "decade" text,
  "category" text,
  "hidden" boolean,
  "author_name" text,
  "author_class_year" numeric,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.posts enable row level security;
revoke all on bunks.posts from anon, authenticated;
grant all on bunks.posts to service_role;
create table if not exists bunks.products (
  id text primary key,
  "name" text,
  "slug" text,
  "category" text,
  "description" text,
  "price" numeric,
  "options" text,
  "lockup" numeric,
  "tagline" boolean,
  "images" jsonb,
  "status" text,
  "featured" boolean,
  "artwork_cleared" boolean,
  "buy_url" text,
  "sort_order" numeric,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.products enable row level security;
revoke all on bunks.products from anon, authenticated;
grant all on bunks.products to service_role;
grant select on bunks.products to anon, authenticated;
drop policy if exists "public read" on bunks.products;
create policy "public read" on bunks.products for select to anon, authenticated using (status in ('coming_soon','live'));
create table if not exists bunks.profile_update_requests (
  id text primary key,
  "requested_action" text,
  "existing_profile_slug" text,
  "submitter_note" text,
  "full_name" text,
  "former_names" jsonb,
  "display_name" text,
  "photo_url" text,
  "school_slug" text,
  "class_year" numeric,
  "attended_not_graduated" boolean,
  "also_attended" jsonb,
  "activities" jsonb,
  "lives_in_city" text,
  "lives_in_state" text,
  "lives_in_country" text,
  "region" text,
  "employer" text,
  "job_title" text,
  "industry" text,
  "career_text" text,
  "achievements_text" text,
  "website_url" text,
  "contact_preference" text,
  "visibility" text,
  "show_photo_publicly" boolean,
  "newsletter_opt_in" boolean,
  "email" text,
  "phone" text,
  "mailing_address" text,
  "interests" jsonb,
  "last_confirmed_at" text,
  "status" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.profile_update_requests enable row level security;
revoke all on bunks.profile_update_requests from anon, authenticated;
grant all on bunks.profile_update_requests to service_role;
create table if not exists bunks.reports (
  id text primary key,
  "target_type" text,
  "target_id" text,
  "post_id" text,
  "excerpt" text,
  "reason" text,
  "reporter_name" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.reports enable row level security;
revoke all on bunks.reports from anon, authenticated;
grant all on bunks.reports to service_role;
create table if not exists bunks.schools (
  id text primary key,
  "slug" text,
  "name" text,
  "short_name" text,
  "aliases" jsonb,
  "years_text" text,
  "note" text,
  "sort_order" numeric,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.schools enable row level security;
revoke all on bunks.schools from anon, authenticated;
grant all on bunks.schools to service_role;
grant select on bunks.schools to anon, authenticated;
drop policy if exists "public read" on bunks.schools;
create policy "public read" on bunks.schools for select to anon, authenticated using (true);
create table if not exists bunks.section_infos (
  id text primary key,
  "key" text,
  "description" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.section_infos enable row level security;
revoke all on bunks.section_infos from anon, authenticated;
grant all on bunks.section_infos to service_role;
grant select on bunks.section_infos to anon, authenticated;
drop policy if exists "public read" on bunks.section_infos;
create policy "public read" on bunks.section_infos for select to anon, authenticated using (true);
create table if not exists bunks.shop_interests (
  id text primary key,
  "email" text,
  "product_id" text,
  "product_name" text,
  "date" text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.shop_interests enable row level security;
revoke all on bunks.shop_interests from anon, authenticated;
grant all on bunks.shop_interests to service_role;
create table if not exists bunks.themes (
  id text primary key,
  "name" text,
  "type" text,
  "rule" text,
  "holiday_key" text,
  "month" numeric,
  "day" numeric,
  "weekday" numeric,
  "nth" numeric,
  "days_before" numeric,
  "days_after" numeric,
  "start_date" text,
  "end_date" text,
  "priority" numeric,
  "primary_color" text,
  "accent_color" text,
  "hero_image" text,
  "headline" text,
  "subtext" text,
  "decoration" text,
  "tone" text,
  "active" boolean,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_id text,
  is_sample boolean default false
);
alter table bunks.themes enable row level security;
revoke all on bunks.themes from anon, authenticated;
grant all on bunks.themes to service_role;
grant select on bunks.themes to anon, authenticated;
drop policy if exists "public read" on bunks.themes;
create policy "public read" on bunks.themes for select to anon, authenticated using (true);
create index if not exists obit_name_idx on bunks.obituaries (lower(name));
create index if not exists col_year_idx on bunks.column_articles (year);
create unique index if not exists archive_slug_idx on bunks.archive_pages (slug) where slug is not null and slug <> '';
