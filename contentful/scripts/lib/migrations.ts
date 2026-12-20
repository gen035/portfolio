const MIGRATION_FILE = /^(\d{4})-[a-z0-9-]+\.cjs$/;

export interface MigrationFile {
  version: number;
  fileName: string;
}

/** Numbered migration files newer than `current`, in ascending order. Rejects duplicate numbers. */
export function pendingMigrations(fileNames: readonly string[], current: number): MigrationFile[] {
  const migrations = fileNames.flatMap((fileName) => {
    const match = MIGRATION_FILE.exec(fileName);
    return match?.[1] ? [{ version: Number(match[1]), fileName }] : [];
  });
  const seen = new Set<number>();
  for (const { version, fileName } of migrations) {
    if (seen.has(version)) throw new Error(`Duplicate migration number in ${fileName}`);
    seen.add(version);
  }
  return migrations
    .filter((migration) => migration.version > current)
    .sort((a, b) => a.version - b.version);
}
