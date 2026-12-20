/* ================================================================
   blogs.js  —  YOUR CONTENT LIVES HERE
   ────────────────────────────────────────────────────────────────
   Edit BLOG_POSTS below to add your blog entries.

   Photos support local file paths (e.g. 'photos/myshot.jpg')
   or any full URL. No other files need to be touched.
================================================================ */


/* ════════════════════════════════════════════════════════════════
   BLOG POSTS
   ────────────────────────────────────────────────────────────────
   NEWEST POST FIRST  →  paste new posts at the very top of the
   array so they appear first in the blog list.

   ── SINGLE-DAY POST (simple) ─────────────────────────────────
   {
     id:      'post-XXX',            ← must be unique
     emoji:   '✦',                   ← shown on the blog list card
     title:   'Post Title',
     date:    'Month YYYY',          ← shown on the list + post
     excerpt: 'One line preview shown on the blog list.',
     photos:  [
       { src: 'photos/blog/a.jpg', caption: 'optional caption' },
     ],
     content: `Write freely here.

   A blank line between paragraphs is all you need.
   No HTML necessary.`,
   },

   ── MULTI-DAY POST (e.g. a trip diary) ───────────────────────
   {
     id:      'post-XXX',
     emoji:   '🌿',
     title:   'Vermont — Hack Club Intern',
     date:    'March 2026',
     excerpt: 'One line preview.',
     days: [
       {
         label:   'Day 1 — Arrival',      ← shown as section heading
         date:    'March 1, 2026',         ← optional sub-date
         photos:  [
           { src: 'photos/day1.jpg', caption: 'first impressions' },
         ],
         content: `Your day 1 writing here.`,
       },
       {
         label:   'Day 2 — Settling In',
         date:    'March 2, 2026',
         photos:  [],                      ← empty = no photos section
         content: `Day 2 writing...`,
       },
     ],
   },

   ── PHOTOS TIP ────────────────────────────────────────────────
   • Local path:  'photos/blog/my-shot.jpg'   (create a /photos/blog/ folder)
   • Full URL:    'https://...'
   • Leave photos: [] for posts without images — no section appears.
════════════════════════════════════════════════════════════════ */
const BLOG_POSTS = [

  // ── Paste new posts above this line — newest first ─────────

  {
    id:      'post-003',
    emoji:   '🌲',
    title:   'Burlington, Vermont: Interning at HCB',
    date:    'July 2026',
    excerpt: 'Almost a month at HQ with the team behind HCB, plus a 2am Greyhound to Boston.',
    days: [
      {
        label:   'Getting there',
        date:    'June 2026',
        photos:  [],
        content: `I've been working on HCB from Dubai for a while now. Most of that work happens in Slack threads, Intercom tickets and calls at odd hours, with people I had only ever seen as profile pictures. This summer that changed. I flew out to Burlington, Vermont and spent almost a month working in person with the team that builds and runs HCB.

The trip started months before the flight. My US visa got approved in February, way faster than I expected (I'm still calling it luck), and I got it stamped in my passport in March. After that it was waivers, travel dates and a lot of "can everyone share their arrival dates" messages.

Then the actual travel day happened. I had a layover in Chicago, and my last flight to Burlington got delayed three times. At one point people around me were booking flights for 7am the next morning and the airline was talking about getting a new plane "from the hangar or something". I finally landed in the middle of the night with no SIM card, no roaming and a taxi that got cancelled on me. One of the other interns got someone to open the dorm door for me, and I got about four hours of sleep before my first day at HCB.

Not the smoothest start! But the next day I got a US SIM, found out I had 5G all over town, and things got a lot better from there.`,
      },
      {
        label:   'The work',
        date:    'June to July 2026',
        photos:  [
          { src: 'photos/blog/hcb-summer/funky-mel.jpg', caption: 'found this on a street box in my first week. it felt like a sign' },
        ],
        content: `I work on the operations side of HCB, so my days looked a lot like my normal work, just with everyone in the same room. Onboarding calls with new organizations joining HCB. Intercom emails and support questions in the #hcb Slack channel. Unallocated donations, which means figuring out where money should go when it shows up without clear instructions.

I also helped train new ops contributors. New teammates shadowed my calls to learn how they work. On the very first day both of my calls were no-shows, so the people shadowing me sat through absolutely nothing. We laughed about it and they found someone else to shadow.

On the side I ran HCB's Instagram and made a reel at the office called "things when your boss is watching". I matched transactions in Steelyard, a tool one of the other interns built, while he decided to match all the $0.01 transactions "for precision". Near the end I presented the Ops slide at the weekly team sync in person, which felt very different from doing it over a call.

The biggest thing I took away from the work was seeing how decisions actually get made. Over Slack you only see the final answer. In the office you see the conversation that gets there, who gets pulled in, and how fast a problem goes from "huh" to fixed. It made me better at my own job, and I still think about it when I answer tickets now.`,
      },
      {
        label:   'The HCB team',
        date:    'July 2026',
        photos:  [
          { src: 'photos/blog/hcb-summer/escape-room.jpg', caption: 'HCB Bosses, 34:49. of course we plugged nonprofit.new' },
          { src: 'photos/blog/hcb-summer/card-wall.jpg', caption: 'the wall of very questionable birthday cards' },
          { src: 'photos/blog/hcb-summer/boat.jpg', caption: 'Lake Champlain from the boat, right before it started pouring' },
          { src: 'photos/blog/hcb-summer/falls.jpg', caption: 'everyone on one giant rock at the falls' },
          { src: 'photos/blog/hcb-summer/photo-booth.jpg', caption: 'photo booth strip, July 15' },
        ],
        content: `The best parts of the month were the small team things.

The HCB team did an escape room together and got out in 34:49. We wrote our team name on the leaderboard as "HCB Bosses" and, of course, plugged nonprofit.new underneath it. That became a bit of a running theme for the rest of the trip.

Mel's birthday landed during the internship, so the team put together flowers, a gift card and a card. Paul and I went to pick the card, which meant standing in front of a wall of very questionable birthday cards for way too long. Then I had to collect $2 from fourteen people, so I did the most HCB thing possible and made an HCB donation page for it.

That evening we went out on a boat on Lake Champlain. It rained pretty much the whole time we were on it. It was still great.

We also took a trip out to the falls, where everyone ended up sitting on one giant rock for a group photo, and a bunch of us squeezed into a photo booth near the end of the month and got to keep the strip.`,
      },
      {
        label:   'Summer in Vermont',
        date:    'July 2026',
        photos:  [
          { src: 'photos/blog/hcb-summer/trail.jpg', caption: 'got bored at the dorms, found this instead' },
          { src: 'photos/blog/hcb-summer/lake-raft.jpg', caption: 'interns out on a raft, July 3' },
          { src: 'photos/blog/hcb-summer/hannaford.jpg', caption: 'a grocery run that turned into a group selfie' },
          { src: 'photos/blog/hcb-summer/target.jpg', caption: 'Target run. yes, the Vermont plates are green' },
          { src: 'photos/blog/hcb-summer/4am.jpg', caption: 'it was 4am. we were not tired' },
        ],
        content: `When we weren't working, Burlington was a really easy place to just exist in.

A lot of the summer was just figuring out everyday stuff together. Grocery runs to Hannaford turned into group selfies in the frozen aisle, and Target runs were a group activity. I forgot to buy utensils in my first week, so one of my first dinners there got split 50/50 with another intern who actually had some.

On the Fourth of July weekend we spent an afternoon at the lake, with a few interns out on a raft in the water. Some nights we went on walks around campus that somehow ended at 4am.

One afternoon I got bored at the dorms and went for a walk on the trails by myself, and ended up with the best view of the lake I saw all month.`,
      },
      {
        label:   'Boston by bus',
        date:    'July 12, 2026',
        photos:  [
          { src: 'photos/blog/hcb-summer/whiteboard.jpg', caption: 'HCB lives on the Harvard whiteboard now' },
          { src: 'photos/blog/hcb-summer/harvard-bagels.jpg', caption: 'bagels at Harvard after a 2am start' },
          { src: 'photos/blog/hcb-summer/red-line.jpg', caption: 'Red Line to MIT' },
          { src: 'photos/blog/hcb-summer/mit.jpg', caption: 'the MIT dome' },
          { src: 'photos/blog/hcb-summer/cambridge.jpg', caption: 'a sticker pole in Cambridge' },
        ],
        content: `The official Boston trip got cancelled because it was too hard to plan during a shorter internship. So the interns planned our own.

We were up at 2am to catch an Uber to a Greyhound at 2:50. A few hours later someone in the group chat asked if we were there yet, and the answer was "we're in New Hampshire". Once we made it, the plan was packed: the Freedom Trail, the North End, Quincy Market, the swan boats, bagels on the steps at Harvard, the Red Line to MIT and a walk over the Charles at sunset. We were back on the bus at 11pm.

At Harvard I found a whiteboard and left "Hack Club + HCB, nonprofit.new" on it. HCB lives on the Harvard whiteboard now.`,
      },
      {
        label:   'Leaving',
        date:    'July 18, 2026',
        photos:  [
          { src: 'photos/blog/hcb-summer/ohare.jpg', caption: 'watching the game with a bunch of strangers at O\'Hare' },
        ],
        content: `The last few days were a blur of packing, giving away everything we couldn't fit in our bags and signing each other's books. The interns ran a little yearbook-style vote at the end, and I came second for Most Aura, one vote away. I'm choosing to be proud of that.

On my way home I had another layover in Chicago and ended up watching a soccer game on an airport TV with a crowd of total strangers, which was a pretty fitting end to a month of meeting new people.

A few months later the interns started planning a reunion trip to Boston, and it landed on the same weekend as one of my final exams. I'm still sad about it.

Before this summer, HCB was something I worked on. Now it's a group of people I actually know. I know who to ask when something breaks, I know how the team thinks about a hard call, and I know that half of them will turn anything into a meme within five minutes.

Thank you to everyone on the HCB team for having us, and to the interns who made every night feel like a trip. I can't wait to do it again.

And if you run a club, a hackathon or any nonprofit project: nonprofit.new. You knew that was coming :)`,
      },
    ],
  },


  {
    id:      'post-002',
    emoji:   '🧃',
    title:   'Shanghai, China: Hack Club\'s Juice',
    date:    'April 2025',
    excerpt: 'Flying out alone for the first time to show off a game I built in 100 hours.',
    photos:  [
      { src: 'https://photos.hackclub.com/media/e561f78a-bb48-4ad8-a7fd-c2e03352d09b?dpl=dpl_BtJngvkzMxef2n9Ptg8tgMgF6zBa', caption: 'BottleDream, our first venue, fruit and coffee always somewhere on the counter' },
      { src: 'https://photos.hackclub.com/media/36899886-82b1-43f9-a480-b5eae7bf85af/thumbnail?dpl=dpl_BtJngvkzMxef2n9Ptg8tgMgF6zBa', caption: 'chapter 1, chapter 2, the whole place was built to be walked through like a story' },
      { src: 'https://photos.hackclub.com/media/b81f2c77-15c8-484c-9a9e-2c58f6b786bd?dpl=dpl_BtJngvkzMxef2n9Ptg8tgMgF6zBa', caption: 'me, Kai, and Joel packed into the Shanghai metro' },
      { src: 'https://photos.hackclub.com/media/ce27468c-3d1e-4fc6-804d-627e10b31620?dpl=dpl_BtJngvkzMxef2n9Ptg8tgMgF6zBa', caption: 'one of many spontaneous trips out with the crew' },
      { src: 'https://photos.hackclub.com/media/23f79bc5-ab70-4a92-bd78-98c60fd453f8?dpl=dpl_BtJngvkzMxef2n9Ptg8tgMgF6zBa', caption: 'hotpot, the correct way for too many people to eat one meal' },
      { src: 'https://photos.hackclub.com/media/dc6fe1be-e1b9-4dc2-8048-a9a1c6477818?dpl=dpl_btjngvkzmxef2n9ptg8tgmgf6zba', caption: 'the whole Juice cohort, jackets and all' },
      { src: 'https://photos.hackclub.com/media/cb5ad1ef-260f-49bc-9d88-d654ff4764ca?dpl=dpl_BtJngvkzMxef2n9Ptg8tgMgF6zBa', caption: 'cake, way too much cake, near the end of the week' },
    ],
    content: `Coming to China was on my bucket list of things to do before I die, and somehow Hack Club made it happen before I'd even lived 20% of my life. The reason was Juice: build a game in 100 hours, no real hand-holding beyond a few reviewers checking in on your progress, and if you actually finished, you got flown out to Shanghai to show the thing off in person.

I built Outlaw Heists solo. It's a small top-down two-player heist game made in Godot, one person playing the thief and the other the cop, running around a tiny town at night trying to out-maneuver each other before the pawn shop closes. A hundred hours sounds like plenty of time until you're the only one writing every line of it yourself. It wasn't.

Then I got on a plane by myself for the first time in my life, and landed in Shanghai a few days later.

Our first venue was BottleDream, half cafe and half exhibition, watermelons and dragonfruit sitting on the counter next to the coffee grinder, cardboard signs pointing you toward "chapter 1" and "chapter 2" like the whole place was a story you were meant to walk through. That's roughly where I met Kai, Lopa, Keira, Isaac, Joel, and Maxamillion, and where the week stopped being about the game and started being about them.

We were unsupervised in a way none of us fully knew what to do with, so we did the obvious thing with it. Stayed up most nights. Biked around the district at random hours because someone suggested it and nobody said no. Went to KFC at 3am for no better reason than we could. Sat around coding and gaming together in person, after months of doing the exact same thing alone, on opposite sides of the world, through a screen.

The food alone would've been worth the trip. There was a small restaurant near our hotel we kept going back to without ever really deciding to, and then there was hotpot, which I'm now fully convinced is one of the best ways a group of people can eat a meal together. Everyone reaching into the same pot, nobody agreeing on how spicy it should be.

By the end of it there were something like a hundred of us, from a dozen different countries, standing around in matching Juice jackets for one last photo before everyone had to fly home. It didn't feel like the internet finally meeting in person. It felt more like people who'd already known each other for years, just finally meeting the bodies that went with the usernames.

I loved doing goofy stuff without being judged for it, and doing slightly unhinged stuff without being stopped. Thank you to the reviewers who sat through however many of my submissions before actually approving them, and to the organizers who somehow turned a hundred teenagers building games into a real, working week in Shanghai.

I'm not ready to go back to school knowing that a week ago I was on the other side of the planet, alone, with six people I'd known for six days, doing things I'll probably still be talking about in six years.`,
  },

  {
    id:      'post-001',
    emoji:   '✦',
    title:   'Hello, internet.',
    date:    'January 2026',
    excerpt: 'First entry. Why I built this site and what the future lies for it.',
    photos:  [],
    content: `This is the first entry in what I'm calling The Briyan Archive, a braindump in the internet that's only mine.

I built the whole thing as a desktop OS aesthetic because it felt right; something personal, something you have to explore rather than scroll through.

If you found this somehow: hi. Stay curious.`,
  },

  // ────────────────────────────────────────────────────────────
];
