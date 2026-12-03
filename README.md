# Personal portfolio

A personal portfolio website for Barat Namazov, built for the SITE 1101 individual project. The site is published with GitHub Pages.

- Live website: https://sonic012912.github.io/personal-portfolio/
- Repository: https://github.com/SONIC012912/personal-portfolio

## Technologies

- HTML5
- CSS3
- JavaScript
- Git and GitHub
- GitHub Pages

## Pages

- **Home** introduces Barat Namazov with a short statement and a round profile photo.
- **About** opens with the KITX Hack Camp 2026 experience, including the first-place result, certificate, and distinction badge. Later sections cover background, education, skills, interests, and goals. A section bar follows the page, and each note can be stamped.
- **Projects** presents three study projects. Each card opens a detail view with photos and a written account of the work.
  - Project 1, Breadboard and Logic Gates, includes a logic-gate simulator for NOT, AND, NAND, OR, and XOR, with switches, a lamp, a truth table, and a scored challenge.
  - Project 2, Hour of Code, describes an Hour of AI session taught with Microsoft MakeCode.
  - Project 3, Robotics, describes a LEGO Mindstorms EV3 robot programmed to follow commands and a line, using a Gyro Sensor.
- **Contact** points to the GitHub profile. The footer icon on every page opens this repository.

## Design and interaction

The site uses a cream and deep-green palette with gold highlights, a glass look, and a dark theme that can be switched at any time. The choice is saved in the browser. The main navigation slides between pages. Project photos open in a detail view. On a phone, the About section bar keeps only the current section expanded.

## Folder structure

```text
personal-portfolio/
├── index.html          Home page
├── about.html          About page
├── projects.html       Projects page
├── contact.html        Contact page
├── css/
│   └── styles.css      Shared layout, theme, and components
├── js/
│   ├── effects.js      Theme, page navigation, and back to top
│   ├── about.js        Section bar and note stamps
│   └── projects.js     Project details and the logic-gate simulator
├── images/             Profile, experience, project, and interest photos
├── .vscode/
│   └── launch.json     Optional browser launch setting
└── README.md
```

## How to run the project

1. Open a terminal in this project folder.
2. Start a local server:

```text
python -m http.server 8080
```

3. Open [http://localhost:8080](http://localhost:8080) in a browser.
4. Leave the terminal open while you view the site. Press Ctrl+C in that terminal when you want to stop the server.

Opening `index.html` directly also works for a quick look. The local server is the more reliable way to test links between pages.

## GitHub Pages

The live site is already published from the `main` branch, root folder:

https://sonic012912.github.io/personal-portfolio/

To publish again after a change, push to `main`. GitHub Pages usually takes about a minute to update. Refresh the browser if the previous version is still showing.
