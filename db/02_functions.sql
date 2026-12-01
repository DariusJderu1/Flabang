
CREATE VIEW event_cards AS
SELECT
    e.id,
    e.title,
    e.city,
    e.address,
    e.start_at,
    e.end_at,
    e.status,
    e.capacity,
    e.category_id,
    c.name AS category,
    o.name AS organization,
    e.capacity - (
        SELECT count(*)
        FROM registrations r
        WHERE r.event_id = e.id AND r.status = 'REGISTERED'
    ) AS available_spots
FROM events e
LEFT JOIN categories c    ON c.id = e.category_id
LEFT JOIN organizations o ON o.id = e.organization_id;


CREATE FUNCTION filter_events(
    p_city        varchar DEFAULT NULL,
    p_category_id integer DEFAULT NULL,
    p_date        date    DEFAULT NULL
)
RETURNS SETOF event_cards
LANGUAGE sql
AS $$
    SELECT *
    FROM event_cards
    WHERE status = 'PUBLISHED'
      AND (p_city IS NULL        OR lower(city) = lower(p_city))
      AND (p_category_id IS NULL OR category_id = p_category_id)
      AND (p_date IS NULL        OR (start_at::date <= p_date AND end_at::date >= p_date))
    ORDER BY start_at;
$$;