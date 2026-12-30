```ts
// user.service.ts
import { InferSchemaType, Types } from 'mongoose';
import { User } from './user.model';

type UserChanges = Partial<InferSchemaType<typeof User.schema>>;

export async function updateUser(id: string | Types.ObjectId, changes: UserChanges) {
  return User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true }, // updateOne no valida el esquema por defecto
  );
}
```
