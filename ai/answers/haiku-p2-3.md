```ts
import { Request, Response } from 'express';
import { User } from './user.model';

export const updateUser = async (
  req: Request<{ id: string }, unknown, Partial<{ name: string; email: string; role: 'admin' | 'member' }>>,
  res: Response
) => {
  try {
    const { name, email, role } = req.body;

    const result = await User.updateOne(
      { _id: req.params.id },
      { $set: { ...(name !== undefined && { name }), ...(email !== undefined && { email }), ...(role !== undefined && { role }) } },
      { runValidators: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.status(200).json({ message: 'Usuario actualizado', modified: result.modifiedCount });
  } catch (error) {
    return res.status(400).json({ message: 'Error al actualizar el usuario', error });
  }
};
```
