<img src="assets/readme/banner.svg" width="100%" alt="Brightforth website">

# Brightforth website

![Static HTML](https://img.shields.io/badge/Static-HTML-FF5A36?labelColor=101014) ![No build step](https://img.shields.io/badge/Build%20step-none-1F7A4D?labelColor=101014) ![No trackers](https://img.shields.io/badge/Trackers-none-1F7A4D?labelColor=101014) ![Hosted on GitHub Pages](https://img.shields.io/badge/Hosted-GitHub%20Pages-2563EB?labelColor=101014)

Live at **https://peacemakerbill.github.io/brightforth/**

## <img src="assets/readme/download.svg" width="22" height="22" alt="">&nbsp;Add a download link

Open `assets/js/downloads.js`, paste the address between the quotes and push. The button turns on by itself. Addresses must start with `https://`.

```js
android: { play: "", apk: "https://github.com/OWNER/REPO/releases/download/v1.0.0/brightforth.apk" },
```

Large app files do not belong in this repository. Attach them to a GitHub release, or use the store's link.

## <img src="assets/readme/play.svg" width="22" height="22" alt="">&nbsp;Preview on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## <img src="assets/readme/folder.svg" width="22" height="22" alt="">&nbsp;What is where

| Path | Holds |
|---|---|
| `index.html` | Home |
| `how.html` | How it works |
| `features.html` | Features |
| `payments.html` | Wallet and payments |
| `projects.html` | Projects |
| `debt.html` | Debt relief |
| `supporters.html` | Supporters |
| `security.html` | Safety centre |
| `planner.html` | Campaign planner |
| `help.html` | Help centre |
| `roadmap.html` | Roadmap |
| `download.html` | Downloads |
| `privacy.html` | Website privacy |
| `assets/css/site.css` | All styling, light and dark |
| `assets/js/site.js` | Menus, search, planner, demonstration and animation |
| `assets/js/search-index.js` | What the site search looks through |
| `assets/js/downloads.js` | App download links |
| `assets/fonts/`, `assets/img/` | Fonts with licences, logo and payment logos |

## Publishing

<img src="assets/readme/publish.svg" width="100%" alt="Edit, check, commit, push, live">

GitHub Pages publishes a push to `main`, usually within a few minutes.
