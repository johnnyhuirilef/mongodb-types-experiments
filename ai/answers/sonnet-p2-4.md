```ts
import { Request, Response, NextFunction } from 'express';
import { isValidObjectId } from 'mongoose';
import { User } from './user.model';

export async function patchUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ error: 'Invalid user id' });
      return;
    }

    // Lista blanca: `role` queda fuera para que nadie pueda hacerse admin desde este endpoint
    const { name, email } = req.body ?? {};
    const updates: { name?: string; email?: string } = {};

    for (const [key, value] of Object.entries({ name, email })) {
      if (value === undefined) continue;

      if (typeof value !== 'string') {
        res.status(400).json({ error: `${key} must be a string` });
        return;
      }

      updates[key as keyof typeof updates] = value;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    // updateOne no ejecuta los validadores del schema sin runValidators
    const result = await User.updateOne(
      { _id: id },
      { $set: updates },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.sendStatus(204);
  } catch (error) {
    if (error instanceof Error && error.name === 'ValidationError') {
      res.status(400).json({ error: error.message });
      return;
    }

    next(error);
  }
}
```
