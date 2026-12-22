JUNGLE PARK installable version. Host this folder on any HTTPS static host (Netlify Drop, GitHub Pages). Live GPS, camera QR scanning and offline install work here.

Sync without accounts or a server of your own:
- Signing in on another device, adding friends and keeping friends' stats up to date go through an encrypted relay (ntfy.sh by default). Change it under My Profile > Devices & sync > Sync relay; all devices and friends must use the same relay.
- Everything is encrypted in the browser (JSON > gzip > AES-GCM with a random IV) before it is sent. Keys come from random 128-bit secrets via SHA-256; the relay only sees random topic names and ciphertext.
- "Show sign-in code" gives an 8-character code (valid 15 minutes) and a QR code. Friend codes are 8 characters too; they work while the owner has opened the app within the last 12 hours (the relay keeps messages for 12 hours). The friend QR code always works.
- ntfy.sh is a free public service with rate limits. Heavy use (many devices or friends) may hit them; a self-hosted ntfy server removes the limits.
- The buddy board also works over the relay (posts are end-to-end encrypted; buddies see them).
- The coach directory works here too, over the same relay. A coach's listing goes live as soon as they send the Join as coach form (the application also goes to the admin dashboard for review). Listings are signed on the coach's device so nobody else can change or remove them, every app keeps the listings it has seen for 30 days, and the coach's app republishes the listing every few hours while it is open (the relay forgets messages after 12 hours). The Certified badge is given from the admin dashboard (jungle-park-admin.html): it signs a certificate that every app checks. A listing can be edited or removed only from the device that created it.
- Gym memberships (join requests, approvals, the gym dashboard and check-ins), coach clients (assigned workouts, weekly calendar, check-ins, messages) and channels need a shared database. The claude.ai version has one; this installed copy does not yet (see NEW IN 3.7).


Progress photos are saved on the device first (IndexedDB) and upload when a connection is back: to your coach in the claude.ai version, and to your linked devices over the relay here.
QR codes are drawn by a built-in encoder when the CDN library cannot load, so they also work offline.
Map tiles are cached by the service worker (sw.js, cache "jp-tiles-v1", about 600 tiles) so the run map loads instantly after the first visit.
Coach and gym applications and support requests from this copy go to the JUNGLE PARK admin dashboard (jungle-park-admin.html, see NEW IN 3.8), not to email.

PUBLIC LIST OF GYMS AND COACHES (until the app has its own database)
- Gyms and coaches come from the "directory" folder: directory/index.json says which region file each city is in, and directory/regions/ holds 7 region files: ethiopia, africa, middle-east, south-asia, asia-pacific, europe and americas. The whole app is 20 files (whoop-worker.js included), under GitHub's 100-files-per-upload limit, and every file is far under the 25 MB limit.
- Inside a region file, each city is on its own line: "City name":{"currency":...,"gyms":[...],"coaches":[...]}. Every city starts with empty "gyms" and "coaches" lists: add your real ones.
- To add a real gym or coach: open the region file on GitHub, press the pencil (Edit), find the city line (Ctrl+F / Cmd+F), copy one entry, change it, set "sample" to false (or delete samples you don't want), and Commit changes. Apps pick up the change within about 30 minutes, or the next time they open.
- Gym fields: id (letters and numbers only, unique, e.g. "pgbolefit01"), name, type (gym, studio or runclub), address, phones (up to 3), hours, desc (description shown on the gym card and gym page), photos (up to 6 image URLs, shown in a scrolling gallery above the prices), plans (n, m = months, price), classes (title, desc, price, cap, memberFree, and either days + time, or sched: {win:[{d:0-6 (0 = Sunday), s:"06:00", e:"08:00"}], len (minutes), every (minutes), cap (spots per class), ahead (days), lead (hours notice)}).
- Coach fields: id (letters and numbers only, unique), type ("trainer", "nutritionist" or "both"), name, bio, tags, years, price, wa (WhatsApp number), tg (Telegram username).
- Keep the files valid JSON (commas between entries, double quotes). GitHub shows an error preview if something is wrong.
- Phones download only their region file and keep just their own city, so the list works offline after the first load.
- In this installed copy, joining a listed gym saves it on the phone so members can check in and log visits.

UPDATES
- The app updates itself, also when it was added to the home screen. It checks for a new version when it opens, whenever it comes back to the front, when the connection returns, and every 5 minutes, then reloads on its own (changed in 3.4).
- It never reloads during a run, a workout, an open form or while someone is typing; it waits and shows "An update is ready".
- Just upload the new files to GitHub. Changing index.html alone is enough; sw.js only needs a change when the offline files change (its first line holds the version name).

NEW IN 2.8
- (Changed in 2.9.1) Park and Jungle are single scrolling pages again (see below).
- Tapping the bottom-bar button of the page you are on scrolls back to the top.
- Medals: 9 track distances (400 m to 2 miles), Dawn patrol and Dusk runner (start within about 45 minutes of local sunrise or sunset, using the run's GPS or your last position), more consistency medals (2/4/8/12/26/52 week streaks, 7 and 30 day streaks, 20 active days in a month), Iron 100, and 3 invite medals.
- Invites (Crew page and My Profile): share your invite link or QR. When someone who has never used JUNGLE PARK opens it and creates an account, they join your crew and you get credit (1, 3 and 5 new members). People who already had the app become friends but do not count. Over the relay here, or the live store in the claude.ai version.
- Find a coach: 4 coaches at a time on phones (2 x 2), 12 on wide screens (4 columns), with page arrows.
- Find a gym: Gyms near you is at the top with a city picker, 5 gyms at a time, and descriptions instead of prices. Gyms add a description and up to 6 photos in their sign-up form and Gym settings.
- Heart rate: measured with the phone's rear camera and flashlight (photoplethysmography). Cover both with a fingertip for about 15 seconds. Readings during a run or workout are saved with it. Apple Watch, MyZone, Bluetooth straps and the pairing link were removed. Needs HTTPS and camera permission. Not a medical device.
- WHOOP: connect through WHOOP's official API (recovery, HRV, resting HR, SpO2, skin temperature, sleep stages, strain, workouts; synced every hour while the app is open). WHOOP requires a client secret, which cannot live in a web page, so deploy whoop-worker.js once as a free Cloudflare Worker (steps at the top of that file) and paste its address under Health > Connect WHOOP. The WHOOP data export (zip/CSV) import still works without it.

NEW IN 2.9
- Faster start: the app no longer waits for two CDN scripts and Google Fonts before it can run (on a slow or blocked CDN that held the whole app for many seconds). One font family loads in the background, the splash is shorter, and the offline copy opens instantly while updates download in the background (the app reloads into the new version when you are not busy). With a slow CDN in testing, the home screen went from 6.3 s to 0.4 s.
- Stories work between friends in this installed copy: they travel encrypted over the friend relay, friends keep them for 24 hours, your app re-sends live stories every 2.5 hours, and "Seen by" works.
- Classes anyone can book: businesses can be a Gym, Studio or Run club (Gym settings). Studio and run club classes need no membership; any class can be "open to everyone". Businesses set time frames per weekday, class length, slot interval, spots per class, how far ahead and minimum notice. Members book in an Acuity-style flow: calendar, then a time, then their details, with an optional payment receipt. Full times cannot be booked. The class page in the Business dashboard lists reservations by time (Upcoming / To check / Past): view receipts, Verify paid or Reject (unpaid), mark paid, check in, cancel. Members see "My class bookings" and get notified when payment is confirmed or rejected.
- Gym join: a face photo is required (front camera, or upload). The gym sees it on the request, on the member card and with every check-in, and can retake, replace or remove it. After approval the member uploads a payment receipt (or pays at the desk); the gym verifies it to activate check-in, or rejects it (unpaid).
- My memberships (Gyms tab and My Profile): plan, dates, days left, payment status, renew, check in, leave. Alerts 7, 3 and 1 days before the end and when it expires.
- Notification board (bell at the top): request and membership changes, bookings and payments, coach messages, channel posts, friends' stories. Optional phone alerts while the app is in the background.
- Coaches: people send requests in the app (in this installed copy they are end-to-end encrypted to the coach's key from their directory listing; coaches accept in My Profile → Coaching inbox). The WhatsApp or Telegram message only appears when someone chooses to message that way.
- Messages come only from coaches you train with. Inbox (Jungle → My coach, or the bell): unread counts, mute, clear, block and unblock.
- Channels: gyms and coaches create Telegram-style channels (Business dashboard; coaches in this copy from My Profile) with posts, photos and 24-hour stories. People follow them from Crew → Channels → Discover or a shared link; channel stories appear in the story bar.
- Fees: JUNGLE PARK charges gyms 5% of memberships activated from in-app join requests and of paid class bookings (Payments → App fee details; the admin bills from these records). Members a gym adds itself and its own invoices are free. Coaches are never charged (Coach Pro is free for everyone).
- Redesign: dark charcoal with a violet accent, bold geometric type, colour stat cards. People who had the default theme switch to it once; Settings still offers light mode and other accent colours.
- Needs the live store (claude.ai version): join requests and receipts, class reservations management, face photos for the gym, fees and gym channels. In this installed copy, gym and class bookings go to the business by WhatsApp and are tracked on the phone.

NEW IN 2.9.1
- The swipe card decks are gone: Park and Jungle → Train are normal scrolling pages again, and Jungle tabs change from the tab bar only.
- Park, in order: run dashboard, your stats (two per row), weekly distance, then your run history. On wide screens: dashboard and history on the left, stats and weekly on the right.
- Jungle → Train, in order: workout dashboard, check in (or your live session), session rate (two per row), then the training log cards. On wide screens: dashboard and training log on the left, check in and session rate on the right.

NEW IN 3.1
- Buddy board: tapping a photo opens it full screen in the app (tap to zoom, tap outside or the X to close). Your own posts have a bin button that deletes them for everyone (tap twice). "Clear all" hides every current post just for you (your buddies keep theirs; new posts still arrive). Long posts fold after 4 lines with "Show more", and the board shows the 8 newest posts with a "Show more posts" button.
- Stories with photo or video: the big box is the live camera. Tap the shutter for a photo, hold it to record a video (up to 10 seconds, with a red progress ring). Switch between front and back camera, pick a photo or short video (15 s max) from the gallery, or make a text story on a colour. Videos play in the story viewer with a sound button.
- Channels: the Discover window has room between the explanation and the link box, and a QR scanner button. Every channel has "Share link" and "QR code"; scanning the QR with the in-app scanner or a phone camera, or opening the link, opens the channel to follow.
- Check in button now says "Check in". Volume this week uses the dumbbell icon.
- Coach details: WhatsApp and Telegram buttons use the apps' green and blue.
- Gym details: no tinted band behind the gym name. The number of gyms near you sits in a theme-coloured circle.
- Theme colours: 10 strong preset colours (Violet, Indigo, Ocean, Lagoon, Teal, Jungle, Ember, Crimson, Berry, Plum), all readable with white text. The custom colour picker is gone; anyone on a removed or custom colour switches to Violet.
- Coaches: every coach you train with has a card in Jungle → My coach with recent messages and a Message button (also through the Messages inbox). The ⋯ menu mutes alerts, clears the conversation or stops training with that coach.

NEW IN 3.2
- Heart rate measuring is now a full-screen view. It opens the rear camera and flash straight away (no Start button). A large ring fills as the reading settles, the heart pulses with each beat, a live pulse wave scrolls underneath, and a small camera bubble shows whether your finger covers the lens. Plain tips tell you what to fix: cover the camera, too dark, hold still.
- Faster, steadier readings. It samples the middle of the camera image and filters the signal properly, working out the rate from the whole pulse pattern instead of counting single beats. A first number shows after about 4 seconds and the reading locks at about 7 to 8 seconds (it was 15 seconds or more, and often never). It switches colour channel by itself when the flash is too bright, and also works without a flash in good light. In tests it read 45 to 190 bpm within 8%.
- The result screen shows your rate, what it means (resting, raised, training zone), and your last few readings. Tap "Measure again" or "Done". Every reading is saved to your health history.
- Every heart-rate section (Health heart-rate card, Jungle heart-rate card, Start a workout, live run or workout health) has two buttons: "Scan with phone" and "Pair WHOOP". The measuring screen also has a Pair WHOOP button at the top.

NEW IN 3.3
- Sample data removed. The public directory (directory/regions/*.json) keeps every city but has empty "gyms" and "coaches" lists, ready for real listings. Old cached sample gyms and coaches are cleared from phones once.
- Stories: once you have a story, the extra Add bubble is gone from the Crew row. Add more from the + button in your own story viewer.
- Nationality is required. New users choose it when signing up, and existing users are asked once. Change it in My Profile. Coaches must add it to their listing. Find a coach has a Nationality filter next to City, and coach cards and profiles show it. Gyms see it on join requests, and coaches see it on client requests.
- Gyms near you has two tabs, Gyms and Classes (tap or swipe). Gyms: your gyms, membership and requests, then other gyms in the chosen city. Classes: your bookings, classes at your gyms, then other classes in the city.
- Phone numbers: every phone field has a fixed +251 prefix and accepts only valid Ethiopian numbers, 9 digits starting with 9 or 7. Gym business phones can also be landlines starting with an area code (11, 22, 25, 33, 34, 46, 47, 57 or 58). A leading 0 or a pasted +251 is handled automatically. Forms will not send until the number is valid, and the message says what to fix. This covers class booking, coach WhatsApp, gym phone numbers, member records, password and business sign-in, and the admin edit forms.

NEW IN 3.3.1
- Camera heart rate works on more phones. A strong flash can wash the fingertip out to near white, and 3.2 then never noticed the finger. That case is now recognised.
- A brief wobble no longer restarts the reading from zero. Frames where the lens is briefly uncovered are skipped.
- Red and green are measured side by side, and the clearer signal is used.
- On phones with several rear cameras, the app looks for the one with the flash.
- Real camera frame times are used when the browser provides them.
- If no pulse shows after a few seconds, the screen asks you to touch more lightly. A hard press squeezes the pulse out of the fingertip.
- To make sure your phone has this version: close the app completely and open it again. When an update is waiting, the app switches to it.

NEW IN 3.4
- Cities: the gym and coach city pickers, and city suggestions, list only cities in Ethiopia. The coach City filter is now a list instead of a text box.
- Nationality is shown as the country's flag (for example on coach cards, coach details, gym join requests and coach requests). Phones that cannot draw flag emoji (such as Windows) show the 3-letter country code instead (ETH). The nationality lists show the flag next to each name.
- Recent check-ins has a full-screen button for the front desk: a live view with a clock, counts (active, expiring, not active), the latest check-in large, and recent check-ins below. The screen stays on. Leave with Exit, Esc or the back gesture.
- Spacing: the buttons in the channel window (New post, Edit channel, Share link, QR code) and the coloured tags at the top of coach details no longer touch.
- Channel photos are cropped to a centred square when uploaded, and existing photos fill their frame centred.
- Stories, camera: the shutter ring fills smoothly and the button stays inside its ring; the press shows straight away. Recorded videos preview as a looping video (3.3 showed a black box with a crossed-out play icon, because the codec list was written into the video data and broke it). Videos are smaller (about 540p), so they upload faster.
- Stories, sharing: tapping Share closes the camera at once; the story uploads in the background ("Posting…" under your story bubble) and retries until it goes through, also after the connection drops. Stories that were posted with the broken video type in 3.3 play now.
- Stories, friends: story photos and videos are stored in IndexedDB, so friends' videos are no longer dropped when the phone's small localStorage fills up. A story whose download failed (for example a network blip) is fetched again on the next sync instead of being lost. The offline worker no longer caches sync-relay requests, which could make the app reuse an old list and miss new stories, posts and friend updates.
- Faster updates: the offline worker saves the new version before it announces it, so the app reloads once straight into it (it used to reload into the old copy and then again). Checks run on open, on return to the front, when the connection returns and every 5 minutes.
- Faster loading: the built-in images are about 145 KB smaller, the offline install downloads index.html once instead of twice, and returning members get a shorter splash screen.

NEW IN 3.5
- Heart rate: a new full-screen view. It opens on two clear choices, "Scan with this phone" (camera and flash) and "Pair WHOOP". Measuring shows one calm ring, the live pulse wave and a short tip; the result shows your band and recent readings. During a run or workout it goes straight to measuring.
- Faster, steadier camera readings: the fingertip is recognised from the whole frame's colour (dim rooms work too), hand movements are cut out instead of spoiling the reading, and the pulse is found in the frequency spectrum and cross-checked, 4 times a second. A clear reading usually takes 5 to 7 seconds (it took 8 at best before, and often never finished); weak signals finish after about 11 seconds.
- Messages and notifications are separate. Chats with coaches and clients are under the new chat button at the top, with their own unread count. The bell keeps everything else (gyms, classes, payments, channels). Old chat entries are removed from the bell list once.
- Coaches see new client messages marked everywhere: the chat button, the business button, the Messages card (outlined, "1 new message") and each client row. The app starts listening when it opens, not only once the business page is open. Gyms see new join requests counted on the business button.
- Messages screen: the ⋯ menu (Clear conversation, Block messages) opens and closes instead of adding a new copy each tap; the alerts-off icon is the same bell as alerts-on with a clean slash; more room between the bell, the time and the text.
- Coach business page: Clients now sits between Messages and Payments.
- Assigning a workout: name, day, note, sets, reps, weight, time, rest and coaching cue are lists to pick from, each with "Custom…" to type your own. Each exercise sits in its own padded box; the exercise picker list is padded too.
- The Jungle: the Plan and Schedule tabs (build your plan, plan your day) are removed. If your coach has set something up, a weekly calendar shows under check-in: workouts assigned to a weekday, program days (spread over the week), the days of your coach's plan, booked sessions with your coach and booked classes. Tap a day, start its workout, or tick it done; finished workouts tick off on their own. "Plan from your coach" shows below it.
- A new plan from your coach becomes your plan automatically (you get a notification).
- Schedule notices: today's list in the morning, a 6 pm reminder if something is left, and a reminder 2 hours before a booked session or class.
- Jungle tabs: "My coach" has a whistle icon instead of the magnifying glass; unread counts sit as a small badge on the top-right of the tab icon.
- Theme: the logo green is the default colour and is first in Appearance → Theme colour. On a dark screen it shows in the same green, lighter, so buttons and text stay readable. People still on the old default (violet) move to the logo green once.
- Weekly distance chart: the "max" label no longer sits on top of the tallest bar's number.
- Crew: Weekly quests moved to the bottom; Channels is a row of round pictures under the stories (a coloured ring means new posts), with Discover; the Buddy board is a chat (your messages on the right, newest at the bottom, type at the bottom).

NEW IN 3.6
- Buddy board: a photo you pick now sits inside the message box ("Photo ready · Not sent yet") until you tap send, so it no longer looks as if it has already been posted.
- New "My coach" tab icon: a coach with a cap and a whistle (drawn from the supplied artwork, in the same line style as the other icons). It is also used on the Find a coach notice.
- Heart rate removed: the camera scan, WHOOP pairing, heart-rate cards and chips (home, run and workout screens), the average heart rate tile, the devices card and the health page are gone.
- The Jungle → Train: the Training log (session history, your own workouts, reports, heart rate, weight, photos, exercise log, PRs) is replaced by one "Your progress" card. It shows a tile only for what your coach has set up: workouts, program, weight check-ins, records and progress photos, plus your session history. Each tile opens a view-only window.
- Coaches: a client's page has a new "Check-ins & records" section to add the client's weight and personal records (with a date and an optional note). The client gets a notification and sees them in their Jungle.
- Home: the "Get your plan / Build my plan" notice is gone. New members see "Find a gym" (until they have a gym) and "Find a coach" (until they have a coach), next to the intake form step.
- Notifications: each item's highlight has padding inside it, and the unread dot sits centred on the right.

NEW IN 3.7
- Ready to host: Demo mode is removed (the demo gym, demo coach, demo password, demo access keys, demo listings and the demo sync). Any demo data an earlier version left on a phone is deleted the first time 3.7 opens. The public list of gyms and coaches starts empty: add your real ones to directory/regions/ethiopia.json.
- Coach and gym applications are emailed to Thejunglestudio@gmail.com (FormSubmit). The first application sends an "Activate" email to that address: click it once, then every application arrives.
- New "My coach" icon (a person with a light bulb, from the supplied artwork).
- Crew: Buddies is a row of faces (gold ring = buddy, green ring and LIVE = training now; tap a face to battle, star or remove). The buddy board is an open chat section instead of a card.
- Crew, gamified: the leaderboard is a night-sky arena with streak and level badges, a shining XP bar, gold, silver and bronze podium and tier-striped ranks; Invite friends is a reward road with glowing medals; Medals is a trophy cabinet where unlocked medals shine; Weekly quests is a quest board with XP coins and a weekly chest that opens when every quest is done.

WHAT WORKS IN THIS INSTALLED COPY (no server)
- Works: running with GPS, the park map, gym check-ins and visit logs on the phone, workouts, the exercise library, XP, levels, medals and quests, friends and buddies, the buddy board, stories, leaderboards, signing in on another device, the coach directory, sending a coach request and messaging your coach (end-to-end encrypted over the relay), gym and coach listings from the directory folder, gym and class bookings by WhatsApp.
- Needs a shared database (not in this copy yet): gym join requests and approvals, the gym business dashboard (members, receipts, live check-ins, payments), coach client management (assigned workouts, programs, the weekly calendar, check-ins and records), channels and gym fees. These work in the claude.ai version. To run them on your own hosting, the app needs a backend such as Firebase or Supabase connected to it.

NEW IN 3.8
ADMIN DASHBOARD (jungle-park-admin.html, delivered next to this folder)
- One HTML file you open in Chrome, Edge or Safari on your computer (double-click it, or host it privately). It replaces the application emails: gym and coach applications, certification reviews and support requests arrive there, and you answer from there.
- First time: choose "I have the key file", pick jungle-park-signing-key.json and set a password. The key stays in that browser, locked with the password. Keep the key file somewhere safe and private (a USB stick or a password manager): anyone with it can issue access keys. Do NOT upload it to GitHub.
- Requests: open an application, check the details and photos, then Approve & send key or Decline (with a reason the applicant sees). Approving signs an access key for that person's JUNGLE PARK account and sends it to their app, which unlocks the gym dashboard, the coaching dashboard or the Certified badge by itself the next time it is open.
- Support: people write from My Profile → Help & support (text and a screenshot). You reply with text or a picture, use quick replies, close or reopen. Replies arrive in the app with a bell notification.
- Access keys: every key, who it belongs to and whether it was delivered. Copy, share as a link (set the app address in Settings), QR code, WhatsApp or Telegram, send to the app again, or Turn off (the app removes that access when it is next online) and Turn back on.
- People: everyone who has written, with their applications, keys and requests. New key makes a key for any profile id.
- Directory entry (approved gyms): the JSON to paste into directory/regions/ethiopia.json and the photos to put in directory/photos/, so the gym shows in Find a gym for everyone.
- Settings: relay (must match the app; default https://ntfy.sh), app address, desktop alerts, light/dark, password, key file download, data backup and restore.
- How it works: messages go over the same encrypted relay as sync. Applications and support requests are encrypted to the admin key, so only the dashboard can read them. Keys are signed (ECDSA P-256) and checked in the app without a server. Both sides re-send until the other side confirms, so nothing is lost while the dashboard is closed (the relay keeps messages for 12 hours; the app re-sends every 6 hours until the admin has it). Open the dashboard at least once a day.
- Data (applications, tickets, keys) is stored in that browser on your computer. Use Settings → Back up data before changing computers or clearing the browser.
- Lost the key file? Make a new key in the dashboard, paste the ADMIN_PUB line it shows over the one in index.html and upload the app again. Keys issued with the old key stop working.
- Access keys now start with JP1-. The old JP-XXXX keys are no longer accepted.

GYMS LIST AND GYM PAGE
- Find a gym is photo first: your location with a city picker, a search bar with a filter button (sort by lowest price or name, favourites, with photos), round category buttons (All, Gyms, Studios, Run clubs, Classes), Featured photo cards and then every gym in the city with photo, type, address and the lowest monthly price.
- Tap the heart to save a gym to your favourites.
- Gym page: big photo with thumbnails, back, share and favourite buttons, type tag and number of classes, address with a directions button, tabs About (description, hours, call or WhatsApp the front desk), Classes, Gallery and Plans, and a bar at the bottom with the price and Join now.
- Fixed: Other classes in the city showed a count but an empty list.

NEW IN 3.8.1
- Fresh start: the first time 3.8.1 opens, every gym and coach record kept on the phone from earlier versions is removed (joined gyms and requests, gym and coaching dashboards, old access keys, applications, cached gym and coach listings, saved favourites). Workouts, runs, friends and the rest stay. New applications go to the admin dashboard.
- Find a coach only shows coaches you approved in the admin dashboard. A coach's listing carries their signed coach key; listings without one stay hidden. When you approve a coach, their listing goes live by itself. Turning their key off hides it again.
- New category icons for Studios, Run clubs and Classes.
- Finance (admin dashboard → Finance): manage the fees businesses owe JUNGLE PARK.
  · Fees & payment details: fee rate (5% by default), currency, invoice number prefix, payment days, and how to pay (bank account, Telebirr). These are printed on every invoice.
  · New invoice: pick the business (approved gyms and coaches are listed, or add another), the period and due date. The fee calculator turns membership sales and paid class bookings into 5% fee lines; add any other line (for example a featured listing). Save as a draft or send it.
  · The business sees the invoice in the app (My Profile → JUNGLE PARK fees, plus a notification) with the amount, due date and how to pay. They tap "I have paid", enter the amount and reference and add the receipt photo.
  · Payments to confirm: check the receipt, then Confirm (the app shows the invoice as paid) or Not received (with a reason).
  · Record payment yourself for transfers or cash that did not come through the app.
  · Overdue invoices show on the Overview. Send a reminder, print or save as PDF, copy or send on WhatsApp, edit, or cancel an invoice.
  · Businesses tab: what each business owes, has been billed and last paid. Export invoices or payments as CSV for your accountant.

NEW IN 3.8.2
- New Studios (lotus) and Run clubs (runner) icons on the gyms page.

NEW IN 3.8.3
- Buddies are rounded pills in one row (photo, name and this week's stats) that scroll sideways. No more story-style rings. Starred buddies have a gold edge and a star, and anyone training now has a green edge and a LIVE tag.
- Buddy board: framed section with a soft glow, and frosted-glass messages and message bar.
- Home: the Open Crew button has an animated gold background with a shine.
- Add a friend: a big "Scan a friend's code" button at the top (camera, photo or type the code), with your own QR code below.
- For gyms & coaches: "Share the join link" sends a link (your app address + #join) that opens the app with Register a gym and Join as coach. #join-coach and #join-gym open the form directly.
- Help & support uses a call icon. Devices & sync uses a link icon.
- The Getting started notices on Today (finish your intake form, find a gym, find a coach) are removed.

NEW IN 3.8.4
- Add a friend: "Scan a friend's code" is now a plain full-width button.
- For gyms & coaches: "Enter access key" is a full-width button with green text and a green border.

NEW IN 3.8.5 (Android & Samsung)
- Checked at Android phone widths from 280 px (Galaxy Z Fold cover screen) to 412 px, which also covers Samsung's larger text sizes.
- Fixed: on Find a gym the search bar pushed the filter button off the screen on most Android phones.
- Fixed: a long name on Today no longer runs into the scan and QR buttons.
- Fixed: the Live friend code / Offline snapshot switch no longer gets cut off on small screens.
- Removed the leftover heart rate readings from the live workout card (heart rate was removed in 3.6).
- Keyboard: on Android the page now shrinks above the keyboard (interactive-widget=resizes-content), so sheets and message bars stay visible while typing. The tab bar still hides while typing.
- Samsung Internet's dark mode no longer recolours the app (color-scheme meta). The app keeps its own light and dark themes.
- Install: the manifest now uses JUNGLE PARK green for the title bar and splash screen, locks the app to portrait, and has proper maskable icons so the tree is not cut off by Samsung and Pixel icon shapes. It also adds a monochrome icon for Android themed icons, and long-press shortcuts for Check in, Crew and My profile.
- New files: icon-maskable-192.png, icon-maskable-512.png, icon-mono-512.png. Upload them with the rest.
- If you installed the app before: Android refreshes the home-screen icon and name by itself within a day or so of the update. Removing and re-installing makes it immediate.

NEW IN 3.8.6
- Coach invite links now work in this installed app. Coaches: My Profile → Coaching inbox → "Invite clients: link & QR" (also "Client invite QR" in the business dashboard). Share by WhatsApp, Telegram, the share menu, copy, or show the QR code.
- Opening a coach link (your address + #c-<coach profile id>) opens that coach's page with "Ask to train". The coach accepts in Coaching inbox, then they can message each other.
- The link only works once the coach is approved in the admin dashboard and their listing is live.

NEW IN 3.8.7
- Browser tab icon: the tree icon is now built into index.html, so the tab shows it even if the favicon files are missing or cached badly. favicon.ico is still included for browsers that ask for it.
- The page title is now in the right place in the page header.

NEW IN 3.9.0: thejunglepark.com
- The app's address is now https://thejunglepark.com/. Every link the app makes uses it: coach invite links, gym links, the join link, channel and friend invites, shared runs, and key links from the admin dashboard.
- The CNAME file (containing thejunglepark.com) is included. Keep it in the repository. GitHub Pages needs it to serve the site on your domain, and uploading a folder without it would switch the custom domain off.
- Admin dashboard 1.1: key links default to https://thejunglepark.com/ (an old github.io address saved in Settings is replaced automatically).
- Moving from the old github.io address: phones keep app data separately for each address, and GitHub forwards the old address to the new one. A phone that opened the old address keeps running its saved copy there, with its data, but no longer gets updates. To move: open the old app → My Profile → Account → Sign in on another device and show the code. Then open https://thejunglepark.com, install it, and enter that code under My Profile → Account (or scan the QR). Profile, workouts, friends and the rest come across. Then remove the old home-screen icon.
- Faster: index.html is now minified (about 150 KB smaller, about 10% less to download over mobile data). Background timers pause while the app is in the background, which saves battery. Checked: scrolling stays at 60 frames per second on every tab with the CPU slowed to a budget-phone level.

NEW IN 3.9.1: fits Android phones when installed
- Fixed: on some Android phones (especially Samsung) the installed app was drawn behind the status bar and the navigation bar, cutting off the top bar and the tab bar. The app now asks to be drawn under the system bars only on iPhone and iPad, where it is told how much room to leave. On Android it always sits between the status bar and the navigation bar.
- The page now scrolls as a normal web page instead of inside a full-screen box. On Android this gives the usual scrolling feel and keeps the top bar and tab bar in place.
- Phones that already have the app installed get this with the normal automatic update. If the old layout still shows after the app has been opened twice, close it from recent apps and open it again.

NEW IN 3.9.2: install first, animated install guide, older phones
- The install guide is now on the sign-up page, before an account exists. People install first and sign up inside the installed app, so they only do it once. (On iPhone the home-screen app keeps its own data, separate from Safari.)
- An animated demo of their own browser plays first: iPhone Safari, Chrome on Android, Samsung Internet, or a computer. A finger taps through each step with a caption. Swipe sideways, or tap Steps / Watch, to switch between the demo and the written steps. Tap the phone to skip ahead. The demo is built from HTML and CSS (no video to download) and pauses when it is off screen.
- Where the browser supports it (Chrome, Edge, Samsung Internet), an "Install JUNGLE PARK now" button installs in one tap.
- "Sign up in the browser instead" hides the guide and leaves a small "Install the app first? Show me how" link.
- No install pop-ups after sign-up any more. My Profile → Install still shows the guide, and that card is hidden when the app is already installed.
- iPhone 7 (iOS 15) and Android 7 phones with an older browser: the app's colour mixing (color-mix) is not understood there. A small fallback now works the colours out for the current theme, so backgrounds, borders and tints show correctly. Checked: the fallback matches the normal rendering on every tab in light and dark. The code is also compiled for Safari 15 and Chrome 87 and newer. Android 7 runs Chrome up to version 119, which supports everything the app uses.

NEW IN 3.9.3
- Install guide: a red ✕ button at the bottom right skips it (sign up in the browser instead). The guide in My Profile → Install has the same ✕ to close it.
- One account, not two: on iPhone the installed app cannot see what was saved in Safari. When the installed app opens for the first time, the sign-up page now starts with "Signed up in the browser already? Bring my account here". It takes the sign-in code from the browser (My Profile → Account → Show sign-in code), so the same account moves into the app instead of a new one being made. The Install guide in My Profile also explains this, with a Show sign-in code button. On Android the installed app shares the browser's data, so the account carries over by itself.
- Sign-up and the intake form ask for First name and Last name (both required). The full name is still shown everywhere as before.
- Sign-up has a clear "Upload profile photo" button under the photo (still optional).
- Faster first load: 15 large images moved out of the page into the img folder and load only when shown (about 50 KB less to download, about 10% of the compressed page). The relay connection is opened early.
- New folder: img/ (upload it with the rest).

NEW IN 3.10.0: accounts (sign up / sign in) and the Messages button
ACCOUNTS
- Once firebase-config.json is on the site (see SET UP FIREBASE), nobody can use the app without an account or guest mode. Since 3.11 the first screen is Google, Apple, phone number or Browse as a guest (Google is hidden in the installed iPhone app, where Google's sign-in window does not work well; Apple and phone work there).
- New people: Sign up, then the usual profile step (first and last name, city, nationality, photo).
- People who already used the app before accounts: the first screen says "Save your progress". Signing up saves everything already on their phone to the new account.
- Signing in on another phone, browser or computer brings everything back: profile, settings, gyms, coaches, workouts, runs, friends. One account everywhere, so no duplicate accounts from different browsers or the installed app.
- Changes are saved to the account a few seconds after they happen (and when the app goes to the background). When the app opens, it picks up changes made on other devices.
- My Profile → Account shows the email and has Change password (sends a reset email), Sign out (saves first, then clears the phone) and Delete my account (type DELETE; removes the account and its data).
- Without firebase-config.json the app works exactly as before (no sign-in screen).

SET UP FIREBASE (free, about 10 minutes)
1. Go to https://console.firebase.google.com → Add project → name it (for example jungle-park). Google Analytics can be off.
2. Build → Authentication → Get started → Sign-in method: turn on Google (choose a support email), Phone, and Apple (see SIGN-IN METHODS below). Turn Email/Password off: the app no longer uses it.
3. Authentication → Settings → Authorized domains → Add domain → thejunglepark.com (also www.thejunglepark.com if you use it).
4. Build → Firestore Database → Create database → choose a location (for example europe-west or the closest to Ethiopia) → Start in production mode.
5. Firestore → Rules: replace everything with the contents of firestore.rules (in this folder) → Publish. This makes each person's data readable and writable only by them, and controls who can change gyms, memberships, handovers and gym finance records.
6. Project settings (gear) → General → Your apps → Web (</>) → register the app (no hosting needed). Copy the firebaseConfig values.
7. In your GitHub repository: Add file → Create new file → name it firebase-config.json → paste the values in the same format as firebase-config.example.json → Commit. (Or send the values to Claude to add.)
8. Open thejunglepark.com: the sign-up screen appears. These config values are not secret: Firebase web keys are meant to be public; the rules in step 5 are what protect the data.
Free limits (Spark plan): 50,000 reads and 20,000 writes a day, and 1 GB stored. That covers many thousands of active members. The app saves at most every 20 seconds per person.

MESSAGES BUTTON
- The chat button in the header (next to the bell) is now always there. It shows chats with your coach, your gym (with a WhatsApp button for the front desk) and, for coaches, their clients. Unread chats show a count.
- No coach yet or no gym yet: the Messages screen shows Find a coach and Find a gym, which open those tabs.

NEW IN 3.10.1
- My Profile is ordered by importance: Your profile, Account, Invite friends, Goals & intake form, Messages, then the rest (gyms & coaches, help, appearance, running, devices, install).
- Account: Sign out is red (red border and text, light red background), like Reset device.
- Accounts only: the old way of signing in is gone (8-character codes and QR codes to link devices, "Sign in from another device", "Bring my account here", device-link links). Your email or Google account is the only way in, and it keeps every device in sync. Old links and buttons now lead to the sign-in screen.
- Devices & sync now has only the backup file and the message server address (used for coach chats and support).
- Your profile asks for First name and Last name, like sign-up.

NEW IN 3.10.2: run tracking with music and in the background
- Fixed: after the app was in the background or the screen was off, the gap was counted as a stop. The run time dropped by about the length of the gap, so pace looked too fast. A 2-minute gap took about 1 minute 50 off the time. The gap now stays active time; distance for the gap is still estimated from your steps or pace and corrected by GPS when it comes back.
- Fixed: when GPS gave only rough fixes (common in the background, between tall buildings, or right after unlocking), the timer could freeze as if you had stopped. Auto-pause now only decides you stopped from good GPS fixes.
- Fixed: with the screen on but no GPS (tunnel, underpass), distance from your steps was not added. It now is, and it is corrected by GPS afterwards. Before, a 60-second tunnel could add almost 200 m too much and take 50 seconds off the time.
- Music: the background keep-alive no longer stops Spotify, YouTube Music, MP3s or videos, and the app is not paused by them. It now mixes with other audio. It also no longer takes over the headphone and lock-screen play/pause buttons, which could pause your run when you meant to pause your music.
- Tip: play music from a music app, not from another browser tab. A browser stops giving GPS to a page that is not on screen, so a run in a background tab is filled from pace until you come back.
- Checked with simulated runs (old → new): 2-minute background gap: time 249 → 360 s of 360, distance 1073 of 1080 m. 60-second tunnel: distance 1089 → 903 m of 900, time 249 → 300 s of 300. Rough GPS for 60 s: time 269 → 291 s of 300.

NEW IN 3.14.0
- Workout tracking instead of a stopwatch. "Start a workout" is now "Track your workout" (Jungle → Train, the + button, and Today → Start now):
  1. Pick a category: upper body, lower body, push, pull, legs, arms, back, chest, shoulders, glutes, core, or full body and cardio. 44 exercises were added to the library (98 in all).
  2. Tick the exercises for today (from one category or several, or search). Each shows what you lifted last time.
  3. A full-screen tracker opens. For each exercise, type the weight and reps of every set and tick it. An empty set takes the coach's target or last time's numbers when ticked. A rest timer starts after each ticked set (30 s to 4 min, with a sound). Add or remove sets and exercises as you go, see sets done and kg lifted, minimise it and come back any time (it survives a reload).
  4. Finish: effort and notes, then the workout is saved with only the sets you ticked. Workouts earn 2 extra XP per set (up to 60).
- Workouts set by the coach, now on the live site (before, coach workouts only worked in the test copy):
  - Coaches: Business → Coaching → Client workouts. Set each client's week: pick a day, add exercises by category with sets, reps, kg and a note, copy a day to other days, save. Clients from your gym (assigned in the gym dashboard) and clients from your coach link (once both apps are on 3.14 and signed in) appear here.
  - Members: today's workout from the coach shows on the Train tab and the weekly calendar. One tap builds the tracker with the coach's exercises and targets.
  - When the member saves it, the coach is notified ("Hanna T. completed Push day · 5 of 5 exercises · 14 sets · 2,350 kg") and sees each client's week: done, part done, missed and still to come, plus every completed workout set by set.
- Home dashboard:
  - Tap a day in Weekly activity for that day in detail: distance, active time, sets, volume, XP, what the coach planned and whether it was done, and every run (splits, heart rate) and workout (each exercise's sets, best set, sets by muscle group).
  - Tap any This week card for its own screen: Distance (each day, 12 weeks, longest run, best pace, this week's runs), Gym sessions (volume each day, sets by muscle group, 12 weeks, top exercises, this week's workouts), Time spent (run and gym, each day and 8 weeks), XP (level, this week's XP by source, quests, XP per week). Tap a bar for that day.
- Workouts are shared with the mobile app through users/<uid>/sessions: a workout tracked on the phone shows here and the other way round.

- Faster start: the button handlers that are not needed for the first screen (gym admin, invoices, stories, bookings and so on: about 18% of the app) are now a second file that loads in the background right after the first screen. First visits on a slow connection open about half a second sooner; repeat visits open from the saved copy in about half a second. Taps that come before the second file has arrived wait for it, then run.
- If the app ever fails to start within 12 seconds, a notice now explains it with Reload and Repair buttons (Repair clears the saved copy of the app, not the user's data, and loads it fresh).
- Apple sign-in is hidden (only Google and phone are switched on in Firebase). To bring it back, remove the line ".au-apple{display:none!important}" from index.html.
- Uploading: upload every file from this folder. Keep firebase-config.json in the repository (it is not in this folder). The two app-....js files are both needed. Old app-....js files from earlier versions can be deleted.

- The website is the front door: people who aren't signed in land on the JUNGLE PARK website and sign in from its "Sign in" button (top right) or "Sign in or sign up". The sign-in screen has a Back link to the website. Signed-in users still go straight to the app. The website's Jungle / Park / Crew links now scroll the page instead of opening the app, and the "no sign-up" wording was updated.
- The real JUNGLE PARK logo now shows on the sign-in screen, its loading card, the "Create a free account" prompt for guests and the install guide (it was a generic tree drawing).
- Fixed: changing the address (for example typing #park) skipped the sign-in check, so a signed-out visitor could open parts of the app.
- Faster Google sign-in (optional, recommended): Google's account picker opens directly and comes back to auth.html on your own site, skipping the slow the-jungle-park.firebaseapp.com step. It needs the steps under "FAST GOOGLE SIGN-IN" below; until then the old way is used.

- Much faster first visit (measured on a slow phone, 1.6 Mbps / 500 kbps): the website now shows in about 0.4 s / 0.6 s (was 3.5 s / 8.8 s), and the sign-in buttons work after about 2.5 s / 6.8 s (was 3.6 s / 8.8 s). How:
  - No loading splash for people arriving on the website (it is plain HTML and shows straight away). Signed-in users still get the short splash while the app opens.
  - The page carries only the CSS the website and the sign-in screen need (55 KB); the full stylesheet is a separate file (app-....css) that downloads after the app's code. The page went from 476 KB to 80 KB.
  - While someone is only looking at the website, the friend-sync relay and the gyms directory wait until the app is opened.
  - Early connection to Firebase's servers; favicons are files instead of inline pictures.
  Upload all three app-... files (two .js and one .css).

- More reliable on slow or patchy connections (Android phones on mobile data especially):
  - If the app's main file fails to download, the page now retries it once by itself; if it still can't start, it clears its saved copy and reloads fresh once by itself (what the Repair button does). Only then does the "taking too long" notice appear, with the error.
  - When the app opens, the check for a new version now waits 6 seconds instead of downloading the new version while the page itself is still loading.
  - Tested with what in-app browsers (Telegram, Facebook) lack: no notifications, no offline worker, blocked storage. The app starts in all of them.
  - After uploading a new version, keep the previous version's app-... files on GitHub for a few days: phones that still have the older page saved can then always load it.

3.14 UPDATE 2 (22 Dec 2026)
- Sign out: takes about a second. Unsaved changes are sent first (in parallel, and only what changed); on a slow connection, after 8 seconds you can sign out anyway. Saving only sends what changed.
- Icons that showed dark on some Android phones (dark mode forced by the phone) are now drawn as real shapes, so they stay white.
- QR scanner: if the camera is blocked there is a "Grant camera access" button, plus step-by-step instructions for iPhone, Android (browser and installed app) and computers. When the camera is allowed in Settings, the scanner starts by itself when you come back. On Android the phone's built-in QR reader is used at once.
- Your code (Crew > your QR): one live code, shown instantly (the offline snapshot tab is gone). Friend codes are now also kept in Firestore, so typing a code works every time, not only within 12 hours. Share sends a short link: thejunglepark.com/#f-CODE.
- Tracker: the "Home or outdoors" choice is replaced by your gyms (the gym you are a member of is chosen first), "＋ Add another gym", and a Scan gym QR button. With no gym there is an Add gym button (scan the gym's QR, find a gym on JUNGLE PARK, or add one yourself). The same chooser is on the Train check-in card.
- The start button reads "Start · N Workouts". The ＋ (add exercise) while tracking works again (the list opened behind the tracker).
- Finish workout lists each exercise as a card; tap it to see its sets.
- Day view (weekly activity): newest workout or run first.
- Sharing: a shared workout shows every exercise, set and weight, like the day view. Sharing right after a workout shares that workout. Links are short (thejunglepark.com/#s-k7m2qx), are never printed on screen (Share and Copy link buttons instead), and open for anyone, even people without an account (they see the card and a Join button). Long gym, coach and invite links are swapped for short ones when copied or shared.
- Links into the app (friend code, gym, coach, invite) opened by someone who is signed out now carry on after they sign in.
- Access keys: when an application is approved (or a key is sent), the key is saved in the app, unlocks the dashboard by itself, and its notification opens it: Copy key or Use this key. Enter access key fills in a key you received but have not used yet, has a Paste button, shows your account ID (the profile id to use for New key in the admin dashboard) and no longer shows keys in capitals (keys are case-sensitive).
- Replies and keys from the admin dashboard (jungle-park-admin.html 1.2.0) are also stored in Firestore (ar/...), encrypted to the person's reply channel, so they arrive even if the relay forgot them.
- Live layer: messages between coaches, gyms and clients (requests, accept/decline, chat, check-ins, plans) now also go through Firestore (rx/...) and are watched live, so they arrive in about a second even if the relay is down or the other app was closed. Same end-to-end encrypted text as the relay; duplicates are dropped. Coach listings (dir/...) and the gym list for each city are watched live, so an approved coach or gym shows up for everyone straight away (an approved gym is listed the moment its key arrives). Admin replies and keys are watched live too.
- Admin dashboard 1.3.0: new Users page (everyone with an account: name, city, phone or email, sign-in method, joined, last seen, activity; CSV export; New key and Message from there). Each app sends a sealed hello once a day. The dashboard checks the database every 15 seconds while it is on screen.
- QR codes and links: coach, gym, friend and channel QR codes all work from the in-app scanner and from any phone camera. A gym's QR finds gyms registered in Firestore (not only the public directory). Approved coach listings now carry the coach's key in the Firestore copy too (they were shown as unapproved). A full-screen "connected" pop-up appears when a friend is added, a coach or gym is found, a coach request is sent or accepted, or a channel is joined. Channels have Share link and QR code buttons.
- Coach videos: coaches record or choose a clip (or paste a YouTube/Drive link) under My videos. It uploads to Firebase Storage and goes to the admin dashboard (1.6.0) under Gyms & Coaches, on that coach (with a "videos to review" notice and a badge). Approve signs the video; it goes live for that coach's clients at once. Decline or Take down sends the reason to the coach.
- Coach payment receipts (replaces the old Payments card for coaches): number of clients and receipts, Upload receipt (choose the client, then take a photo or attach photos/PDF), and Payment history: every receipt newest first with date and time, filter by client, tap to open, delete. Receipts are private to the coach (Firestore users/<uid>/receipts and Storage rcpt/<uid>/...). Small photos still save if Storage is not turned on; PDFs and videos need Storage.
- Find a coach: approved coaches now always show. Phones that had seen a coach's listing before (for example before a reset or a reinstall) ignored the new one for 30 days; a listing that carries the coach's JUNGLE PARK key now replaces the old one at once. Approved coaches re-announce their listing when they open this version.
- Certified / Non-certified: approving a coach in the admin dashboard (1.7.0) shows the certificates from the application with a "List as Certified" tick (ticked when photos are attached). Gyms & Coaches has Certified and Non-certified filters, a "Certificates to review" notice, and in each coach: their certificates, Approve / Decline new certificates, Give or Remove the Certified badge. Find a coach shows Certified first, with its own filter.
- Coaches see their certificates (with photos and Approved / In review / Not approved) under Certifications on their dashboard, and can upload new ones for approval.
- Admin dashboard fix: an approval could stop half-way (the key or badge was not sent) when the dashboard saved twice in quick succession.
- Events (replaces Run clubs): The Jungle -> Gyms -> Events lists upcoming events in the chosen city (runs, rides, hikes, races, workshops) with photo, date, place, organizer, price and spots. Members tap Join (or "I can't make it"); "You're going" shows at the top. Anyone can apply as an event organizer (Join JUNGLE PARK -> Host events, or the card under Events). Once approved (admin dashboard 1.8.0, Requests), organizers get My events in Business: create and edit events (cover photo, date, start/end, place, city, spots, price), see who is going, check people in, share, and cancel (everyone going is told). Events only show when they carry the organizer's signed key.
- Event types: organizers pick Party, Run, Sport, Fight or Other for each event; the icon shows on the event card and members can filter Events by type. The Events tile uses the confetti icon.
- Home: the Gym sessions card shows the number of sessions done this week (no "/ 3" target).
- Gym category: when approving a gym in the admin dashboard you pick Gym or Studio. It is signed into the gym's key and written to the gym's page, so members see the right tag and can filter Gyms / Studios.
- Classes and bookings (Acuity-style): gym owners have a Classes tab in their dashboard: today / next 7 days / seats booked, Add class (one-off or repeating weekly for 1-12 weeks, length, spots, coach, price, members only), and a two-week Schedule. Tapping a class opens its roster: names and phone numbers, Check in, No-show, cancel a booking (the member is told), add walk-ins or phone bookings, edit or cancel the class (everyone booked is told). Members see Upcoming classes on the gym's page and in the Classes tab, book in one tap (seat count is enforced by firestore.rules), see My bookings, and cancel.
- FIREBASE STORAGE (needed for videos and PDF receipts): Firebase console -> Build -> Storage -> Get started (production mode, a location near you, e.g. europe-west1) -> then Storage -> Rules: paste storage.rules from this folder -> Publish.
- Reset switch (start every phone fresh): admin dashboard 1.4.0 → Settings → Reset all users → Make a reset code. Put the code in Firestore at config/app, field "reset" (string). Every phone that opens the app afterwards signs out, deletes its saved data once and shows the website; phones that started after the reset time are not touched. Secure twice over: config/app can only be written from the Firebase console (firestore.rules), and the code must be signed with your admin key, so a code typed by anyone else is ignored. Also delete the users in Authentication and the collections in Firestore (the dashboard lists them).
- The access key on the Approved card is behind a drop-down (tap Access key to show it).
- Help & support: text-message icon, "Message support", more room between the text, the New request button and the list.
- Admin dashboard requests (applications, support, payment reports) are now also stored in Firestore (ab/...), encrypted to the admin key as before. The relay forgets messages after 12 hours (big ones with photos after 3), so requests sent while the dashboard was closed were lost. Use jungle-park-admin.html 1.1.0 (kept on your computer, never on GitHub): it reads both. Requests still waiting on people's phones are stored the next time they open the app.

ACTION NEEDED FOR 3.14 (Firebase console)
1. Firestore → Rules: replace everything with firestore.rules from this folder → Publish. It adds the rules for coach plans (coaching/...). Without it, saving a plan shows "You don't have access", and (new in this update) the rules for short share links (s/...), friend codes (fc/...), admin requests (ab/...), admin replies (ar/...), live messages (rx/...), coach listings (dir/...), approved coach videos (lib/...), classes and bookings (gyms/<gid>/classes/...), events (events/...) and the reset switch (config/...). Also publish the new storage.rules (event cover photos). Until you publish them, share links fall back to the old long links and typed friend codes use the relay only.
2. Firestore → Indexes → Single field → Add exemption: Collection ID "cplans", Field path "coachUid", tick Collection group, Ascending on → Save. Do the same for Collection ID "clogs". (Or firebase deploy --only firestore:indexes with firestore.indexes.json.)
3. Authentication → Settings → Authorized domains: thejunglepark.com and www.thejunglepark.com must be listed, or Google and phone sign-in fail on the site.
4. Phone sign-in needs the Blaze (pay as you go) plan, and Authentication → Settings → SMS region policy must allow Ethiopia.
5. Check the setup any time at https://thejunglepark.com/#setup-check

FAST GOOGLE SIGN-IN (optional, recommended)
1. Firebase console → Authentication → Sign-in method → Google → open "Web SDK configuration" → copy the Web client ID (it ends in .apps.googleusercontent.com).
2. console.cloud.google.com (same project) → APIs & Services → Credentials → OAuth 2.0 Client IDs → "Web client (auto created by Google Service)":
   - Authorized JavaScript origins: add https://thejunglepark.com and https://www.thejunglepark.com
   - Authorized redirect URIs: add https://thejunglepark.com/auth.html and https://www.thejunglepark.com/auth.html
   - Save. Google says changes can take from 5 minutes to a few hours to apply.
3. In firebase-config.json on GitHub (pencil icon), put a comma at the end of the appId line and add this line under it, before the closing }:
   googleClientId: "PASTE-THE-WEB-CLIENT-ID.apps.googleusercontent.com"
   Commit the change.
4. Open https://thejunglepark.com/#setup-check: it should say "Fast Google sign-in is on". If Google shows "Error 400: redirect_uri_mismatch", step 2 is missing or not applied yet: remove the googleClientId line to go back to the old way.

NEW IN 3.13.0
- Star and written reviews of gyms and coaches, stored in Firebase so they work on the live site and in the mobile app.
  - Any signed-in member can rate a gym or a coach from 1 to 5 stars and add an optional written review (up to 600 characters). One review per account; they can edit or delete it any time.
  - Gym reviews from people the gym has as members (active, paused or ended) get a "Member" badge.
  - Gym owners can't review their own gym, and coaches can't review themselves.
  - Guests can read ratings and reviews; writing one asks them to create an account.
- Where ratings show: the gym list and gym cards (★ 4.5 (12)), the coach directory, the gym page (rating summary, how the stars split, the latest written reviews, and the gym's coaches with their ratings), and the coach's profile. Coaches see their reviews in their dashboard.
- The old coach reviews (which only worked in the test copy of the app) are replaced by these.

ACTION NEEDED FOR 3.13: publish the new firestore.rules from this folder (Firestore → Rules → replace everything → Publish). The rules make sure each account has one review per gym or coach and that the public star totals can't be changed by hand.

NEW IN 3.12.0
- No money on the member side. Gym pages no longer show prices or plans. A member picks what they want (a number of months of gym membership, or a number of sessions with a coach, optionally a specific coach and a note) and the app writes the message for them. Buttons: WhatsApp (message filled in), Telegram (message copied, then the gym's chat opens: paste it), Call, and Text (SMS with the message filled in). Price and payment are agreed directly with the gym; JUNGLE PARK never takes payments. Prices are also gone from the gyms list (and its "Lowest price" sort), classes, coach listings and coaching requests. Coaches no longer send invoices to members.
- Signed-in members can also tap "Also send my request in the app". The gym sees it in its dashboard, and the member sees the answer and their memberships ("My memberships" at the top of the gyms list: gym, end date, sessions left, coach).
- New gym dashboard (Business → My gym), stored in Firebase so it works on every device: Members, Coaches, Finance, Profile and More.
  - Members: requests, active and ended members. Open a member to set the status, membership start and end (with +1/+3/+12 month buttons), coaching sessions (total, used, "Session done"), and the coach. Add walk-in members who don't use the app.
  - Coach changes: choose Permanent, or Temporary with the date the member goes back. When that date passes, the member automatically returns to the original coach. The member and both coaches are notified.
  - Coaches: coaches ask to join (Business → Coaching → My gyms → pick the gym, or type the gym code shown in the gym's Coaches tab). The gym sees whether each one is an approved JUNGLE PARK coach, then taps Add or Decline. Only added coaches can be assigned members.
  - Finance: record each payment you receive (member, amount, method such as cash, bank transfer or Telebirr, date, note) and attach a photo of the receipt. A payment can add months or sessions to the member at the same time. Monthly totals and Export (CSV).
  - Profile: name, address, hours, about, photo, phone, WhatsApp and Telegram, and which membership lengths and session packages members can ask for (no prices).
  - More: the check-in QR code, classes and the other tools from before.
- Coach handovers: in Business → Coaching, a coach can hand a member to another coach at the same gym (permanent or temporary until a date, with a note). The receiving coach must accept. Then the member changes coach, and the gym and member are notified. Handovers are listed in the gym's Coaches tab.
- Notifications for all of this arrive on the bell, on every device signed in to the account.
- JUNGLE PARK fees: a flat 130,000 birr a year per gym or coach listing, and the first 3 months after approval are free. Gyms and coaches see the date their free period ends. The old 5% app fee is gone. In the admin dashboard (1.2.0): Finance → Fees & payment details has the yearly fee and the number of free months, and New invoice has "Add the yearly fee" and shows when that business's free period ends.
- The 3.11 coaching packages with a price per session are replaced by the above. Members who ask a coach still pick a number of sessions, without a price.

ACTION NEEDED FOR 3.12 (in the Firebase console)
1. Firestore → Rules: replace everything with the new firestore.rules from this folder → Publish. Without this, gym dashboards, requests and handovers show "You don't have access to change this."
2. Firestore → Indexes: the app needs a few indexes for "my memberships", "my members" and handovers. Easiest: open the app as a coach and as a member once; if an index is missing, the browser console shows a Firebase link that creates it in one click. Or, with the Firebase command-line tool: firebase deploy --only firestore:indexes (uses firestore.indexes.json from this folder).
3. Issue gym and coach keys with admin 1.2.0 (the new jungle-park-admin.html). New keys carry the person's Firebase account, which the app checks so nobody else can claim the gym. Existing gyms keep working: the app falls back to the profile id for older keys.
4. Each gym owner opens Business → My gym once while signed in. That publishes the gym to the new gyms list. Gyms that haven't done this still appear from the directory as before, but members can only contact them by phone or WhatsApp, not send a request in the app.

NEW IN 3.11.0
- Sign-in: Continue with Google, Continue with Apple, or Continue with phone number (a 6-digit code by SMS). Email and password are gone. The same button signs up new people and signs in returning ones.
- Browse as a guest: guests see the gyms and coaches lists and can open a gym or coach page. Anything else (home, runs, crew, profile, joining a gym, asking a coach) shows "Create a free account" with a Sign up button.
- Sign-up is one short step: photo (optional), first and last name, city and nationality. Name is filled in from Google or Apple when they share it. The long intake form is no longer part of sign-up, and nationality and name are asked only once.
- Intake form: the coach fills it in. In My Profile → Coaching inbox, each client has Fill in intake form. The coach fills it in at the first session, and the client gets a copy in My Profile → Goals & intake form ("Filled in by …"). Members can still fill it in themselves if they want, but they are no longer asked to.
- Coaching packages set by gyms: in the gym dashboard, "Personal training at <gym>" → Set up coaching packages. The gym sets the price per session, which session counts members can book (for example 4, 8, 12) and which coaches work there. Members who ask one of those coaches pick a package (for example 8 sessions × 500 ETB = 4,000 ETB) and can't change the price; the gym's page also lists its coaches with a Book button. The coach sees the package with each request, and a warning if it doesn't match the gym's current prices. The packages are checked against the gym's JP1 access key, so nobody else can publish prices for a gym.
- Faster start: the app's code is now a separate file (app-….js) next to index.html, so phones keep its compiled form between launches, and the Google font no longer holds up the first screen. Upload it with the rest; the file name changes with every version.

SIGN-IN METHODS (Firebase console → Authentication → Sign-in method)
- Google: turn on, choose a support email. Nothing else.
- Phone (SMS): turn on. Firebase only sends real SMS on the Blaze (pay as you go) plan with a billing account. Each SMS is charged after the first 10 a day; prices depend on the country. Until then, Phone sign-in shows "SMS sign-in is not switched on yet". For testing without SMS: Phone → Phone numbers for testing → add a number and a fixed code. Recommended: Authentication → Settings → SMS region policy → Allow only the countries your members are in (for example Ethiopia), which blocks SMS abuse.
- Apple: needs an Apple Developer Program membership (paid, yearly). In the Apple developer site: create a Services ID, turn on Sign in with Apple for it, add thejunglepark.com and <your-project>.firebaseapp.com as domains, and add https://<your-project>.firebaseapp.com/__/auth/handler as the Return URL. Create a key with Sign in with Apple. Then in Firebase turn on Apple and enter the Services ID, Team ID, Key ID and the private key. Until this is done, the Apple button shows "This sign-in method is switched off".
- People who signed up with email and password before 3.11: if their email is a Gmail address, Continue with Google signs them into the same account with all their data. Otherwise, send them to support: you can link their account in the Firebase console (Authentication → Users) or they can start a new one.
- Authentication → Settings → Authorized domains must list thejunglepark.com (and www.thejunglepark.com if you use it).

NEW IN 3.10.4
- The install pop-up is gone. People sign up straight away.
- Sign-up never falls back to the old screen: on a first visit a short loading card shows until the Firebase settings arrive.
- Continue with Google opens reliably: the Google window opens right on the tap, and if the phone blocks it, the app switches to a full-page Google sign-in instead.
- Installed Android apps (Samsung Internet included) no longer hide the top bar or the bottom menu under the phone's status bar and navigation bar.
- Samsung Internet's dark mode no longer repaints the app (it made the Jungle muscle icon in the bottom menu invisible).
- Home page tag reads TJP.
- My Profile: Sign out is at the bottom, Reset device is inside Account, and Invite friends folds open like the other cards, with its own icon.

NEW IN 3.10.3
- firebase-config.json is now read even if it holds the code Firebase shows (const firebaseConfig = { apiKey: "…", … };) instead of plain JSON. The file is always fetched fresh from the site, not from a phone's saved copy.
- Setup check: open https://thejunglepark.com/#setup-check to see whether accounts are connected: config file found, readable, project id, Firebase loaded, https. Each failed line says how to fix it.
- The install guide now opens as a pop-up over the sign-up screen, with the page blurred behind it. The red ✕, tapping outside or Escape closes it, and "Install the app first? Show me how" opens it again.
