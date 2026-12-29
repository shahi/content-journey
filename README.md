# Content Journey

A content calendar and channel dashboard for YouTube, Instagram, Facebook and TikTok creators.
It runs on your own computer, and your data stays there.

Interface in English and বাংলা.

![Home](screenshots/1-home.png)

## What it does

- **Calendar and board:** plan every post and track it from idea to posted, per platform.
- **Missed-post warnings:** see what has not gone out yet, and where.
- **Analysis:** follower growth, posting habits, monetisation progress and a weekly report.
- **Writing:** an idea bank and a script editor.
- **Competitors and copyright:** follow other channels, keep claim and licence notes.
- **Local videos:** list the video projects in your folders and open them.
- **Phone view (optional):** read-only, password protected, same Wi-Fi only.
- Light and dark themes.

| Calendar | Board |
|---|---|
| ![Calendar](screenshots/2-calendar.png) | ![Board](screenshots/3-board.png) |

| Analysis | Dark theme |
|---|---|
| ![Analysis](screenshots/4-analytics.png) | ![Dark](screenshots/5-dark.png) |

The screenshots use made-up demo content.

## Run it

Tested on Windows 11.

1. Install [Python](https://www.python.org/downloads/) 3.9 or newer. Tick **Add Python to PATH** during setup.
2. On this page choose **Code → Download ZIP**, then unzip it.
3. Double-click `start.bat`. The app opens at `http://127.0.0.1:8791`.

Keep the black window open while you use the app. No extra packages are needed.

## Set it up for your channel

1. In the sidebar press **✏️ Edit links** and add your pages and studio links.
2. Open **⚙️ Settings** and list your video folders, one per line. Empty means your `Videos` folder.
3. Open **Analysis** and press **Update now**. YouTube and TikTok numbers are read from your public pages.
4. For automatic Facebook and Instagram numbers, follow [META-SETUP.md](META-SETUP.md). You can also type them by hand.

## Your data

Everything is saved in the `data` folder next to the app, with a backup copy made on each start.
`data` is listed in `.gitignore`, so it is not uploaded if you push your own copy to GitHub.
The app goes online only to read the public pages and APIs for the channels you add.

---

## বাংলায়

YouTube, Instagram, Facebook আর TikTok ক্রিয়েটরদের জন্য কন্টেন্ট ক্যালেন্ডার ও ড্যাশবোর্ড। আপনার কম্পিউটারেই চলে, ডেটা আপনার কাছেই থাকে।

**চালাতে:**

1. [Python](https://www.python.org/downloads/) ইনস্টল করুন (**Add Python to PATH** টিক দিন)।
2. **Code → Download ZIP** থেকে নামিয়ে আনজিপ করুন।
3. `start.bat`-এ ডাবল-ক্লিক করুন।
4. সাইডবারের **✏️ লিঙ্ক বদলান** থেকে নিজের পেজের লিঙ্ক দিন।

## License

[MIT](LICENSE). You may use and change it freely. Keep the copyright notice with the author's name.
