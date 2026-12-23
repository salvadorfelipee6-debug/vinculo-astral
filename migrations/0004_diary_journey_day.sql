ALTER TABLE diaries ADD COLUMN journey_day INTEGER CHECK(journey_day BETWEEN 1 AND 21);
