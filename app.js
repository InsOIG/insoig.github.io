const app = document.getElementById("app");
function render() {
  const id = location.hash.slice(1);
  const post = POSTS.find(p => p.slug === id);
  if (id === "about") app.innerHTML = marked.parse(ABOUT);
  else if (post) app.innerHTML = `<h1>${post.title}</h1><p class="meta">${post.date}</p>${marked.parse(post.body)}<p><a href="#">Back to all posts</a></p>`;
  else app.innerHTML = `<h1>Dev log</h1><ul class="log">` +
    [...POSTS].sort((a, b) => b.date.localeCompare(a.date))
      .map(p => `<li><a href="#${p.slug}">${p.title}</a><div class="meta">${p.date}</div></li>`).join("") + `</ul>`;
  scrollTo(0, 0);
}
addEventListener("hashchange", render);
render();
