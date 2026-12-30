```ts
import { Router, Request, Response, NextFunction } from 'express';
import { Collection, ObjectId } from 'mongodb';
import type { User } from './user';

export const usersRouter = (users: Collection<User>) => {
  const router = Router();

  router.patch(
    '/users/:id',
    async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Id inválido' });
      }

      // Solo campos permitidos. `role` queda fuera para evitar escalada de privilegios:
      // cámbialo en un endpoint protegido para administradores.
      const { name, email } = req.body ?? {};
      const update: Partial<Pick<User, 'name' | 'email'>> = {};

      if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
          return res.status(400).json({ error: 'name inválido' });
        }
        update.name = name.trim();
      }

      if (email !== undefined) {
        if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return res.status(400).json({ error: 'email inválido' });
        }
        update.email = email;
      }

      if (Object.keys(update).length === 0) {
        return res.status(400).json({ error: 'No hay campos para actualizar' });
      }

      try {
        const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: update });

        if (result.matchedCount === 0) {
          return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        return res.sendStatus(204);
      } catch (error) {
        return next(error);
      }
    },
  );

  return router;
};
```
