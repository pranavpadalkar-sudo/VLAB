import Experiment from '../models/Experiment.js';

function ensureOwner(experiment, userId) {
  return experiment.owner.toString() === userId.toString();
}

export async function saveExperiment(req, res) {
  try {
    const { title, description, worldState, thumbnail, tags, isPublic, id } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (id) {
      const existing = await Experiment.findById(id);
      if (!existing) {
        return res.status(404).json({ message: 'Experiment not found' });
      }
      if (!ensureOwner(existing, req.user._id)) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      existing.title = title;
      if (description !== undefined) existing.description = description;
      if (worldState !== undefined) existing.worldState = worldState;
      if (thumbnail !== undefined) existing.thumbnail = thumbnail;
      if (tags !== undefined) existing.tags = tags;
      if (isPublic !== undefined) existing.isPublic = isPublic;

      await existing.save();
      return res.json(existing);
    }

    const experiment = await Experiment.create({
      title,
      description: description || '',
      owner: req.user._id,
      worldState: worldState || { objects: [], constraints: [], gravity: { x: 0, y: 1 }, analytics: {} },
      thumbnail: thumbnail || '',
      tags: tags || [],
      isPublic: isPublic ?? false,
    });

    res.status(201).json(experiment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function getExperiments(req, res) {
  try {
    const experiments = await Experiment.find({ owner: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title description thumbnail tags isPublic createdAt updatedAt');
    res.json(experiments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function getExperimentById(req, res) {
  try {
    const experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ message: 'Experiment not found' });
    }

    const isOwner = ensureOwner(experiment, req.user._id);
    if (!isOwner && !experiment.isPublic) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(experiment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateExperiment(req, res) {
  try {
    const experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ message: 'Experiment not found' });
    }
    if (!ensureOwner(experiment, req.user._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, description, worldState, thumbnail, tags, isPublic } = req.body;
    if (title !== undefined) experiment.title = title;
    if (description !== undefined) experiment.description = description;
    if (worldState !== undefined) experiment.worldState = worldState;
    if (thumbnail !== undefined) experiment.thumbnail = thumbnail;
    if (tags !== undefined) experiment.tags = tags;
    if (isPublic !== undefined) experiment.isPublic = isPublic;

    await experiment.save();
    res.json(experiment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function duplicateExperiment(req, res) {
  try {
    const original = await Experiment.findById(req.params.id);
    if (!original) {
      return res.status(404).json({ message: 'Experiment not found' });
    }

    const isOwner = ensureOwner(original, req.user._id);
    if (!isOwner && !original.isPublic) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const duplicate = await Experiment.create({
      title: `${original.title} (Copy)`,
      description: original.description,
      owner: req.user._id,
      worldState: original.worldState,
      thumbnail: original.thumbnail,
      tags: original.tags,
      isPublic: false,
    });

    res.status(201).json(duplicate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function deleteExperiment(req, res) {
  try {
    const experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ message: 'Experiment not found' });
    }
    if (!ensureOwner(experiment, req.user._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await experiment.deleteOne();
    res.json({ message: 'Experiment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
