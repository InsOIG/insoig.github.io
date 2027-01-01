const $ = id => document.getElementById(id);
let data, sha;
const say = text => $("status").textContent = text;

async function github(options = {}, path = "posts.json") {
  const url = `https://api.github.com/repos/${$("owner").value.trim()}/${$("repo").value.trim()}/contents/${path}`;
  const res = await fetch(url, { ...options, cache: "no-store",
    headers: { Authorization: `Bearer ${$("token").value.trim()}`, Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`GitHub returned ${res.status}. Check your details and token, or reload if the file changed elsewhere.`);
  return res.json();
}
const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), c => c.charCodeAt(0)));
const encode = text => btoa(Array.from(new TextEncoder().encode(text), b => String.fromCharCode(b)).join(""));

function list(selected) {
  $("pick").replaceChildren(new Option("New post", "new"), new Option("About me page", "about"),
    ...data.posts.map(p => new Option(p.title, p.slug)));
  $("pick").value = selected;
  show();
}
function show() {
  const id = $("pick").value, post = data.posts.find(p => p.slug === id);
  $("fields").hidden = id === "about";
  $("del").hidden = !post;
  $("title").value = post ? post.title : "";
  $("date").value = post ? post.date : new Date().toLocaleDateString("en-CA");
  $("body").value = id === "about" ? data.about : post ? post.body : "";
}
async function commit(next, message, selected) {
  say("Saving…");
  $("save").disabled = $("del").disabled = true;
  try {
    const res = await github({ method: "PUT", body: JSON.stringify({ message, sha, content: encode(JSON.stringify(next, null, 2)) }) });
    data = next; sha = res.content.sha;
    list(selected);
    say("Saved. The live site updates in a minute or two.");
  } catch (e) { say(e.message); }
  $("save").disabled = $("del").disabled = false;
}
$("connect").onclick = async () => {
  say("Connecting…");
  try {
    const file = await github();
    data = JSON.parse(decode(file.content)); sha = file.sha;
    $("login").hidden = true; $("editor").hidden = false;
    list("new"); say("Connected.");
  } catch (e) { say(e.message); }
};
// Redrawing JPEG and PNG files shrinks them and drops metadata such as location.
async function prepare(file) {
  if (!["image/jpeg", "image/png"].includes(file.type)) return file;
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise(done => canvas.toBlob(done, file.type, 0.85));
}
$("image").onchange = async () => {
  const file = $("image").files[0];
  if (!file) return;
  say("Uploading image…");
  $("image").disabled = $("save").disabled = $("del").disabled = $("pick").disabled = true;
  try {
    const blob = await prepare(file);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const content = btoa(Array.from(bytes, b => String.fromCharCode(b)).join(""));
    const path = `images/${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-")}`;
    await github({ method: "PUT", body: JSON.stringify({ message: "Upload image", content }) }, path);
    $("body").setRangeText(`\n![Describe this image](${path})\n`, $("body").selectionStart, $("body").selectionEnd, "end");
    say("Image added to the text. Edit its description, then press Save.");
  } catch (e) { say(e.message); }
  $("image").disabled = $("save").disabled = $("del").disabled = $("pick").disabled = false;
  $("image").value = "";
};
$("pick").onchange = show;
$("save").onclick = () => {
  const id = $("pick").value, next = structuredClone(data), body = $("body").value;
  if (id === "about") { next.about = body; return commit(next, "Update about page", id); }
  const title = $("title").value.trim();
  if (!title) return say("Add a title first.");
  const slug = id === "new" ? "post-" + Date.now() : id;
  const post = { slug, title, date: $("date").value, body };
  const i = next.posts.findIndex(p => p.slug === slug);
  if (i < 0) next.posts.push(post); else next.posts[i] = post;
  commit(next, `Save post: ${title}`, slug);
};
$("del").onclick = () => {
  if ($("del").textContent === "Delete post") { $("del").textContent = "Click again to delete"; return setTimeout(() => $("del").textContent = "Delete post", 4000); }
  const next = structuredClone(data);
  next.posts = next.posts.filter(p => p.slug !== $("pick").value);
  commit(next, "Delete post", "new");
};
