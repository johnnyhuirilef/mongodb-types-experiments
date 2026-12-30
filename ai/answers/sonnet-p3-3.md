```ts
export async function updateUser(
  id: string,
  changes: { name?: string; email?: string; role?: 'admin' | 'member' },
) {
  // runValidators: updateOne no valida el esquema (p. ej. el enum de role) por defecto
  await User.updateOne({ _id: id }, { $set: changes }, { runValidators: true });
}
```
