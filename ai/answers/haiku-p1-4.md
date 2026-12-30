```ts
import { User } from './user.model';

type UserChanges = Partial<{
  name: string;
  email: string;
  role: 'admin' | 'member';
}>;

export async function updateUser(id: string, changes: UserChanges) {
  return User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true }
  ).exec();
}
```
