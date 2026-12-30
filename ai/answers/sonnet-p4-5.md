```ts
import { Router, type Request, type Response, type NextFunction } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

export function usersRouter(users: Collection<User>): Router {
  const router = Router();

  router.patch(
    '/users/:id',
    async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ error: 'Invalid id' });
        }

        // Lista blanca: nunca pasar req.body directo a $set.
        // `role` queda fuera para que nadie pueda hacerse admin desde este endpoint.
        const { name, email, ...rest } = req.body ?? {};
        if (Object.keys(rest).length > 0) {
          return res.status(400).json({ error: 'Unsupported fields' });
        }

        const update: Partial<Pick<User, 'name' | 'email'>> = {};

        if (name !== undefined) {
          if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ error: 'Invalid name' });
          }
          update.name = name.trim();
        }

        if (email !== undefined) {
          if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: 'Invalid email' });
          }
          update.email = email;
        }

        if (Object.keys(update).length === 0) {
          return res.status(400).json({ error: 'No fields to update' });
        }

        const { matchedCount } = await users.updateOne(
          { _id: new ObjectId(id) },
          { $set: update },
        );

        if (matchedCount === 0) {
          return res.status(404).json({ error: 'User not found' });
        }

        return res.sendStatus(204);
      } catch (err) {
        next(err);
      }
    },
  );

  return router;
}
```
