<img src=".github/readme/banner.svg" width="100%" alt="peacemakerbill.github.io">

# <img src=".github/readme/icon-globe.svg" width="28" height="28" alt="">&nbsp;peacemakerbill.github.io

![Hosted on GitHub Pages](https://img.shields.io/badge/Hosted-GitHub%20Pages-2563EB?labelColor=101014) ![HTML, CSS and JavaScript](https://img.shields.io/badge/HTML%2C%20CSS%2C%20JavaScript-no%20framework-FF5A36?labelColor=101014) ![No build step](https://img.shields.io/badge/Build%20step-none-1F7A4D?labelColor=101014) ![Sites: 2](https://img.shields.io/badge/Sites-2-4B4B57?labelColor=101014)
![Last commit](https://img.shields.io/github/last-commit/peacemakerbill/peacemakerbill.github.io?labelColor=101014)

The public websites for two projects, served straight from this repository by GitHub Pages. There is nothing to compile: what you see in a folder is what visitors get.

| Site | Address | What it is |
|---|---|---|
| **Brightforth** | [peacemakerbill.github.io/brightforth](https://peacemakerbill.github.io/brightforth/) | A funding platform for projects that need capital and debts that need clearing. In development |
| **Premisave** | [peacemakerbill.github.io/premisave](https://peacemakerbill.github.io/premisave/) | Wallet and payment services for businesses |

## <img src=".github/readme/icon-bolt.svg" width="22" height="22" alt="">&nbsp;Contents

- [A look at the sites](#a-look-at-the-sites)
- [How the repository is laid out](#how-the-repository-is-laid-out)
- [Brightforth](#brightforth)
- [Premisave](#premisave)
- [Preview on your computer](#preview-on-your-computer)
- [Publishing a change](#publishing-a-change)
- [Adding another site](#adding-another-site)
- [Troubleshooting](#troubleshooting)
- [Contact](#contact)

<img src=".github/readme/divider.svg" width="100%" alt="">

## <img src=".github/readme/icon-image.svg" width="22" height="22" alt="">&nbsp;A look at the sites

<img src=".github/readme/brightforth-home.jpg" width="100%" alt="Brightforth home page">

<p>
  <img src=".github/readme/brightforth-download.jpg" width="49%" alt="Brightforth download page">
  <img src=".github/readme/premisave-home.jpg" width="49%" alt="Premisave home page">
</p>

<img src=".github/readme/divider.svg" width="100%" alt="">

## <img src=".github/readme/icon-folder.svg" width="22" height="22" alt="">&nbsp;How the repository is laid out

<img src=".github/readme/map.svg" width="100%" alt="Map of the site">

```text
peacemakerbill.github.io/
  index.html          forwards to premisave/
  privacy.html        forwards to premisave/privacy.html
  terms.html          forwards to premisave/terms.html
  premisave/          Premisave home, privacy policy, terms of service
  brightforth/        Brightforth website, with its own README
  .github/readme/     pictures used by this page
```

The three files at the top are small forwarding pages. They keep older links working, including any registered with other services.

<img src=".github/readme/divider.svg" width="100%" alt="">

## <img src=".github/readme/icon-download.svg" width="22" height="22" alt="">&nbsp;Brightforth

![Status: in development](https://img.shields.io/badge/Status-in%20development-F5B942?labelColor=101014) ![Cookies: none](https://img.shields.io/badge/Cookies-none-1F7A4D?labelColor=101014) ![Trackers: none](https://img.shields.io/badge/Trackers-none-1F7A4D?labelColor=101014)

Brightforth is for someone who has a project and no capital, or a debt they cannot clear. Members verify who they are and publish a campaign, supporters contribute, and the money is held and then released one stage at a time against proof.

| Page | Shows |
|---|---|
| [Home](https://peacemakerbill.github.io/brightforth/) | The idea, how it works in five steps, an escrow demonstration, features and safety rules |
| [Downloads](https://peacemakerbill.github.io/brightforth/download.html) | Android, iPhone and iPad, Windows, macOS, Linux and web |
| [Help](https://peacemakerbill.github.io/brightforth/help.html) | Common questions about money, safety and privacy |

**Adding a download link.** Open `brightforth/assets/js/downloads.js`, paste an `https://` address between the quotes and push. The button turns on by itself; until then it says "Coming soon". Attach large app files to a GitHub release or use the store link, not this repository.

More detail is in [the Brightforth README](brightforth/README.md).

<img src=".github/readme/divider.svg" width="100%" alt="">

## <img src=".github/readme/icon-globe.svg" width="22" height="22" alt="">&nbsp;Premisave

![Pages: 3](https://img.shields.io/badge/Pages-3-2563EB?labelColor=101014) ![Light and dark mode](https://img.shields.io/badge/Theme-light%20and%20dark-4B4B57?labelColor=101014)

Premisave provides a wallet and a payment service for businesses. A business that wants to accept payments applies for a merchant account, uploads its registration documents and is reviewed by Premisave staff.

| Page | Shows |
|---|---|
| [Home](https://peacemakerbill.github.io/premisave/) | What Premisave does and why it uses Google Drive |
| [Privacy policy](https://peacemakerbill.github.io/premisave/privacy.html) | What is collected, how Google Drive is used, who can see documents |
| [Terms of service](https://peacemakerbill.github.io/premisave/terms.html) | The conditions for using the service |

When a policy changes, update the "Last updated" date at the top of the page.

<img src=".github/readme/divider.svg" width="100%" alt="">

## <img src=".github/readme/icon-play.svg" width="22" height="22" alt="">&nbsp;Preview on your computer

```bash
git clone https://github.com/peacemakerbill/peacemakerbill.github.io.git
cd peacemakerbill.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000/brightforth/ or http://localhost:8000/premisave/. Stop the server with Ctrl+C.

## <img src=".github/readme/icon-send.svg" width="22" height="22" alt="">&nbsp;Publishing a change

<img src=".github/readme/publish.svg" width="100%" alt="Edit, preview, commit, push, live">

```bash
git pull
git add -A
git commit -m "Describe the change"
git push
```

A push to `main` is published within a few minutes. The **Actions** tab shows the progress of each publish.

## <img src=".github/readme/icon-plus.svg" width="22" height="22" alt="">&nbsp;Adding another site

1. Make a folder named after the project, in lower case.
2. Put an `index.html` in it, with its styles and pictures alongside.
3. Use relative paths such as `assets/site.css`, not `/assets/site.css`, so the site works inside its folder.
4. Add it to the table at the top of this page, then commit and push.

## <img src=".github/readme/icon-tool.svg" width="22" height="22" alt="">&nbsp;Troubleshooting

| Problem | What to do |
|---|---|
| A page shows 404 | Check the folder and file names, which are case sensitive, and that the publish finished in the Actions tab |
| The old version still shows | Refresh with Ctrl+Shift+R, or wait a few minutes |
| `git push` is rejected | Run `git pull --rebase`, then push again |
| Styles or pictures are missing | Make the path relative: remove the leading `/` |
| A download button stays off | The link in `downloads.js` must be inside the quotes and start with `https://` |

## <img src=".github/readme/icon-mail.svg" width="22" height="22" alt="">&nbsp;Contact

[thepeacemakerske@gmail.com](mailto:thepeacemakerske@gmail.com) | [GitHub profile](https://github.com/peacemakerbill)
