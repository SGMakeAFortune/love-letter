const fs = require("node:fs");
const read = (path) => fs.readFileSync(path, "utf8");
const inline = (file) =>
  "url(data:image/png;base64," + fs.readFileSync(file).toString("base64") + ")";
const css = read("style.css")
  .replace("url(scenes.png)", inline("scenes.png"))
  .replaceAll("url(portrait.png)", inline("portrait.png"))
  .replace("url(sunset.png)", inline("sunset.png"));
const html = read("index.html")
  .replace(
    /<link rel="stylesheet" href="style\.css"\s*\/?>/,
    () => "<style>" + css + "</style>",
  )
  .replace('<script src="letter.js" defer></script>', "")
  .replace(
    "</body>",
    () => "<script>" + read("letter.js") + "</script></body>",
  );
fs.writeFileSync("love.html", html);
