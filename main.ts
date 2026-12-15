import {
  app,
  definePlugin,
  el,
  type Element,
} from "@dddashxd/backtick-plugin-sdk"
let base = ""
definePlugin(async ({ action }) => {
  if (action.startsWith("toggle/")) {
    const pos = Number(action.slice(7))
    if (base.slice(pos, pos + 5) === "!todo")
      await app.editor.edit(base, [{ from: pos, to: pos + 5, insert: "- [x]" }])
    else
      await app.editor.edit(base, [
        { from: pos, to: pos + 1, insert: base[pos] === " " ? "x" : " " },
      ])
  }
  base = await app.editor.read()
  const tasks: Element[] = []
  for (const m of base.matchAll(/^(- \[(?:\{.*?\})?([ x])\]|!todo) (.+)$/gm)) {
    const pos = m.index + (m[2] ? m[1].length - 2 : 0)
    tasks.push(
      el("button", (m[2] === "x" ? "✓ " : m[2] ? "○ " : "! ") + m[3], {
        action: "toggle/" + pos,
      }),
    )
  }
  app.render({
    tag: "section",
    children: [
      el("h2", "Tasks · " + tasks.length),
      ...tasks,
      el("button", "Refresh", { action: "refresh" }),
    ],
  })
})
