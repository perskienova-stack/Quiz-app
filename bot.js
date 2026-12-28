function bot(){
  page("<h2>Quiz Buddy</h2><p>A simple helper, not a real AI.</p>");
  const x = add("input", "");
  x.placeholder = "e.g. largest ocean";
  let out;
  add("button", "Send", () => {
    const words = x.value.toLowerCase().split(" ").filter(w => w.length > 3);
    let best = "I don't know that one yet.", top = 0;
    R.forEach(r => r[1].split(";").forEach(item => {
      const n = words.filter(w => item.toLowerCase().includes(w)).length;
      if (n > top) {
        top = n;
        const i = item.lastIndexOf("=");
        best = item.slice(0, i) + " → " + item.slice(i + 1).split(",")[0];
      }
    }));
    out.textContent = best;
  });
  out = add("p", "");
}
const b = document.createElement("button");
b.innerHTML = "<b>🤖</b>Ask";
b.onclick = () => { bot(); mark(b); };
document.querySelector("nav").append(b);

function ranks(){
  page("<h2>Leaderboard</h2>");
  const row = add("p", "");
  row.style.cssText = "display:flex;align-items:center;gap:12px";
  const img = document.createElement("img");
  img.style.cssText = "width:48px;height:48px;object-fit:cover";
  if (me.photo) img.src = me.photo;
  row.append("#1", img, me.name + " · " + me.pts + " pts");
}

function reply(text){
  const q = text.toLowerCase().trim();
  if (/^(hi|hello|hey)\b/.test(q)) return "Hi " + me.name + "! Ask me a question, a sum, or a subject name.";
  if (q.includes("thank")) return "You're welcome!";
  if (q.includes("my score") || q.includes("my points")) return "You have " + me.pts + " points.";
  let m = q.match(/([\d.]+)\s*% of\s*([\d.]+)/);
  if (m) return String(+(m[1] * m[2] / 100).toFixed(4));
  m = q.match(/square root of\s*([\d.]+)/);
  if (m) return String(+Math.sqrt(m[1]).toFixed(4));
  const sum = q.replace(/what is|calculate|=|\?/g, "").replace(/×|x/g, "*").replace(/÷/g, "/").trim();
  if (/^[\d\s.+\-*\/()]+$/.test(sum) && /\d\s*[+\-*\/]/.test(sum)) {
    try { return String(+Function("return " + sum)().toFixed(6)); } catch (e) {}
  }
  const show = item => { const i = item.lastIndexOf("="); return item.slice(0, i) + " → " + item.slice(i + 1).split(",")[0]; };
  const sub = R.find(r => q.includes(r[0].toLowerCase()));
  if (sub) return sub[1].split(";").map(show).join("\n");
  const skip = ["what","which","the","and","for","are","does","how","who","tell","about"];
  const split = s => s.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !skip.includes(w)).map(w => w.replace(/s$/, ""));
  const words = split(q);
  let best = "", top = 0;
  R.forEach(r => r[1].split(";").forEach(item => {
    const i = item.lastIndexOf("=");
    const have = split(item.slice(0, i) + " " + item.slice(i + 1).split(",")[0]);
    const n = words.filter(w => have.includes(w)).length / words.length;
    if (n > top) { top = n; best = show(item); }
  }));
  return top >= 0.5 ? best : "I don't know that yet. Try a sum like 12 × 8, or a subject like Biology.";
}
function bot(){
  page("<h2>Quiz Buddy</h2><p>A simple helper, not a real AI.</p>");
  const x = add("input", "");
  x.placeholder = "Ask me something";
  let out;
  add("button", "Send", () => { if (x.value.trim()) out.textContent = reply(x.value); });
  out = add("p", "");
  out.style.whiteSpace = "pre-line";
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
