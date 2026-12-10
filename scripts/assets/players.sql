select p.slug, p.name, coalesce(s.position, p.position, ''), coalesce(t.slug, ''), coalesce(t.name, ''), coalesce(s."seasonId"::text, '')
from "Player" p
left join lateral (select se.position, se."teamId", se."seasonId" from "SquadEntry" se where se."playerId" = p.id order by se."seasonId" desc limit 1) s on true
left join "Team" t on t.id = s."teamId"
order by p.slug;
