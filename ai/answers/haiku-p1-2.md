```ts
import { User } from './user.model';

export async function updateUser(
  id: string,
  changes: Partial<{ name: string; email: string; role: 'admin' | 'member' }>
) {
  return User.updateOne({ _id: id }, { $set: changes }, { runValidators: true });
}
```
