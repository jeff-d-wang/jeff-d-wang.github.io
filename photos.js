// Written by add_photos.py. Text can be edited by hand; keep the double quotes and commas.
const PHOTOS = {
  "about": [
    {
      "file": "2025-03-05-belgium.jpg",
      "date": "2025-03-05 13:11",
      "text": "Jeffrey in sunglasses beside a canal in Belgium"
    },
    {
      "file": "2026-08-14-aloha.jpg",
      "date": "2026-08-14 14:10",
      "text": "Jeffrey striking a pose on a rock by the water"
    },
    {
      "file": "2026-12-15-bigmac.jpg",
      "date": "2026-12-15 16:22",
      "text": "Jeffrey eating in front of a giant Big Mac statue"
    },
    {
      "file": "2025-12-29-calling.jpg",
      "date": "2025-12-29 15:14",
      "text": "Jeffrey in the water holding a rock to his ear like a phone"
    },
    {
      "file": "2024-12-26-dog.jpg",
      "date": "2024-12-26 18:16",
      "text": "Jeffrey on a couch holding a small dog"
    },
    {
      "file": "2024-12-25-eating.jpg",
      "date": "2024-12-25 08:33",
      "text": "Jeffrey eating breakfast at a restaurant"
    },
    {
      "file": "2025-05-11-grad.jpg",
      "date": "2025-05-11 18:03",
      "text": "Jeffrey at graduation wearing honor cords and a money lei"
    },
    {
      "file": "2026-05-10-hiking.jpg",
      "date": "2026-05-10 14:59",
      "text": "Jeffrey crouching on mossy rocks by a stream"
    },
    {
      "file": "2025-12-14-mom.jpg",
      "date": "2025-12-14 16:01",
      "text": "Jeffrey and his mom taking a selfie"
    },
    {
      "file": "2025-12-27-museum.jpg",
      "date": "2025-12-27 15:09",
      "text": "Jeffrey behind a white sculpture in a museum"
    },
    {
      "file": "2025-03-06-selfieccino.jpg",
      "date": "2025-03-06 11:51",
      "text": "A latte with Jeffrey's selfie printed in the foam"
    },
    {
      "file": "2024-12-20-snowman.jpg",
      "date": "2024-12-20 23:44",
      "text": "Jeffrey beside a snowman at night"
    },
    {
      "file": "2022-11-25-tpass.jpg",
      "date": "2022-11-25 20:53",
      "text": "Instant photo of Jeffrey holding up a card"
    },
    {
      "file": "2025-11-27-turkey.jpg",
      "date": "2025-11-27 18:25",
      "text": "Jeffrey holding a tray of roast turkey"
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
      "text": "Chinese shakshuka"
    },
    {
      "file": "2025-10-16-dahl-soup.jpg",
      "date": "2025-10-16 11:54",
      "text": "Dahl soup"
    },
    {
      "file": "2025-05-03-huiguorou.jpg",
      "date": "2025-05-03 18:15",
      "text": "Huiguorou"
    },
    {
      "file": "2026-04-09-huiguorou2.jpg",
      "date": "2026-04-09 13:34",
      "text": "Huiguorou"
    },
    {
      "file": "2026-11-09-japanese-curry.jpg",
      "date": "2026-11-09 17:15",
      "text": "Japanese curry"
    },
    {
      "file": "2026-03-12-kare-kare.jpg",
      "date": "2026-03-12 17:13",
      "text": "Kare-kare"
    },
    {
      "file": "2026-12-04-lamb-meatballs.jpg",
      "date": "2026-12-04 16:37",
      "text": "Lamb meatballs"
    },
    {
      "file": "2026-05-03-mapo-tofu-udon.jpg",
      "date": "2026-05-03 12:21",
      "text": "Mapo tofu udon"
    },
    {
      "file": "2026-08-17-muhammara.jpg",
      "date": "2026-08-17 12:00",
      "text": "Muhammara"
    },
    {
      "file": "2025-12-16-ossobuco.jpg",
      "date": "2025-12-16 12:38",
      "text": "Ossobuco"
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
      "text": "Plov"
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
      "text": "Taiwanese steak"
    },
    {
      "file": "2025-11-08-thai-red-curry.jpg",
      "date": "2025-11-08 13:04",
      "text": "Thai red curry"
    },
    {
      "file": "2025-11-27-thanksgiving-turkey.jpg",
      "date": "2025-11-27 15:50",
      "text": "Thanksgiving turkey"
    }
  ],
  "gallery": []
};
