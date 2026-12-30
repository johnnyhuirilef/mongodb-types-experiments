```ts
import { Request, Response } from 'express';
import { User } from './user.model';

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { name, email, role } = req.body;

    const update: Partial<{ name: string; email: string; role: 'admin' | 'member' }> = {};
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

    return res.status(200).json({ modified: result.modifiedCount === 1 });
  } catch (error) {
    return res.status(400).json({ message: 'Error al actualizar el usuario', error });
  }
};
```
