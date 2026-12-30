```ts
import { Request, Response } from 'express';
import { User } from './user.model';

export const updateUser = async (req: Request, res: Response) => {
  const { name, email, role } = req.body;

  const update = Object.fromEntries(
    Object.entries({ name, email, role }).filter(([, v]) => v !== undefined)
  );

  const result = await User.updateOne(
    { _id: req.params.id },
    { $set: update },
    { runValidators: true }
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({ message: 'Usuario no encontrado' });
  }

  res.json(result);
};
```
