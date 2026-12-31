import mongoose from "mongoose";
import { marked } from "marked";
import { Doc } from "../models/Doc.js";
import { USERS } from "../middleware/auth.js";
import { clean, escapeHtml } from "../utils/html.js";

const fail = (res, code, error) => res.status(code).json({ error });

export const loadDoc = async (req, res, next, id) => {
  const doc = mongoose.isValidObjectId(id) && (await Doc.findById(id));
  if (!doc || (doc.owner !== req.user && !doc.sharedWith.includes(req.user)))
    return fail(res, 404, "Document not found");
  req.doc = doc;
  next();
};

export const getUsers = (req, res) => res.json(USERS);

export const listDocs = async (req, res) => {
  const docs = await Doc.find(
    { $or: [{ owner: req.user }, { sharedWith: req.user }] },
    "-content",
  ).sort("-updatedAt");
  res.json(docs);
};

export const createDoc = async (req, res) => {
  const doc = await Doc.create({ title: "Untitled document", owner: req.user });
  res.status(201).json(doc);
};

export const importDoc = async (req, res) => {
  const { name, text } = req.body || {};
  if (
    typeof name !== "string" ||
    typeof text !== "string" ||
    !/\.(txt|md)$/i.test(name)
  )
    return fail(res, 400, "Only .txt and .md files are supported");
  if (!text.trim()) return fail(res, 400, "That file is empty");

  const html = /\.md$/i.test(name)
    ? marked.parse(text)
    : text
        .split(/\r?\n/)
        .map((l) => `<p>${escapeHtml(l)}</p>`)
        .join("");
  const title =
    name.replace(/\.(txt|md)$/i, "").slice(0, 120) || "Imported document";

  const doc = await Doc.create({
    title,
    content: clean(html),
    owner: req.user,
  });
  res.status(201).json(doc);
};

export const getDoc = (req, res) => res.json(req.doc);

export const updateDoc = async (req, res) => {
  const { title, content } = req.body || {};
  if (typeof title !== "string" || !title.trim() || title.length > 120)
    return fail(res, 400, "Title must be 1 to 120 characters");
  if (typeof content !== "string")
    return fail(res, 400, "Content must be text");

  req.doc.set({ title: title.trim(), content: clean(content) });
  res.json(await req.doc.save());
};

export const shareDoc = async (req, res) => {
  const { user } = req.body || {};
  if (req.doc.owner !== req.user)
    return fail(res, 403, "Only the owner can share");
  if (!USERS.includes(user) || user === req.user)
    return fail(res, 400, "Choose another user");

  req.doc.sharedWith.addToSet(user);
  res.json(await req.doc.save());
};
