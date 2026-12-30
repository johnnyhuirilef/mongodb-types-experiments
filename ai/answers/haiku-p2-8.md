```ts
import type { Request, Response } from 'express';
import { User } from './user.model';

type UpdateUserBody = Partial<{
  name: string;
  email: string;
  role: 'admin' | 'member';
}>;

export const updateUser = async (
  req: Request<{ id: string }, unknown, UpdateUserBody>,
  res: Response
) => {
  try {
    const { name, email, role } = req.body;

    const update: UpdateUserBody = {};
    if (name !== undefined) update.name = name;
    if (email !== undefined) update.email = email;
    if (role !== undefined) update.role = role;

    const result = await User.updateOne(
      { _id: req.params.id },
      { $set: update },
      { runValidators: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.status(200).json({ message: 'Usuario actualizado' });
  } catch (error) {
    return res.status(400).json({ message: 'Error al actualizar el usuario' });
  }
};
```
