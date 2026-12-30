```ts
import { type InferSchemaType, type Types } from 'mongoose';
import { User } from './user.model';

type UserChanges = Partial<InferSchemaType<typeof User.schema>>;

export async function updateUser(id: string | Types.ObjectId, changes: UserChanges) {
  return User.updateOne(
    { _id: id },
    { $set: changes },
    // updateOne no ejecuta los validadores (required, enum) por defecto
    { runValidators: true },
  );
}
```
