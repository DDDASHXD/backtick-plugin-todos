import { mount } from "@backticknotes/plugin-sdk"
import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import { app } from "@backticknotes/plugin-sdk"
import { Button } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const Tasks = () => {
  const [base, setBase] = useState("")
  const [error, setError] = useState("")
  const refresh = async () => {
    setBase(await app.editor.read())
    setError("")
  }
  useEffect(() => {
    refresh().catch((reason: Error) => setError(reason.message))
  }, [])
  const toggle = async (pos: number) => {
    if (base.slice(pos, pos + 5) === "!todo")
      await app.editor.edit(base, [{ from: pos, to: pos + 5, insert: "- [x]" }])
    else
      await app.editor.edit(base, [
        {
          from: pos,
          to: pos + 1,
          insert: base[pos] === " " ? "x" : " ",
        },
      ])
    await refresh()
  }
  const tasks = [...base.matchAll(/^(- \[(?:\{.*?\})?([ x])\]|!todo) (.+)$/gm)]
  return (
    <div style={{ display: "grid", gap: 8, padding: 16 }}>
      <h2>Tasks · {tasks.length}</h2>
      {error ? <p role="alert">{error}</p> : null}
      {tasks.map((task) => {
        const pos = (task.index ?? 0) + (task[2] ? task[1].length - 2 : 0)
        const label = (task[2] === "x" ? "✓ " : task[2] ? "○ " : "! ") + task[3]
        return (
          <Button
            key={pos}
            variant="ghost"
            type="button"
            style={{ justifyContent: "flex-start" }}
            onClick={() =>
              toggle(pos).catch((reason: Error) => setError(reason.message))
            }
          >
            {label}
          </Button>
        )
      })}
      <Button
        variant="outline"
        type="button"
        onClick={() =>
          refresh().catch((reason: Error) => setError(reason.message))
        }
      >
        Refresh
      </Button>
    </div>
  )
}

mount((element) => {
  const root = createRoot(element)
  root.render(<Tasks />)
  return root
})
