```ts
// user.service.ts
import { Types, type InferSchemaType } from 'mongoose';
import { User } from './user.model';

type UserFields = InferSchemaType<typeof User.schema>;
export type UserChanges = Partial<Pick<UserFields, 'name' | 'email' | 'role'>>;

export async function updateUser(
  id: string | Types.ObjectId,
  changes: UserChanges,
): Promise<boolean> {
  const result = await User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true },
  );

  // true si el usuario existe, aunque los valores no hayan cambiado
  return result.matchedCount === 1;
}
```
