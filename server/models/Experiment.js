import mongoose from 'mongoose';

const worldStateSchema = new mongoose.Schema(
  {
    objects: { type: Array, default: [] },
    constraints: { type: Array, default: [] },
    gravity: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 1 },
    },
    analytics: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false },
);

const experimentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    worldState: {
      type: worldStateSchema,
      default: () => ({}),
    },
    thumbnail: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Experiment = mongoose.model('Experiment', experimentSchema);

export default Experiment;
