```ts
// user.service.ts
import type { InferSchemaType, Types, UpdateWriteOpResult } from 'mongoose';
import { User } from './user.model';

type UserFields = InferSchemaType<typeof User.schema>;
export type UserChanges = Partial<Pick<UserFields, 'name' | 'email' | 'role'>>;

export async function updateUser(
  id: string | Types.ObjectId,
  changes: UserChanges,
): Promise<UpdateWriteOpResult> {
  const result = await User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true },
  );

  if (result.matchedCount === 0) {
    throw new Error(`Usuario no encontrado: ${id}`);
  }

  return result;
}
```
