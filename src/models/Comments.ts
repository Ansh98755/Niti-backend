import mongoose from "mongoose";

const CommentSchema = new mongoose.Schema({
  post_id: {
    type: String,
    required: true,
    index: true,
  },
  user_id: {
    type: String,
    required: true,
    index: true,
  },

  comment_text: {
    type: String,
    required: true,
    trim: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true,
  },
  edited_at: {
    type: Date,
  },
  is_deleted: {
    type: Boolean,
    default: false,
  },
});

const Comment = mongoose.model("Comment", CommentSchema);
export default Comment;
