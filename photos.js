// Written by add_photos.py. Text can be edited by hand; keep the double quotes and commas.
const PHOTOS = {
  "about": [
    {
      "file": "2025-03-05-belgium.jpg",
      "date": "2025-03-05 13:11",
      "text": "Ghent, Belgium"
    },
    {
      "file": "2026-08-14-aloha.jpg",
      "date": "2026-08-14 14:10",
      "text": "San Luis Obispo, California"
    },
    {
      "file": "2026-12-15-bigmac.jpg",
      "date": "2026-12-15 16:22",
      "text": "Big Mac Statue"
    },
    {
      "file": "2025-12-29-calling.jpg",
      "date": "2025-12-29 15:14",
      "text": "Ring ring"
    },
    {
      "file": "2024-12-26-dog.jpg",
      "date": "2024-12-26 18:16",
      "text": "What the dog doing"
    },
    {
      "file": "2024-12-25-eating.jpg",
      "date": "2024-12-25 08:33",
      "text": "Chengdu eats"
    },
    {
      "file": "2025-05-11-grad.jpg",
      "date": "2025-05-11 18:03",
      "text": "Graduating on the T"
    },
    {
      "file": "2026-05-10-hiking.jpg",
      "date": "2026-05-10 14:59",
      "text": "Dudes go on 1 hike and start calling food \"fuel\""
    },
    {
      "file": "2025-12-14-mom.jpg",
      "date": "2025-12-14 16:01",
      "text": "My mom"
    },
    {
      "file": "2025-12-27-museum.jpg",
      "date": "2025-12-27 15:09",
      "text": "Life immitates art"
    },
    {
      "file": "2025-03-06-selfieccino.jpg",
      "date": "2025-03-06 11:51",
      "text": "#Selfieccino"
    },
    {
      "file": "2024-12-20-snowman.jpg",
      "date": "2024-12-20 23:44",
      "text": "Snowman building at 4am"
    },
    {
      "file": "2022-11-25-tpass.jpg",
      "date": "2022-11-25 20:53",
      "text": "CharlieCard supremacy"
    },
    {
      "file": "2025-11-27-turkey.jpg",
      "date": "2025-11-27 18:25",
      "text": "Turkey wgat it is"
    },
    {
      "file": "2026-02-14-dl.jpg",
      "date": "2026-02-14 23:17",
      "text": "License photo"
    }
  ],
  "food": [
    {
      "file": "2026-08-19-babaganoush.jpg",
      "date": "2026-08-19 11:41",
      "text": "Baba ganoush"
    },
    {
      "file": "2025-11-03-beef-bourguignon.jpg",
      "date": "2025-11-03 11:54",
      "text": "Beef bourguignon"
    },
    {
      "file": "2024-11-28-beef-wellington.jpg",
      "date": "2024-11-28 16:27",
      "text": "Beef Wellington"
    },
    {
      "file": "2025-01-22-braised-shortribs.jpg",
      "date": "2025-01-22 19:28",
      "text": "Braised short ribs"
    },
    {
      "file": "2025-03-18-chicken-pasta.jpg",
      "date": "2025-03-18 18:37",
      "text": "Chicken pasta"
    },
    {
      "file": "2025-05-15-chicken-pasta2.jpg",
      "date": "2025-05-15 12:45",
      "text": "Chicken pasta"
    },
    {
      "file": "2025-06-07-chicken-piccata-orzo.jpg",
      "date": "2025-06-07 13:13",
      "text": "Chicken piccata with orzo"
    },
    {
      "file": "2024-12-08-chicken-soup.jpg",
      "date": "2024-12-08 18:21",
      "text": "Chicken soup"
    },
    {
      "file": "2025-08-27-chinese-shakshuka.jpg",
      "date": "2025-08-27 12:40",
      "text": "Chinese-inspired shakshuka with chinese sausage & seasonings"
    },
    {
      "file": "2025-10-16-dahl-soup.jpg",
      "date": "2025-10-16 11:54",
      "text": "Dahl soup"
    },
    {
      "file": "2025-05-03-huiguorou.jpg",
      "date": "2025-05-03 18:15",
      "text": "Huiguorou or twice cooked pork"
    },
    {
      "file": "2026-04-09-huiguorou2.jpg",
      "date": "2026-04-09 13:34",
      "text": "Huiguorou or twice cooked pork v2"
    },
    {
      "file": "2026-11-09-japanese-curry.jpg",
      "date": "2026-11-09 17:15",
      "text": "Japanese curry with chicken"
    },
    {
      "file": "2026-03-12-kare-kare.jpg",
      "date": "2026-03-12 17:13",
      "text": "Kare-kare"
    },
    {
      "file": "2026-12-04-lamb-meatballs.jpg",
      "date": "2026-12-04 16:37",
      "text": "Lamb-walnut meatballs with yogurt and cilantro sauce"
    },
    {
      "file": "2026-05-03-mapo-tofu-udon.jpg",
      "date": "2026-05-03 12:21",
      "text": "Trendy mapo tofu udon"
    },
    {
      "file": "2026-08-17-muhammara.jpg",
      "date": "2026-08-17 12:00",
      "text": "Muhammara"
    },
    {
      "file": "2025-12-16-ossobuco.jpg",
      "date": "2025-12-16 12:38",
      "text": "Ossobuco (I will strain or blend the soffritto next time)"
    },
    {
      "file": "2026-12-21-persian-lamb-shanks.jpg",
      "date": "2026-12-21 12:50",
      "text": "Persian lamb shanks"
    },
    {
      "file": "2025-07-14-pesto-pasta.jpg",
      "date": "2025-07-14 13:02",
      "text": "Pesto pasta"
    },
    {
      "file": "2026-09-07-plov.jpg",
      "date": "2026-09-07 19:47",
      "text": "Xinjiang Lamb Pilaf (Plov)"
    },
    {
      "file": "2025-06-29-prosciutto-pearjam-sandwich.jpg",
      "date": "2025-06-29 18:07",
      "text": "Prosciutto and pear jam sandwich"
    },
    {
      "file": "2025-06-02-sausage-pasta.jpg",
      "date": "2025-06-02 20:10",
      "text": "Sausage pasta"
    },
    {
      "file": "2025-06-15-sausage-pasta2.jpg",
      "date": "2025-06-15 11:23",
      "text": "Sausage pasta"
    },
    {
      "file": "2025-07-30-sausage-pasta3.jpg",
      "date": "2025-07-30 14:00",
      "text": "Sausage pasta"
    },
    {
      "file": "2025-08-09-steak.jpg",
      "date": "2025-08-09 19:02",
      "text": "Steak"
    },
    {
      "file": "2025-10-07-steak2.jpg",
      "date": "2025-10-07 17:46",
      "text": "Steak"
    },
    {
      "file": "2025-05-10-steak-chimichurri-sandwich.jpg",
      "date": "2025-05-10 11:09",
      "text": "Steak chimichurri sandwich"
    },
    {
      "file": "2025-02-04-taiwanese-steak.jpg",
      "date": "2025-02-04 18:10",
      "text": "Taiwanese-inspired soy-marinated steak"
    },
    {
      "file": "2025-11-08-thai-red-curry.jpg",
      "date": "2025-11-08 13:04",
      "text": "Thai red curry with chicken"
    },
    {
      "file": "2025-11-27-thanksgiving-turkey.jpg",
      "date": "2025-11-27 15:50",
      "text": "Thanksgiving turkey"
    }
  ],
  "gallery": [
    {
      "file": "2026-09-07-pittsburgh.jpg",
      "date": "2026-09-07 13:26",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-09-19-pittsburgh.jpg",
      "date": "2026-09-19 20:30",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-10-13-philadelphia.jpg",
      "date": "2026-10-13 22:26",
      "text": "Philadelphia, Pennsylvania"
    },
    {
      "file": "2026-10-14-philadelphia.jpg",
      "date": "2026-10-14 10:49",
      "text": "Philadelphia, Pennsylvania"
    },
    {
      "file": "2026-10-15-philadelphia.jpg",
      "date": "2026-10-15 14:07",
      "text": "Philadelphia, Pennsylvania"
    },
    {
      "file": "2026-11-29-pittsburgh.jpg",
      "date": "2026-11-29 17:12",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-12-11-indianapolis.jpg",
      "date": "2026-12-11 15:47",
      "text": "Indianapolis, Indiana"
    },
    {
      "file": "2026-12-15-fallingwater.jpg",
      "date": "2026-12-15 14:54",
      "text": "Fallingwater, Pennsylvania"
    },
    {
      "file": "2026-12-15-pittsburgh.jpg",
      "date": "2026-12-15 17:16",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-07-19-turkey-run.jpg",
      "date": "2026-07-19 10:26",
      "text": "Turkey Run State Park, Indiana"
    },
    {
      "file": "2026-07-19-turkey-run-2.jpg",
      "date": "2026-07-19 10:30",
      "text": "Turkey Run State Park, Indiana"
    },
    {
      "file": "2025-03-05-ghent.jpg",
      "date": "2025-03-05 11:25",
      "text": "Ghent, Belgium"
    },
    {
      "file": "2025-03-05-ghent-2.jpg",
      "date": "2025-03-05 18:48",
      "text": "Ghent, Belgium"
    },
    {
      "file": "2025-03-06-bruges.jpg",
      "date": "2025-03-06 15:36",
      "text": "Bruges, Belgium"
    },
    {
      "file": "2025-03-06-bruges-2.jpg",
      "date": "2025-03-06 17:57",
      "text": "Bruges, Belgium"
    },
    {
      "file": "2025-03-06-ghent.jpg",
      "date": "2025-03-06 20:11",
      "text": "Ghent, Belgium"
    },
    {
      "file": "2025-03-06-ghent-2.jpg",
      "date": "2025-03-06 20:20",
      "text": "Ghent, Belgium"
    },
    {
      "file": "2025-03-07-antwerp.jpg",
      "date": "2025-03-07 11:25",
      "text": "Antwerp, Belgium"
    },
    {
      "file": "2025-03-07-antwerp-2.jpg",
      "date": "2025-03-07 11:26",
      "text": "Antwerp, Belgium"
    },
    {
      "file": "2025-03-08-antwerp.jpg",
      "date": "2025-03-08 17:55",
      "text": "Antwerp, Belgium"
    },
    {
      "file": "2025-04-04-mgh_navy.jpg",
      "date": "2025-04-04 10:58",
      "text": "MGH at the Navy Yard @ Boston, Massachusetts"
    },
    {
      "file": "2025-09-07-pittsburgh.jpg",
      "date": "2025-09-07 19:55",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2025-09-29-pittsburgh.jpg",
      "date": "2025-09-29 19:10",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-01-01-mexico-city.jpg",
      "date": "2026-01-01 14:58",
      "text": "Mexico City, Mexico"
    },
    {
      "file": "2025-11-19-pittsburgh.jpg",
      "date": "2025-11-19 13:32",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2025-12-25-mexico-city.jpg",
      "date": "2025-12-25 17:40",
      "text": "Mexico City, Mexico"
    },
    {
      "file": "2025-12-26-mexico-city.jpg",
      "date": "2025-12-26 14:23",
      "text": "Mexico City, Mexico"
    },
    {
      "file": "2025-12-27-mexico-city.jpg",
      "date": "2025-12-27 13:56",
      "text": "Mexico City, Mexico"
    },
    {
      "file": "2025-12-27-mexico-city-2.jpg",
      "date": "2025-12-27 14:37",
      "text": "Mexico City, Mexico"
    },
    {
      "file": "2025-12-28-mexico-city.jpg",
      "date": "2025-12-28 12:02",
      "text": "Mexico City, Mexico"
    },
    {
      "file": "2026-01-01-mexico-city-2.jpg",
      "date": "2026-01-01 10:42",
      "text": "Mexico City, Mexico"
    },
    {
      "file": "2026-01-24-pittsburgh.jpg",
      "date": "2026-01-24 16:06",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-01-26-pittsburgh.jpg",
      "date": "2026-01-26 18:57",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-01-26-pittsburgh-2.jpg",
      "date": "2026-01-26 19:06",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-02-22-pittsburgh.jpg",
      "date": "2026-02-22 17:27",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-02-23-pittsburgh.jpg",
      "date": "2026-02-23 18:42",
      "text": "Pittsburgh, Pennsylvania"
    },
    {
      "file": "2026-03-01-fortnite.jpg",
      "date": "2026-03-01 20:40",
      "text": "Fort"
    },
    {
      "file": "2026-03-03-new-york.jpg",
      "date": "2026-03-03 18:33",
      "text": "New York, New York"
    },
    {
      "file": "2026-06-09-indianapolis.jpg",
      "date": "2026-06-09 21:02",
      "text": "Indianapolis, Indiana"
    },
    {
      "file": "2026-06-28-prague.jpg",
      "date": "2026-06-28 22:45",
      "text": "Prague, Czechia"
    },
    {
      "file": "2026-07-01-vienna.jpg",
      "date": "2026-07-01 11:37",
      "text": "Vienna, Austria"
    },
    {
      "file": "2026-07-01-vienna-2.jpg",
      "date": "2026-07-01 15:42",
      "text": "Vienna, Austria"
    },
    {
      "file": "2026-07-02-vienna.jpg",
      "date": "2026-07-02 15:37",
      "text": "Vienna, Austria"
    },
    {
      "file": "2026-07-03-budapest.jpg",
      "date": "2026-07-03 21:16",
      "text": "Budapest, Hungary"
    },
    {
      "file": "2026-07-04-budapest.jpg",
      "date": "2026-07-04 14:00",
      "text": "Budapest, Hungary"
    },
    {
      "file": "2026-07-24-indianapolis.jpg",
      "date": "2026-07-24 22:22",
      "text": "Indianapolis, Indiana"
    }
  ]
};
