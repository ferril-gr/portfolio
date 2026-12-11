// What Pollinator Are You? Questions and answers from the DiWhy? zine.
const QUESTIONS = [
  ["It's 2 a.m. You are…", "Asleep (as one should be).", "Tweaking your assignment, because it's almost beautiful.", "Outside, searching for the lights of bars that are still open."],
  ["Your favourite thing to make is…", "Something that's delightfully useful.", "Something that's beautifully personal.", "Something that's philosophically provocative."],
  ["Which meal would you savour?", "A royal breakfast.", "A chic lunch.", "The halal cart at 2 a.m."],
  ["Your superpower is…", "Analytical artistry.", "Expressing the personal.", "Finding beauty that's hidden."],
];
const RESULTS = [
  { name: "The Bee", img: "img/answer-bee.jpg", tag: "A forager who cannot help but spread.",
    body: "You collect and you share, and for you those are one action. You make honey: all the flowers it comes from, yet not the flowers. You build hives, as a sisterhood, for the sisterhood.",
    slogan: "Print like a bee." },
  { name: "The Butterfly", img: "img/answer-butterfly.jpg", tag: "The one who changes shape.",
    body: "You were a caterpillar once, and you remember. You travel far, land lightly and leave things prettier than you found them.",
    slogan: "Code like a butterfly." },
  { name: "The Moth", img: "img/answer-moth.jpg", tag: "The night pollinator.",
    body: "When the bees are asleep, you work the flowers that bloom only in the dark. You are drawn to the flame, and the Sufis say that is the point.",
    slogan: "Fly into the flame." },
];

let step = 0, score = [0, 0, 0];
const $ = (id) => document.getElementById(id);

function ask() {
  const [q, ...opts] = QUESTIONS[step];
  $("q-count").textContent = `Question ${step + 1} of ${QUESTIONS.length}`;
  $("q-text").textContent = q;
  $("q-opts").innerHTML = "";
  opts.forEach((text, i) => {
    const b = document.createElement("button");
    b.textContent = `${"ABC"[i]}. ${text}`;
    b.onclick = () => { score[i]++; step++; step < QUESTIONS.length ? ask() : reveal(); };
    $("q-opts").appendChild(b);
  });
}

function reveal() {
  const top = Math.max(...score);
  const winners = RESULTS.filter((_, i) => score[i] === top);
  $("q-box").hidden = true;
  $("r-box").hidden = false;
  $("r-head").textContent = winners.length > 1
    ? "A tie? You're a hybrid. Pollinate anyway."
    : `Mostly ${"ABC"[score.indexOf(top)]}`;
  $("r-cards").innerHTML = winners.map((r) => `
    <div class="result">
      <img src="${r.img}" alt="${r.name}">
      <div><h3>${r.name}</h3><p class="atag">${r.tag}</p><p>${r.body}</p><p class="slogan">${r.slogan}</p></div>
    </div>`).join("");
}

$("again").onclick = () => { step = 0; score = [0, 0, 0]; $("r-box").hidden = true; $("q-box").hidden = false; ask(); };
ask();
