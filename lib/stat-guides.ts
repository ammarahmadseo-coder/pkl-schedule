/**
 * Hand-written explanations for each Season 12 leaderboard. They explain what a
 * statistic means and how to read it. They contain no figures: every number on
 * the page is computed from the official leaderboard data.
 */
export type StatGuide = { what: string; how: string; why: string; read: string; rate?: boolean };

export const STAT_GUIDES: Record<string, StatGuide> = {
  "player-raid-points": {
    what: "Raid points are the points a raider earns on his own raids. They include touch points (each defender tagged and left behind before he returns to his half) and bonus points (earned by crossing the bonus line with a foot in the air while six or seven defenders are on court).",
    how: "Each successful raid adds the touch and bonus points from that raid. Points from an all-out are team points and are not credited to the raider. Technical points are not raid points either.",
    why: "Raiding wins matches in the PKL. A team's lead raider usually carries the attack, so this list is the quickest way to see which attackers mattered most over a season.",
    read: "Compare totals with the Matches column. A player who missed games can sit lower on totals but higher on the per-match average. Our raid points per match leaderboard shows that view.",
  },
  "player-tackle-points": {
    what: "Tackle points are the points a defender earns for stopping a raider in the defending half. A normal successful tackle earns 1 point; a super tackle, made with three or fewer defenders on court, earns 2.",
    how: "The point is credited to the defender who made the tackle.",
    why: "Defence decides close matches. A team that wins tackle points steadily keeps the opposition raider under pressure and sets up all-outs.",
    read: "Corner defenders often lead this list because they initiate many tackles. Compare totals with matches played, and use the tackle points per match list for a fairer view of players who missed games.",
  },
  "player-total-points": {
    what: "Total points are raid points and tackle points added together for one player.",
    how: "It is a simple sum. Team points such as all-out points and technical points are not included.",
    why: "It measures overall contribution in one number, so lead raiders and all-rounders who also tackle rise to the top.",
    read: "Raiders dominate this list because a single raid can earn several points while a tackle earns 1 or 2. Use the tackle points list to compare defenders fairly.",
  },
  "top-allrounder": {
    what: "This leaderboard ranks players registered as all-rounders by their total points: raid points plus tackle points.",
    how: "Only players whose official playing role is all-rounder are included, so a raider who also tackles does not appear here.",
    why: "All-rounders give a coach flexibility. A good one can raid when the main raider is out and still hold a position in defence.",
    read: "Look at the balance. Some all-rounders score mostly as raiders, while others earn a larger share from tackles. Check the player's page for the split.",
  },
  "super-10s": {
    what: "A Super 10 is a match in which a raider scores 10 or more raid points.",
    how: "Each match counts once, whether the raider finishes with 10 points or 25. Tackle points do not count towards a Super 10.",
    why: "It measures consistency at a high level. A raider with many Super 10s is regularly winning matches almost single-handedly.",
    read: "Compare Super 10s with matches played. A Super 10 in most of a player's matches is rarer and more valuable than a high total spread across a long season.",
  },
  "high-5s": {
    what: "A High 5 is a match in which a defender scores 5 or more tackle points.",
    how: "Each match counts once. Super tackles count as 2 tackle points, so they help a defender reach five.",
    why: "It is the defensive equivalent of a Super 10. Five tackle points in a match usually means a defender stopped the opposition's main raider more than once.",
    read: "High 5s are rarer than Super 10s because tackles are worth fewer points. A small gap between players on this list is still significant.",
  },
  "player-super-raids": {
    what: "A super raid is a single raid worth three or more points, usually from touching several defenders or combining touches with a bonus.",
    how: "Each raid that earns three or more points counts once, regardless of whether it earned three, four or more points.",
    why: "Super raids swing matches. They can revive teammates, set up an all-out and turn a deficit into a lead in a single raid.",
    read: "Super raids depend on opportunity. Raiders who come on when the opposition is short of defenders, or who raid often, get more chances.",
  },
  "player-super-tackles": {
    what: "A super tackle is a successful tackle made when the defending team has three or fewer players on court. It earns 2 points instead of 1.",
    how: "The 2 points are credited to the defender who made the tackle. Teams often attempt super tackles to avoid conceding an all-out.",
    why: "Super tackles are high-risk, high-reward plays. Winning them keeps a short-handed defence alive and revives teammates.",
    read: "A high count can partly reflect how often a team was down to three or fewer defenders. Read it together with the team's all-outs conceded.",
  },
  "player-successful-raids": {
    what: "A successful raid is a raid that earned at least one point for the raider.",
    how: "Each raid is counted once, however many points it earned. Empty raids and raids in which the raider was tackled are not successful raids.",
    why: "It shows how often a raider delivers, not just how many points he scored. It is a good measure of reliability.",
    read: "Compare with raid points. A raider with many successful raids but fewer points scores in ones and twos; a raider with fewer successful raids and more points relies on bigger raids.",
  },
  "player-successful-tackles": {
    what: "A successful tackle is a tackle that stops the raider from returning to his half.",
    how: "Each successful tackle is counted once for the defender credited with it. A super tackle counts as one successful tackle here even though it earns 2 points.",
    why: "It measures how often a defender wins his duel with a raider, which is the core job in defence.",
    read: "Compare with tackle points. The difference between the two lists is mostly super tackles, which earn an extra point.",
  },
  "player-dod-raid-points": {
    what: "A do-or-die raid is a team's third raid in a row without a point. The raider must score or he is declared out.",
    how: "This list counts raid points scored on do-or-die raids only.",
    why: "Do-or-die raids are the highest-pressure moments in a match. A raider who scores on them protects his team from losing a player and handing the opposition momentum.",
    read: "Teams that raid cautiously reach more do-or-die raids, so their raiders get more chances. Read this list alongside successful raids.",
  },
  "player-avg-raid-points": {
    what: "Raid points per match is a player's total raid points divided by the matches he played.",
    how: "It is total raid points divided by the matches shown in the Matches column.",
    why: "Averages are fairer than totals when players missed matches. They show who was most dangerous each time he took the court.",
    read: "Be careful with small samples. A player with only a few matches can post a high average that would be hard to keep up over a season. Check the Matches column.",
    rate: true,
  },
  "player-avg-tackle-points": {
    what: "Tackle points per match is a player's total tackle points divided by the matches he played.",
    how: "Super tackles count as 2 tackle points, so they raise the average.",
    why: "It levels the comparison between defenders who played every match and those who missed games through injury or rotation.",
    read: "Watch for small samples. A defender with very few matches can top this list with one strong game. Compare with the tackle points leaderboard.",
    rate: true,
  },
  "player-successful-raid-percent": {
    what: "Raid success rate is the percentage of a player's raids that earned at least one point.",
    how: "Successful raids divided by total raids, multiplied by 100. Empty raids and unsuccessful raids both lower the rate.",
    why: "It measures efficiency. A high rate means the raider rarely wastes a raid or gets caught.",
    read: "A raider who plays for empty raids to run down the clock can have a lower rate without playing badly. Players with few raids can post high rates, so check the Matches column.",
    rate: true,
  },
  "player-successful-tackle-percent": {
    what: "Tackle success rate is the percentage of a player's tackle attempts that succeeded.",
    how: "Successful tackles divided by tackle attempts, multiplied by 100.",
    why: "It shows how disciplined a defender is. Failed tackles give away points to the raider, so a high rate means a defender picks his moments well.",
    read: "This list is the most affected by small samples. A defender with only a handful of attempts can reach a very high rate. Compare with successful tackles and matches played.",
    rate: true,
  },
};
