import mongoose from "mongoose";
import PostMessage from "../models/postMessage.js";

const LIMIT = 8;
const MAX_COMMENT_LENGTH = 1000;

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Only these fields come from the client. creator, likes, comments and
// createdAt are set by the server.
const pickPostFields = ({ title, message, tags, selectedFile }) => ({
  ...(typeof title === "string" && { title }),
  ...(typeof message === "string" && { message }),
  ...(Array.isArray(tags) && { tags: tags.filter((tag) => typeof tag === "string") }),
  ...(typeof selectedFile === "string" && { selectedFile }),
});

const serverError = (res, error) => {
  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
};

export const getPosts = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

  try {
    const startIndex = (page - 1) * LIMIT;

    const total = await PostMessage.countDocuments({});
    const posts = await PostMessage.find().sort({ _id: -1 }).limit(LIMIT).skip(startIndex);

    res.status(200).json({ data: posts, currentPage: page, numberOfPages: Math.ceil(total / LIMIT) });
  } catch (error) {
    serverError(res, error);
  }
};

export const getPost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(404).json({ message: "No post with that id" });

  try {
    const post = await PostMessage.findById(id);

    if (!post) return res.status(404).json({ message: "No post with that id" });

    res.status(200).json(post);
  } catch (error) {
    serverError(res, error);
  }
};

export const getPostsBySearch = async (req, res) => {
  const searchQuery = String(req.query.searchQuery ?? "").slice(0, 100);
  const tags = String(req.query.tags ?? "").split(",").filter(Boolean);

  try {
    // Escape the query so it matches literally and can't run a slow regex
    const title = new RegExp(escapeRegExp(searchQuery), "i");
    const posts = await PostMessage.find({
      $or: [{ title }, { tags: mongoose.trusted({ $in: tags }) }],
    });
    res.status(200).json(posts);
  } catch (error) {
    serverError(res, error);
  }
};

export const createPost = async (req, res) => {
  const newPost = new PostMessage({
    ...pickPostFields(req.body),
    name: req.userName,
    creator: req.userId,
    createdAt: new Date().toISOString(),
  });

  try {
    await newPost.save();

    res.status(201).json(newPost);
  } catch (error) {
    serverError(res, error);
  }
};

export const updatePost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(404).json({ message: "No post with that id" });

  try {
    const updatedPost = await PostMessage.findOneAndUpdate(
      { _id: id, creator: req.userId },
      pickPostFields(req.body),
      { returnDocument: "after" }
    );

    if (!updatedPost)
      return res.status(404).json({ message: "No post with that id" });

    res.status(200).json(updatedPost);
  } catch (error) {
    serverError(res, error);
  }
};

export const deletePost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(404).json({ message: "No post with that id" });

  try {
    const deletedPost = await PostMessage.findOneAndDelete({ _id: id, creator: req.userId });

    if (!deletedPost)
      return res.status(404).json({ message: "No post with that id" });

    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    serverError(res, error);
  }
};

export const likePost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(404).json({ message: "No post with that id" });

  try {
    const post = await PostMessage.findById(id);

    if (!post) return res.status(404).json({ message: "No post with that id" });

    const userId = String(req.userId);
    const update = post.likes.includes(userId)
      ? { $pull: { likes: userId } }
      : { $addToSet: { likes: userId } };

    const updatedPost = await PostMessage.findByIdAndUpdate(id, update, { returnDocument: "after" });

    res.status(200).json(updatedPost);
  } catch (error) {
    serverError(res, error);
  }
};

export const commentPost = async (req, res) => {
  const { id } = req.params;
  const { value } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(404).json({ message: "No post with that id" });

  if (typeof value !== "string" || !value.trim() || value.length > MAX_COMMENT_LENGTH)
    return res.status(400).json({ message: "Invalid comment" });

  try {
    // The author name comes from the token, so a comment can't claim to be
    // from someone else.
    const updatedPost = await PostMessage.findByIdAndUpdate(
      id,
      { $push: { comments: `${req.userName}: ${value.trim()}` } },
      { returnDocument: "after" }
    );

    if (!updatedPost)
      return res.status(404).json({ message: "No post with that id" });

    res.status(200).json(updatedPost);
  } catch (error) {
    serverError(res, error);
  }
};
