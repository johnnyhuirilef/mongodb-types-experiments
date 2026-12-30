```ts
import type { InferSchemaType } from 'mongoose';
import { User } from './user.model';

type UserChanges = Partial<InferSchemaType<typeof User.schema>>;

export async function updateUser(id: string, changes: UserChanges) {
  // updateOne no ejecuta los validadores (enum, required) salvo que se pida
  return User.updateOne({ _id: id }, { $set: changes }, { runValidators: true });
}
```
