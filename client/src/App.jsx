import { useEffect, useRef, useState } from "react";
import Editor from "./Editor.jsx";

async function api(user, url, method = "GET", body) {
  const res = await fetch("/api" + url, {
    method,
    headers: { "x-user": user, "content-type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}
const btn = "rounded border border-slate-300 bg-white px-3 py-1 text-slate-900";

export default function App() {
  const [user, setUser] = useState("alice");
  const [docs, setDocs] = useState([]);
  const [doc, setDoc] = useState(null);
  const [target, setTarget] = useState("bob");
  const [status, setStatus] = useState("");
  const pending = useRef(null),
    timer = useRef(),
    queue = useRef(Promise.resolve());
  const users = ["alice", "bob", "carol"];
  const others = users.filter((u) => u !== user);

  const refresh = async (u = user) => setDocs(await api(u, "/docs"));
  const run =
    (fn) =>
    async (...a) => {
      try {
        await fn(...a);
      } catch (e) {
        setStatus(e.message);
      }
    };
  useEffect(() => {
    run(refresh)();
  }, []);

  // Saves run in order; a failed save stays pending so it can be retried.
  function flush() {
    clearTimeout(timer.current);
    const job = queue.current.then(async () => {
      const p = pending.current;
      if (!p) return;
      pending.current = null;
      try {
        await api(p.user, `/docs/${p.id}`, "PUT", p);
      } catch (e) {
        pending.current ||= p;
        throw e;
      }
      setStatus("Saved");
      await refresh(p.user);
    });
    queue.current = job.catch(() => {});
    return job;
  }
  function change(title, content) {
    pending.current = {
      id: doc._id,
      user,
      title: title.trim() || "Untitled document",
      content,
    };
    setStatus("Unsaved changes");
    clearTimeout(timer.current);
    timer.current = setTimeout(run(flush), 1000);
  }
  const load = run(async (url, method, body) => {
    await flush();
    const next = await api(user, url, method, body);
    setDoc(next);
    setStatus("");
    setTarget(others[0]);
    await refresh();
  });
  const switchUser = run(async (next) => {
    await flush();
    setUser(next);
    setDoc(null);
    setStatus("");
    await refresh(next);
  });
  const share = run(async () => {
    await flush();
    setDoc(await api(user, `/docs/${doc._id}/share`, "POST", { user: target }));
    setStatus(`Shared with ${target}`);
  });
  const upload = run(async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 500000) return setStatus("Choose a file under 500 KB");
    await load("/import", "POST", { name: f.name, text: await f.text() });
  });

  const list = (label, mine) => {
    const items = docs.filter((d) => (d.owner === user) === mine);
    return (
      <section>
        <h2 className="mb-1 mt-5 font-semibold">{label}</h2>
        {!items.length && (
          <p className="text-sm text-teal-200">Nothing here yet</p>
        )}
        {items.map((d) => (
          <button
            key={d._id}
            onClick={() => load(`/docs/${d._id}`)}
            className={` cursor-pointer mb-1 block w-full rounded px-2 py-1 text-left ${doc?._id === d._id ? "bg-amber-200 text-slate-900" : "hover:bg-teal-800"}`}
          >
            {d.title}
            {!mine && ` (from ${d.owner})`}
          </button>
        ))}
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 md:flex">
      <aside className="space-y-3 bg-teal-950 p-4 text-white md:w-72">
        <h1 className="text-xl font-bold">Ajaia Docs</h1>
        <label className="block">
          Signed in as{" "}
          <select
            className={btn}
            value={user}
            onChange={(e) => switchUser(e.target.value)}
          >
            {users.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <button
          className={`${btn} cursor-pointer`}
          onClick={() => load("/docs", "POST")}
        >
          New document
        </button>
        <label className="block text-sm cursor-pointer text-black bg-white rounded px-2 py-1">
          Import a .txt or .md file
          <input
            type="file"
            accept=".txt,.md"
            onChange={upload}
            className="mt-1 block w-full"
          />
        </label>
        {list("My documents", true)}
        {list("Shared with me", false)}
      </aside>
      <main className="mx-auto w-full max-w-4xl min-w-0 p-4">
        <p role="status" className="min-h-6">
          {status}
        </p>
        {!doc ? (
          <p>Create or open a document.</p>
        ) : (
          <>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <button className={`${btn} cursor-pointer`} onClick={run(flush)}>
                Save
              </button>
              {doc.owner === user ? (
                <>
                  <select
                    className={`${btn} cursor-pointer`}
                    aria-label="Share with"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                  >
                    {others.map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </select>
                  <button className={`${btn} cursor-pointer`} onClick={share}>
                    Share
                  </button>
                  <span className="text-sm">
                    Shared with: {doc.sharedWith.join(", ") || "no one"}
                  </span>
                </>
              ) : (
                <span className="text-sm">Shared with you by {doc.owner}</span>
              )}
            </div>
            <Editor key={doc._id} doc={doc} onChange={change} />
          </>
        )}
      </main>
    </div>
  );
}
