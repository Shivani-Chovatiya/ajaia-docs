import express from "express";
import { fileURLToPath } from "node:url";
import docRoutes from "./routes/docRoutes.js";
import { auth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static(fileURLToPath(new URL("../dist", import.meta.url))));
app.use("/api", auth, docRoutes);
app.use(errorHandler);
// import express from "express";
// import mongoose from "mongoose";
// import { marked } from "marked";
// import sanitizeHtml from "sanitize-html";
// import { fileURLToPath } from "node:url";

// const USERS = ["alice", "bob", "carol"];
// export const Doc = mongoose.model(
//   "Doc",
//   new mongoose.Schema(
//     {
//       title: { type: String, required: true, maxlength: 120 },
//       content: { type: String, default: "" },
//       owner: { type: String, required: true },
//       sharedWith: [String],
//     },
//     { timestamps: true },
//   ),
// );

// const clean = (html) =>
//   sanitizeHtml(html, {
//     allowedTags: [
//       "p",
//       "br",
//       "h1",
//       "h2",
//       "h3",
//       "strong",
//       "em",
//       "u",
//       "s",
//       "ul",
//       "ol",
//       "li",
//       "blockquote",
//       "pre",
//       "code",
//       "hr",
//     ],
//     allowedAttributes: { ol: ["start"] },
//   });
// const escapeHtml = (s) =>
//   s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// const fail = (res, code, error) => res.status(code).json({ error });

// export const app = express();
// app.use(express.json({ limit: "1mb" }));
// app.use(express.static(fileURLToPath(new URL("../dist", import.meta.url))));
// app.use("/api", (req, res, next) => {
//   req.user = req.get("x-user"); // mocked auth
//   USERS.includes(req.user) ? next() : fail(res, 401, "Unknown user");
// });
// app.param("id", async (req, res, next, id) => {
//   const doc = mongoose.isValidObjectId(id) && (await Doc.findById(id));
//   if (!doc || (doc.owner !== req.user && !doc.sharedWith.includes(req.user)))
//     return fail(res, 404, "Document not found");
//   req.doc = doc;
//   next();
// });
// app.get("/api/users", (req, res) => res.json(USERS));
// app.get("/api/docs", async (req, res) =>
//   res.json(
//     await Doc.find(
//       { $or: [{ owner: req.user }, { sharedWith: req.user }] },
//       "-content",
//     ).sort("-updatedAt"),
//   ),
// );
// app.post("/api/docs", async (req, res) =>
//   res
//     .status(201)
//     .json(await Doc.create({ title: "Untitled document", owner: req.user })),
// );
// app.post("/api/import", async (req, res) => {
//   const { name, text } = req.body || {};
//   if (
//     typeof name !== "string" ||
//     typeof text !== "string" ||
//     !/\.(txt|md)$/i.test(name)
//   )
//     return fail(res, 400, "Only .txt and .md files are supported");
//   if (!text.trim()) return fail(res, 400, "That file is empty");
//   const html = /\.md$/i.test(name)
//     ? marked.parse(text)
//     : text
//         .split(/\r?\n/)
//         .map((l) => `<p>${escapeHtml(l)}</p>`)
//         .join("");
//   const title =
//     name.replace(/\.(txt|md)$/i, "").slice(0, 120) || "Imported document";
//   res
//     .status(201)
//     .json(await Doc.create({ title, content: clean(html), owner: req.user }));
// });
// app.get("/api/docs/:id", (req, res) => res.json(req.doc));
// app.put("/api/docs/:id", async (req, res) => {
//   const { title, content } = req.body || {};
//   if (typeof title !== "string" || !title.trim() || title.length > 120)
//     return fail(res, 400, "Title must be 1 to 120 characters");
//   if (typeof content !== "string")
//     return fail(res, 400, "Content must be text");
//   req.doc.set({ title: title.trim(), content: clean(content) });
//   res.json(await req.doc.save());
// });
// app.post("/api/docs/:id/share", async (req, res) => {
//   const { user } = req.body || {};
//   if (req.doc.owner !== req.user)
//     return fail(res, 403, "Only the owner can share");
//   if (!USERS.includes(user) || user === req.user)
//     return fail(res, 400, "Choose another user");
//   req.doc.sharedWith.addToSet(user);
//   res.json(await req.doc.save());
// });
// app.use((err, req, res, next) => {
//   if (!err.status) console.error(err);
//   fail(
//     res,
//     err.status || 500,
//     err.status === 413 ? "Too large (1 MB limit)" : "Request failed",
//   );
// });
